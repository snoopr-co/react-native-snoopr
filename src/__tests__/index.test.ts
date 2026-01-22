import { Snoopr } from '../index';

describe('react-native-snoopr', () => {
  describe('exports', () => {
    it('should export Snoopr API', () => {
      expect(Snoopr).toBeDefined();
      expect(typeof Snoopr.showScreen).toBe('function');
      expect(typeof Snoopr.dismissScreen).toBe('function');
      expect(typeof Snoopr.hasSeenScreen).toBe('function');
      expect(typeof Snoopr.markScreenAsSeen).toBe('function');
    });
  });

  describe('Snoopr API', () => {
    beforeEach(() => {
      jest.spyOn(console, 'log').mockImplementation();
      jest.spyOn(console, 'warn').mockImplementation();
      jest.spyOn(console, 'error').mockImplementation();
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('showScreen should show error when provider not found', () => {
      Snoopr.showScreen('test-carousel');

      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('SnooprProvider not found')
      );
    });

    it('dismissScreen should show error when provider not found', () => {
      Snoopr.dismissScreen();

      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('SnooprProvider not found')
      );
    });

    it('hasSeenScreen should return false when provider not found', async () => {
      const result = await Snoopr.hasSeenScreen('test-carousel');

      expect(result).toBe(false);
      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('SnooprProvider not found')
      );
    });

    it('markScreenAsSeen should complete without error when provider not found', async () => {
      await expect(
        Snoopr.markScreenAsSeen('test-carousel')
      ).resolves.toBeUndefined();
      
      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('SnooprProvider not found')
      );
    });
  });
});
