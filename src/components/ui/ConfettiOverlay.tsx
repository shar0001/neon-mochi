import React, { useMemo } from 'react';
import { Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
  Easing,
} from 'react-native-reanimated';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const COLORS = ['#FFD84D', '#00C875', '#FFFFFF', '#FF6B9D', '#A78BFA', '#38BDF8', '#FFB347', '#FF8C69'];

interface ParticleData {
  x: number;
  delay: number;
  color: string;
  size: number;
  isRect: boolean;
  wobble: number;
  spin: number;
  duration: number;
}

function ConfettiParticle({ data }: { data: ParticleData }) {
  const progress = useSharedValue(0);

  React.useEffect(() => {
    progress.value = withDelay(
      data.delay,
      withTiming(1, { duration: data.duration, easing: Easing.out(Easing.quad) })
    );
  }, []);

  const style = useAnimatedStyle(() => {
    'worklet';
    const p = progress.value;
    const opacity = p < 0.08 ? p / 0.08 : p > 0.65 ? Math.max(0, (1 - p) / 0.35) : 1;
    const w = data.isRect ? data.size * 2 : data.size;
    return {
      position: 'absolute' as const,
      left: data.x + data.wobble * Math.sin(p * Math.PI * 3.5),
      top: -30 + (SCREEN_H + 80) * p,
      width: w,
      height: data.size,
      borderRadius: data.isRect ? 2 : data.size / 2,
      backgroundColor: data.color,
      opacity,
      transform: [{ rotate: `${data.spin * 360 * p}deg` }],
    };
  });

  return <Animated.View style={style} />;
}

export function ConfettiOverlay() {
  const particles = useMemo<ParticleData[]>(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        x: Math.random() * SCREEN_W,
        delay: Math.round(Math.random() * 500),
        color: COLORS[i % COLORS.length],
        size: 5 + Math.round(Math.random() * 7),
        isRect: Math.random() > 0.4,
        wobble: (Math.random() - 0.5) * 110,
        spin: (Math.random() > 0.5 ? 1 : -1) * (2 + Math.random() * 4),
        duration: 1400 + Math.round(Math.random() * 700),
      })),
    []
  );

  return (
    <>
      {particles.map((p, i) => (
        <ConfettiParticle key={i} data={p} />
      ))}
    </>
  );
}
