import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import type {
  AnalyticsPayload,
  AnalyticsConfig,
  AnalyticsEvent,
  ExperimentAssignment,
} from '../types/analytics.types';
import { ANALYTICS_ENDPOINT } from '../config/default-config';

// Batching configuration
const BATCH_SIZE = 10;
const BATCH_INTERVAL = 30000; // 30 seconds

// Storage keys
const STORAGE_KEY = '@snoopr:analytics:queue';
const DEVICE_ID_KEY = '@snoopr:deviceId';
const SESSION_ID_KEY = '@snoopr:sessionId';

// Retry configuration
const MAX_RETRY_ATTEMPTS = 3;
const RETRY_DELAY_MS = 1000;

// Rate limiting (prevent runaway event sending)
const RATE_LIMIT_WINDOW_MS = 60000; // 1 minute
const MAX_EVENTS_PER_WINDOW = 100; // Max 100 events per minute per device

// Queue management (prevent unbounded growth)
const MAX_QUEUE_SIZE = 50; // Max events to queue
const MAX_EVENT_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// Event size limit (prevent Lambda payload issues)
const MAX_EVENT_SIZE_BYTES = 256 * 1024; // 256 KB per event

/**
 * Simple UUID v4 generator
 */
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Analytics Service
 *
 * Handles event tracking, batching, and sending to the analytics backend.
 * Features:
 * - Automatic event batching (every 10 events or 30 seconds)
 * - Retry logic with exponential backoff
 * - Offline support (queues events, syncs when online)
 * - Device ID and session tracking
 */
export class AnalyticsService {
  private appId: string;
  private apiKey?: string;
  private userId?: string;
  private deviceId: string = '';
  private sessionId: string = '';
  private enabled: boolean = true;
  private endpoint: string = ANALYTICS_ENDPOINT;
  private debug: boolean = false;

  private queue: AnalyticsEvent[] = [];
  private batchTimer?: NodeJS.Timeout;
  private isSending: boolean = false;
  private retryCount: number = 0;
  private initPromise: Promise<void>;

  // Rate limiting state
  private eventCount: number = 0;
  private windowStartTime: number = Date.now();

  // A/B Testing context (Phase 4)
  private currentExperiment: ExperimentAssignment | null = null;

  constructor(config: AnalyticsConfig) {
    this.appId = config.appId;
    this.apiKey = config.apiKey;
    this.userId = config.userId;
    this.enabled = config.enabled !== false;
    this.endpoint = ANALYTICS_ENDPOINT;
    this.debug = config.debug || false;

    // SECURITY: API key is required when analytics is enabled
    if (this.enabled && !this.apiKey) {
      console.error(
        '[Snoopr Analytics] ERROR: API key is required when analytics is enabled.\n' +
        'Either provide an apiKey or set enableAnalytics={false}.\n' +
        'Analytics will be disabled.'
      );
      this.enabled = false;
      this.initPromise = Promise.resolve();
      return;
    }

    this.initPromise = this.initialize();
  }

  /**
   * Wait for service initialization to complete
   * ensuring deviceId is loaded/created
   */
  async waitForInitialization(): Promise<void> {
    if (this.initPromise) {
      await this.initPromise;
    }
  }

  /**
   * Initialize analytics service
   * - Load device ID (or create new one)
   * - Create session ID
   * - Load queued events from storage
   */
  private async initialize(): Promise<void> {
    try {
      // Get or create device ID
      let deviceId = await AsyncStorage.getItem(DEVICE_ID_KEY);
      if (!deviceId) {
        deviceId = generateUUID();
        await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
        this.log('Created new device ID:', deviceId);
      }
      this.deviceId = deviceId;

      // Create new session ID
      this.sessionId = generateUUID();
      await AsyncStorage.setItem(SESSION_ID_KEY, this.sessionId);
      this.log('Created new session ID:', this.sessionId);

      // Load queued events
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.queue = JSON.parse(stored);
        this.log(`Loaded ${this.queue.length} queued events from storage`);
        this.flush(); // Try to send stored events
      }

      // Start batch timer
      this.startBatchTimer();
      this.log('Analytics service initialized');
    } catch (error) {
      console.error('[Snoopr Analytics] Initialization error:', error);
    }
  }

  /**
   * Track an analytics event
   */
  async track(payload: AnalyticsPayload): Promise<void> {
    if (!this.enabled) {
      this.log('Analytics disabled, skipping event:', payload.event);
      return;
    }

    try {
      // RATE LIMITING: Check if within rate limit
      const now = Date.now();
      if (now - this.windowStartTime > RATE_LIMIT_WINDOW_MS) {
        // Reset window
        this.eventCount = 0;
        this.windowStartTime = now;
        this.log('Rate limit window reset');
      }

      if (this.eventCount >= MAX_EVENTS_PER_WINDOW) {
        console.warn(
          `[Snoopr Analytics] Rate limit exceeded (${MAX_EVENTS_PER_WINDOW} events/minute). ` +
          `Dropping event: ${payload.event}`
        );
        return;
      }

      this.eventCount++;

      // Get app version from payload or use unknown
      const appVersion = payload.appVersion || 'unknown';

      // Get OS version as string
      const osVersion =
        Platform.OS === 'ios'
          ? `iOS ${Platform.Version}`
          : `Android ${Platform.Version}`;

      const event: AnalyticsEvent = {
        eventId: generateUUID(),
        appId: this.appId,
        userId: this.userId || payload.userId,
        deviceId: this.deviceId,
        sessionId: this.sessionId,
        timestamp: Date.now(),
        platform: Platform.OS as 'ios' | 'android',
        osVersion,
        appVersion,
        sdkVersion: '0.1.0',
        // Auto-include A/B testing context if set (Phase 4)
        // Payload can override if explicitly provided
        ...(this.currentExperiment && {
          experimentId: this.currentExperiment.experimentId,
          variantId: this.currentExperiment.variantId,
        }),
        ...payload,
      };

      // EVENT SIZE VALIDATION: Check event size
      const eventSize = JSON.stringify(event).length;
      if (eventSize > MAX_EVENT_SIZE_BYTES) {
        console.error(
          `[Snoopr Analytics] Event too large: ${eventSize} bytes (max: ${MAX_EVENT_SIZE_BYTES}). ` +
          `Dropping event: ${payload.event}`
        );
        return;
      }

      // QUEUE SIZE MANAGEMENT: Remove oldest events if queue is full
      if (this.queue.length >= MAX_QUEUE_SIZE) {
        const removed = this.queue.shift();
        this.log(
          `Queue full (${MAX_QUEUE_SIZE} events), removed oldest event:`,
          removed?.event
        );
      }

      // QUEUE AGE MANAGEMENT: Remove old events
      const oldQueueLength = this.queue.length;
      this.queue = this.queue.filter(
        (e) => now - e.timestamp < MAX_EVENT_AGE_MS
      );
      const removedCount = oldQueueLength - this.queue.length;
      if (removedCount > 0) {
        this.log(`Removed ${removedCount} expired events (older than 7 days)`);
      }

      // Add to queue
      this.queue.push(event);
      this.log('Event queued:', event.event, 'Queue size:', this.queue.length);

      // Save to storage (in case app crashes)
      await this.saveQueue();

      // Check if we should flush
      if (this.queue.length >= BATCH_SIZE) {
        this.log('Queue size reached batch size, flushing');
        this.flush();
      }
    } catch (error) {
      console.error('[Snoopr Analytics] Track error:', error);
    }
  }

  /**
   * Flush queued events to server
   */
  async flush(): Promise<void> {
    if (this.isSending || this.queue.length === 0) {
      this.log('Flush skipped - already sending or queue empty');
      return;
    }

    this.isSending = true;
    this.log('Flushing events, queue size:', this.queue.length);

    try {
      // Take batch from queue
      const batch = this.queue.splice(0, BATCH_SIZE);
      this.log(`Sending batch of ${batch.length} events`);

      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.apiKey && { 'X-API-Key': this.apiKey }),
        },
        body: JSON.stringify({
          appId: this.appId,
          events: batch,
        }),
      });

      if (!response.ok) {
        // Handle specific error codes that should NOT retry
        if (response.status === 429) {
          // MTU limit exceeded - don't retry, don't re-queue
          console.error(
            '[Snoopr Analytics] ❌ MTU limit exceeded (429). ' +
            'New users are blocked until the next billing period. ' +
            'Existing tracked users can still send events. ' +
            `Dropping ${batch.length} events.`
          );
          // Don't put events back in queue - they would fail again
          await this.saveQueue();
          return;
        }

        if (response.status === 402) {
          // Account suspended - don't retry, don't re-queue
          console.error(
            '[Snoopr Analytics] ❌ Account suspended (402). ' +
            'Analytics tracking is blocked until the account is reactivated. ' +
            `Dropping ${batch.length} events.`
          );
          // Don't put events back in queue - they would fail again
          await this.saveQueue();
          return;
        }

        // Generic error - retry with backoff
        console.error(
          `[Snoopr Analytics] Failed to send events: ${response.status} ${response.statusText}`
        );

        // Put events back in queue for retry
        this.queue.unshift(...batch);

        // Implement exponential backoff
        if (this.retryCount < MAX_RETRY_ATTEMPTS) {
          this.retryCount++;
          const delay = RETRY_DELAY_MS * Math.pow(2, this.retryCount - 1);
          this.log(`Retrying in ${delay}ms (attempt ${this.retryCount})`);
          setTimeout(() => this.flush(), delay);
        } else {
          this.log('Max retry attempts reached, giving up');
          this.retryCount = 0;
        }
      } else {
        this.log(`Successfully sent ${batch.length} events`);
        this.retryCount = 0; // Reset retry count on success
      }

      // Save updated queue
      await this.saveQueue();
    } catch (error) {
      console.error('[Snoopr Analytics] Flush error:', error);

      // On network error, events are already back in queue
      // Implement exponential backoff
      if (this.retryCount < MAX_RETRY_ATTEMPTS) {
        this.retryCount++;
        const delay = RETRY_DELAY_MS * Math.pow(2, this.retryCount - 1);
        this.log(`Retrying in ${delay}ms (attempt ${this.retryCount})`);
        setTimeout(() => this.flush(), delay);
      } else {
        this.log('Max retry attempts reached, giving up');
        this.retryCount = 0;
      }
    } finally {
      this.isSending = false;
    }
  }

  /**
   * Save queue to AsyncStorage
   */
  private async saveQueue(): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.queue));
      this.log('Queue saved to storage');
    } catch (error) {
      console.error('[Snoopr Analytics] Save queue error:', error);
    }
  }

  /**
   * Start batch timer
   */
  private startBatchTimer(): void {
    this.batchTimer = setInterval(() => {
      if (this.queue.length > 0) {
        this.log('Batch timer triggered, flushing');
        this.flush();
      }
    }, BATCH_INTERVAL);
    this.log('Batch timer started');
  }

  /**
   * Stop batch timer
   */
  stopBatchTimer(): void {
    if (this.batchTimer) {
      clearInterval(this.batchTimer);
      this.batchTimer = undefined;
      this.log('Batch timer stopped');
    }
  }

  /**
   * Set user ID
   */
  setUserId(userId: string | null | undefined): void {
    this.userId = userId || undefined;
    this.log('User ID set:', userId);
  }

  /**
   * Enable/disable analytics
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    this.log('Analytics enabled:', enabled);
  }

  /**
   * Enable/disable debug logging
   */
  setDebug(debug: boolean): void {
    this.debug = debug;
  }

  /**
   * Set current experiment assignment (A/B Testing)
   * Called by SnooprProvider when story is fetched with experiment assignment
   */
  setExperiment(experiment: ExperimentAssignment | null): void {
    this.currentExperiment = experiment;
    if (experiment) {
      this.log('Experiment context set:', experiment);
    } else {
      this.log('Experiment context cleared');
    }
  }

  /**
   * Get current experiment assignment
   * Returns the current experiment assignment or null if not in an experiment
   */
  getExperiment(): ExperimentAssignment | null {
    return this.currentExperiment;
  }

  /**
   * Clear all queued events
   */
  async clearQueue(): Promise<void> {
    this.queue = [];
    await AsyncStorage.removeItem(STORAGE_KEY);
    this.log('Queue cleared');
  }

  /**
   * Get current device ID
   */
  getDeviceId(): string {
    return this.deviceId;
  }

  /**
   * Get current session ID
   */
  getSessionId(): string {
    return this.sessionId;
  }

  /**
   * Get queue size
   */
  getQueueSize(): number {
    return this.queue.length;
  }

  /**
   * Debug logging
   */
  private log(...args: any[]): void {
    if (this.debug) {
      console.log('[Snoopr Analytics]', ...args);
    }
  }

  /**
   * Cleanup - flush remaining events and stop timer
   */
  async cleanup(): Promise<void> {
    this.log('Cleaning up analytics service');
    this.stopBatchTimer();
    if (this.queue.length > 0) {
      await this.flush();
    }
  }
}
