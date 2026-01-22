import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FrequencyConfig } from '../types/trigger.types';
import type { Carousel } from '../types';

const IMPRESSIONS_KEY = '@snoopr:impressions';
const DISMISSALS_KEY = '@snoopr:dismissals';
const LAST_SHOWN_KEY = '@snoopr:last_shown';
const SESSION_SHOWN_KEY = '@snoopr:session_shown';

interface ImpressionData {
  count: number;
  lastShown?: number;
}

/**
 * TriggerManager - Handles trigger evaluation and frequency control
 */
export class TriggerManager {
  private sessionShown: Set<string> = new Set();
  private eventCallbacks: Map<
    string,
    Array<(properties?: Record<string, unknown>) => void>
  > = new Map();

  /**
   * Register a callback for an event
   */
  onEvent(
    eventName: string,
    callback: (properties?: Record<string, unknown>) => void
  ): void {
    const callbacks = this.eventCallbacks.get(eventName) || [];
    callbacks.push(callback);
    this.eventCallbacks.set(eventName, callbacks);
  }

  /**
   * Trigger an event
   */
  async triggerEvent(
    eventName: string,
    properties?: Record<string, unknown>
  ): Promise<void> {
    const callbacks = this.eventCallbacks.get(eventName) || [];
    callbacks.forEach((callback) => callback(properties));
  }

  /**
   * Evaluate if a carousel should be shown based on trigger rules
   */
  async shouldShow(carousel: Carousel): Promise<boolean> {
    if (!carousel.trigger) {
      // No trigger = manual only
      return false;
    }

    const { trigger } = carousel;

    // Check frequency rules first
    const passesFrequency = await this.checkFrequency(
      carousel.id,
      trigger.frequency
    );
    if (!passesFrequency) {
      return false;
    }

    // Check trigger type
    switch (trigger.type) {
      case 'manual':
        return false; // Manual triggers don't auto-show

      case 'first_open':
        return await this.isFirstOpen();

      case 'app_update':
        return await this.isAppUpdated(
          trigger.minVersion,
          trigger.maxVersion
        );

      case 'time_based':
        return await this.checkTimeDelay(carousel.id, trigger.delay || 0);

      // screen_view and event triggers are handled externally
      case 'screen_view':
      case 'event':
        return false;

      default:
        return false;
    }
  }

  /**
   * Check frequency rules
   */
  private async checkFrequency(
    carouselId: string,
    frequency: FrequencyConfig
  ): Promise<boolean> {
    // Check session limit
    if (frequency.showOncePerSession && this.sessionShown.has(carouselId)) {
      return false;
    }

    // Check dismissal
    if (frequency.respectDismissal) {
      const isDismissed = await this.wasDismissed(carouselId);
      if (isDismissed) {
        return false;
      }
    }

    // Get impression data
    const impressionData = await this.getImpressionData(carouselId);

    // Check max impressions
    if (
      frequency.maxImpressions &&
      impressionData.count >= frequency.maxImpressions
    ) {
      return false;
    }

    // Check cooldown
    if (frequency.cooldownPeriod && impressionData.lastShown) {
      const hoursSinceLastShown =
        (Date.now() - impressionData.lastShown) / (1000 * 60 * 60);
      if (hoursSinceLastShown < frequency.cooldownPeriod) {
        return false;
      }
    }

    return true;
  }

  /**
   * Track that a carousel was shown
   */
  async trackShown(carouselId: string): Promise<void> {
    // Add to session shown
    this.sessionShown.add(carouselId);

    // Increment impression count
    const data = await this.getImpressionData(carouselId);
    data.count++;
    data.lastShown = Date.now();
    await this.saveImpressionData(carouselId, data);
  }

  /**
   * Track that a carousel was dismissed
   */
  async trackDismissed(carouselId: string): Promise<void> {
    try {
      const dismissals = await this.getDismissals();
      dismissals.add(carouselId);
      await AsyncStorage.setItem(
        DISMISSALS_KEY,
        JSON.stringify(Array.from(dismissals))
      );
    } catch (error) {
      console.error('[Snoopr] Error tracking dismissal:', error);
    }
  }

  /**
   * Check if carousel was dismissed
   */
  private async wasDismissed(carouselId: string): Promise<boolean> {
    const dismissals = await this.getDismissals();
    return dismissals.has(carouselId);
  }

  /**
   * Get dismissals set
   */
  private async getDismissals(): Promise<Set<string>> {
    try {
      const data = await AsyncStorage.getItem(DISMISSALS_KEY);
      if (!data) return new Set();
      return new Set(JSON.parse(data));
    } catch (error) {
      console.error('[Snoopr] Error getting dismissals:', error);
      return new Set();
    }
  }

  /**
   * Get impression data for a carousel
   */
  private async getImpressionData(
    carouselId: string
  ): Promise<ImpressionData> {
    try {
      const data = await AsyncStorage.getItem(`${IMPRESSIONS_KEY}:${carouselId}`);
      if (!data) {
        return { count: 0 };
      }
      return JSON.parse(data);
    } catch (error) {
      console.error('[Snoopr] Error getting impression data:', error);
      return { count: 0 };
    }
  }

  /**
   * Save impression data
   */
  private async saveImpressionData(
    carouselId: string,
    data: ImpressionData
  ): Promise<void> {
    try {
      await AsyncStorage.setItem(
        `${IMPRESSIONS_KEY}:${carouselId}`,
        JSON.stringify(data)
      );
    } catch (error) {
      console.error('[Snoopr] Error saving impression data:', error);
    }
  }

  /**
   * Check if this is first app open
   */
  private async isFirstOpen(): Promise<boolean> {
    try {
      const hasOpened = await AsyncStorage.getItem('@snoopr:has_opened');
      if (!hasOpened) {
        await AsyncStorage.setItem('@snoopr:has_opened', 'true');
        return true;
      }
      return false;
    } catch (error) {
      console.error('[Snoopr] Error checking first open:', error);
      return false;
    }
  }

  /**
   * Check if app was updated (version changed)
   */
  private async isAppUpdated(
    _minVersion?: string,
    _maxVersion?: string
  ): Promise<boolean> {
    // This would need to compare app version
    // For now, return false - developers can implement version tracking
    console.warn(
      '[Snoopr] App update trigger not fully implemented. Requires version tracking.'
    );
    return false;
  }

  /**
   * Check time-based delay
   */
  private async checkTimeDelay(
    _carouselId: string,
    delay: number
  ): Promise<boolean> {
    try {
      const firstOpenTime = await AsyncStorage.getItem('@snoopr:first_open_time');
      if (!firstOpenTime) {
        // First time, save timestamp
        await AsyncStorage.setItem(
          '@snoopr:first_open_time',
          Date.now().toString()
        );
        return false;
      }

      const elapsed = Date.now() - parseInt(firstOpenTime, 10);
      return elapsed >= delay;
    } catch (error) {
      console.error('[Snoopr] Error checking time delay:', error);
      return false;
    }
  }

  /**
   * Reset all trigger data (useful for testing)
   */
  async reset(): Promise<void> {
    this.sessionShown.clear();
    this.eventCallbacks.clear();
    try {
      await AsyncStorage.multiRemove([
        IMPRESSIONS_KEY,
        DISMISSALS_KEY,
        LAST_SHOWN_KEY,
        SESSION_SHOWN_KEY,
        '@snoopr:has_opened',
        '@snoopr:first_open_time',
      ]);
    } catch (error) {
      console.error('[Snoopr] Error resetting trigger data:', error);
    }
  }
}

// Singleton instance
export const triggerManager = new TriggerManager();
