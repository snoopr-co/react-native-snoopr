import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Carousel } from '../types';

const SESSION_COUNT_KEY = '@snoopr:session_count';
const SCREEN_VIEWS_KEY = '@snoopr:screen_views';
const COMPLETED_CAROUSELS_KEY = '@snoopr:completed_carousels';

/**
 * TargetingEngine - Evaluates targeting rules to determine if user should see carousel
 */
export class TargetingEngine {
  private userProperties: Record<string, unknown> = {};
  private userSegments: string[] = [];
  private userId?: string;

  /**
   * Set user properties
   */
  setUserProperties(properties: Record<string, unknown>): void {
    this.userProperties = { ...this.userProperties, ...properties };
  }

  /**
   * Set user segments
   */
  setUserSegments(segments: string[]): void {
    this.userSegments = segments;
  }

  /**
   * Identify user
   */
  identify(userId: string): void {
    this.userId = userId;
  }

  /**
   * Get current user ID
   */
  getUserId(): string | undefined {
    return this.userId;
  }

  /**
   * Evaluate if user matches targeting rules
   */
  async matchesTargeting(carousel: Carousel): Promise<boolean> {
    if (!carousel.targeting) {
      // No targeting rules = show to everyone
      return true;
    }

    const { targeting } = carousel;

    // Check segments
    if (targeting.segments && targeting.segments.length > 0) {
      const hasMatchingSegment = targeting.segments.some((segment) =>
        this.userSegments.includes(segment)
      );
      if (!hasMatchingSegment) {
        return false;
      }
    }

    // Check user properties
    if (targeting.userProperties) {
      const matchesProperties = this.matchesUserProperties(
        targeting.userProperties
      );
      if (!matchesProperties) {
        return false;
      }
    }

    // Check device targeting
    if (targeting.device) {
      const matchesDevice = this.matchesDevice(targeting.device);
      if (!matchesDevice) {
        return false;
      }
    }

    // Check behavioral targeting
    if (targeting.behavior) {
      const matchesBehavior = await this.matchesBehavior(targeting.behavior);
      if (!matchesBehavior) {
        return false;
      }
    }

    // Check percentage rollout
    if (targeting.percentage !== undefined) {
      const matchesPercentage = this.matchesPercentage(targeting.percentage);
      if (!matchesPercentage) {
        return false;
      }
    }

    return true;
  }

  /**
   * Check if user properties match
   */
  private matchesUserProperties(
    requiredProperties: Record<string, unknown>
  ): boolean {
    return Object.entries(requiredProperties).every(([key, value]) => {
      return this.userProperties[key] === value;
    });
  }

  /**
   * Check if device matches targeting
   */
  private matchesDevice(device: {
    platform?: 'ios' | 'android';
    minOSVersion?: string;
    maxOSVersion?: string;
    deviceType?: 'phone' | 'tablet';
  }): boolean {
    // Check platform
    if (device.platform) {
      if (Platform.OS !== device.platform) {
        return false;
      }
    }

    // Check OS version
    if (device.minOSVersion || device.maxOSVersion) {
      const osVersion = Platform.Version;
      const versionNumber =
        typeof osVersion === 'string' ? parseFloat(osVersion) : osVersion;

      if (device.minOSVersion) {
        const minVersion = parseFloat(device.minOSVersion);
        if (versionNumber < minVersion) {
          return false;
        }
      }

      if (device.maxOSVersion) {
        const maxVersion = parseFloat(device.maxOSVersion);
        if (versionNumber > maxVersion) {
          return false;
        }
      }
    }

    // Check device type (phone vs tablet)
    if (device.deviceType) {
      const isTablet = this.isTablet();
      if (device.deviceType === 'tablet' && !isTablet) {
        return false;
      }
      if (device.deviceType === 'phone' && isTablet) {
        return false;
      }
    }

    return true;
  }

  /**
   * Check if device is tablet (simple heuristic)
   */
  private isTablet(): boolean {
    // This is a simple heuristic. Could be improved with react-native-device-info
    if (Platform.OS === 'ios') {
      return Platform.isPad || false;
    }
    // For Android, would need more sophisticated detection
    return false;
  }

  /**
   * Check if behavior matches targeting
   */
  private async matchesBehavior(behavior: {
    minSessionCount?: number;
    minScreenViews?: number;
    hasCompletedCarousel?: string;
    hasNotCompletedCarousel?: string;
  }): Promise<boolean> {
    // Check session count
    if (behavior.minSessionCount !== undefined) {
      const sessionCount = await this.getSessionCount();
      if (sessionCount < behavior.minSessionCount) {
        return false;
      }
    }

    // Check screen views
    if (behavior.minScreenViews !== undefined) {
      const screenViews = await this.getScreenViews();
      if (screenViews < behavior.minScreenViews) {
        return false;
      }
    }

    // Check completed carousel
    if (behavior.hasCompletedCarousel) {
      const hasCompleted = await this.hasCompletedCarousel(
        behavior.hasCompletedCarousel
      );
      if (!hasCompleted) {
        return false;
      }
    }

    // Check NOT completed carousel
    if (behavior.hasNotCompletedCarousel) {
      const hasCompleted = await this.hasCompletedCarousel(
        behavior.hasNotCompletedCarousel
      );
      if (hasCompleted) {
        return false;
      }
    }

    return true;
  }

  /**
   * Check percentage rollout (deterministic based on user ID)
   */
  private matchesPercentage(percentage: number): boolean {
    if (!this.userId) {
      // If no user ID, use random (non-deterministic)
      return Math.random() * 100 < percentage;
    }

    // Hash user ID to get deterministic percentage
    const hash = this.simpleHash(this.userId);
    const userPercentage = hash % 100;
    return userPercentage < percentage;
  }

  /**
   * Simple hash function for user ID
   */
  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Get session count
   */
  private async getSessionCount(): Promise<number> {
    try {
      const count = await AsyncStorage.getItem(SESSION_COUNT_KEY);
      return count ? parseInt(count, 10) : 0;
    } catch (error) {
      console.error('[Snoopr] Error getting session count:', error);
      return 0;
    }
  }

  /**
   * Increment session count
   */
  async incrementSessionCount(): Promise<void> {
    try {
      const count = await this.getSessionCount();
      await AsyncStorage.setItem(SESSION_COUNT_KEY, (count + 1).toString());
    } catch (error) {
      console.error('[Snoopr] Error incrementing session count:', error);
    }
  }

  /**
   * Get screen views count
   */
  private async getScreenViews(): Promise<number> {
    try {
      const views = await AsyncStorage.getItem(SCREEN_VIEWS_KEY);
      return views ? parseInt(views, 10) : 0;
    } catch (error) {
      console.error('[Snoopr] Error getting screen views:', error);
      return 0;
    }
  }

  /**
   * Increment screen views
   */
  async incrementScreenViews(): Promise<void> {
    try {
      const views = await this.getScreenViews();
      await AsyncStorage.setItem(SCREEN_VIEWS_KEY, (views + 1).toString());
    } catch (error) {
      console.error('[Snoopr] Error incrementing screen views:', error);
    }
  }

  /**
   * Check if carousel was completed
   */
  private async hasCompletedCarousel(carouselId: string): Promise<boolean> {
    try {
      const completed = await AsyncStorage.getItem(COMPLETED_CAROUSELS_KEY);
      if (!completed) return false;
      const completedArray = JSON.parse(completed) as string[];
      return completedArray.includes(carouselId);
    } catch (error) {
      console.error('[Snoopr] Error checking completed carousel:', error);
      return false;
    }
  }

  /**
   * Mark carousel as completed
   */
  async markCarouselCompleted(carouselId: string): Promise<void> {
    try {
      const completed = await AsyncStorage.getItem(COMPLETED_CAROUSELS_KEY);
      const completedArray = completed ? (JSON.parse(completed) as string[]) : [];
      if (!completedArray.includes(carouselId)) {
        completedArray.push(carouselId);
        await AsyncStorage.setItem(
          COMPLETED_CAROUSELS_KEY,
          JSON.stringify(completedArray)
        );
      }
    } catch (error) {
      console.error('[Snoopr] Error marking carousel completed:', error);
    }
  }

  /**
   * Reset all targeting data (useful for testing)
   */
  async reset(): Promise<void> {
    this.userProperties = {};
    this.userSegments = [];
    this.userId = undefined;
    try {
      await AsyncStorage.multiRemove([
        SESSION_COUNT_KEY,
        SCREEN_VIEWS_KEY,
        COMPLETED_CAROUSELS_KEY,
      ]);
    } catch (error) {
      console.error('[Snoopr] Error resetting targeting data:', error);
    }
  }
}

// Singleton instance
export const targetingEngine = new TargetingEngine();
