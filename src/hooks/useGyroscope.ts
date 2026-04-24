import { useEffect } from 'react';
import { useSharedValue } from 'react-native-reanimated';
import { Gyroscope } from 'expo-sensors';

export function useGyroscope(enabled: boolean = true) {
  const rotationX = useSharedValue(0);
  const rotationY = useSharedValue(0);

  useEffect(() => {
    if (!enabled) return;

    Gyroscope.setUpdateInterval(16); // ~60fps

    const subscription = Gyroscope.addListener(({ x, y }) => {
      // Clamp and smooth gyro values to -1..1 range
      rotationX.value = Math.max(-1, Math.min(1, rotationX.value + x * 0.05));
      rotationY.value = Math.max(-1, Math.min(1, rotationY.value + y * 0.05));
    });

    return () => subscription.remove();
  }, [enabled]);

  return { rotationX, rotationY };
}
