import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '@/store/useSettingsStore';

export function useHaptics() {
  const enabled = useSettingsStore((s) => s.hapticsEnabled);

  const tapLight = () => {
    if (!enabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const tapMedium = () => {
    if (!enabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const tapHeavy = () => {
    if (!enabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  };

  const selection = () => {
    if (!enabled) return;
    Haptics.selectionAsync();
  };

  const success = () => {
    if (!enabled) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const warning = () => {
    if (!enabled) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  };

  const error = () => {
    if (!enabled) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  };

  const evolution = async () => {
    if (!enabled) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await new Promise((r) => setTimeout(r, 100));
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await new Promise((r) => setTimeout(r, 150));
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  };

  return { tapLight, tapMedium, tapHeavy, selection, success, warning, error, evolution };
}
