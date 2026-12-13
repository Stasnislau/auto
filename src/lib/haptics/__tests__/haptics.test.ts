jest.mock('expo-haptics', () => ({
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Soft: 'soft' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning' },
  AndroidHaptics: new Proxy({}, { get: (_t, k) => String(k) }),
  impactAsync: jest.fn(() => Promise.resolve()),
  selectionAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  performAndroidHapticsAsync: jest.fn(() => Promise.resolve()),
}));

import * as Expo from 'expo-haptics';
import { haptics } from '../haptics';

describe('haptics.subscribe', () => {
  it('still fires the real haptic when a subscriber throws (catches: listener error aborts fire)', async () => {
    const unsubscribe = haptics.subscribe(() => {
      throw new Error('indicator broke');
    });
    await expect(haptics.success()).resolves.toBeUndefined();
    unsubscribe();
    expect(Expo.notificationAsync).toHaveBeenCalledTimes(1);
  });
});
