import React, { useEffect } from 'react';
import { Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withSpring,
  withDelay,
  Easing,
  interpolate,
  Extrapolation,
  useDerivedValue,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useGyroscope } from '@/hooks/useGyroscope';
import { useHaptics } from '@/hooks/useHaptics';
import type { FormDisplay, MochiPacingState } from '@/engine/mochiEvolution';

interface Props {
  mochiState: FormDisplay;
  size?: number;
}

type FloatConfig = { amplitude: number; duration: number };

const FLOAT: Record<MochiPacingState, FloatConfig> = {
  great:    { amplitude: 14, duration: 550 },
  good:     { amplitude: 9,  duration: 1500 },
  neutral:  { amplitude: 6,  duration: 2200 },
  bad:      { amplitude: 3,  duration: 3000 },
  terrible: { amplitude: 2,  duration: 4000 },
};

const GLOW_ALPHA: Record<MochiPacingState, number> = {
  great:    0.35,
  good:     0.22,
  neutral:  0.12,
  bad:      0.10,
  terrible: 0.06,
};

const GREAT_ANGLES  = [0, 45, 90, 135, 180, 225, 270, 315];
const GOOD_ANGLES   = [30, 102, 174, 246, 318];

interface SparkleProps {
  color: string;
  angleDeg: number;
  radius: number;
  dotSize: number;
  delay: number;
  cycleDuration: number;
  parentSize: number;
}

function SparkleParticle({ color, angleDeg, radius, dotSize, delay, cycleDuration, parentSize }: SparkleProps) {
  const progress = useSharedValue(0);
  const rad = (angleDeg * Math.PI) / 180;
  const half = parentSize / 2;

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration: cycleDuration, easing: Easing.out(Easing.cubic) }),
        -1,
        false
      )
    );
  }, [color, cycleDuration]);

  const style = useAnimatedStyle(() => {
    'worklet';
    const p = progress.value;
    const dist = radius * (1 + p * 0.55);
    const s = Math.max(1, dotSize * (1 - p * 0.55));
    const opacity = p < 0.15 ? p / 0.15 : p > 0.5 ? Math.max(0, (1 - p) / 0.5) : 1;
    return {
      position: 'absolute' as const,
      width: s,
      height: s,
      borderRadius: s / 2,
      backgroundColor: color,
      opacity,
      left: half + dist * Math.cos(rad) - s / 2,
      top:  half + dist * Math.sin(rad) - s / 2,
    };
  });

  return <Animated.View style={style} />;
}

interface SparkleRingProps {
  color: string;
  state: MochiPacingState;
  size: number;
}

function SparkleRing({ color, state, size }: SparkleRingProps) {
  const angles       = state === 'great' ? GREAT_ANGLES : GOOD_ANGLES;
  const dotSize      = state === 'great' ? 9 : 6;
  const radius       = size * 0.58;
  const cycleDuration = state === 'great' ? 1100 : 1700;

  return (
    <>
      {angles.map((angle, i) => (
        <SparkleParticle
          key={i}
          color={color}
          angleDeg={angle}
          radius={radius}
          dotSize={dotSize}
          delay={Math.round((i / angles.length) * cycleDuration)}
          cycleDuration={cycleDuration}
          parentSize={size}
        />
      ))}
    </>
  );
}

export function MochiCharacter({ mochiState, size = 170 }: Props) {
  const { tapLight } = useHaptics();
  const { rotationX, rotationY } = useGyroscope(true);

  const gyroX = useDerivedValue(() =>
    interpolate(rotationX.value, [-1, 1], [-16, 16], Extrapolation.CLAMP)
  );
  const gyroY = useDerivedValue(() =>
    interpolate(rotationY.value, [-1, 1], [-10, 10], Extrapolation.CLAMP)
  );

  const floatY     = useSharedValue(0);
  const rotateZ    = useSharedValue(0);
  const tapScale   = useSharedValue(1);
  const glowAlpha  = useSharedValue(GLOW_ALPHA[mochiState.state]);
  const glowScale  = useSharedValue(1);
  const glowScale2 = useSharedValue(1);

  useEffect(() => {
    const { amplitude, duration } = FLOAT[mochiState.state];
    const ease = Easing.bezier(0.4, 0, 0.2, 1);
    const alpha = GLOW_ALPHA[mochiState.state];

    floatY.value = withRepeat(
      withSequence(
        withTiming(-amplitude, { duration, easing: ease }),
        withTiming(0,          { duration, easing: ease })
      ), -1, true
    );

    glowAlpha.value = withTiming(alpha, { duration: 500 });

    glowScale.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: duration * 0.9, easing: ease }),
        withTiming(1.00, { duration: duration * 0.9, easing: ease })
      ), -1, true
    );

    glowScale2.value = withRepeat(
      withSequence(
        withTiming(1.12, { duration: duration * 1.4, easing: ease }),
        withTiming(1.00, { duration: duration * 1.4, easing: ease })
      ), -1, true
    );

    if (mochiState.state === 'great') {
      rotateZ.value = withRepeat(
        withSequence(
          withTiming(9,  { duration: 300 }),
          withTiming(-9, { duration: 600 }),
          withTiming(0,  { duration: 300 })
        ), -1, true
      );
    } else {
      rotateZ.value = withTiming(0, { duration: 400 });
    }
  }, [mochiState.state]);

  const fireHaptic = () => tapLight();

  const tap = Gesture.Tap().onStart(() => {
    'worklet';
    runOnJS(fireHaptic)();
    rotateZ.value = withSequence(
      withTiming(-15, { duration: 65 }),
      withTiming(13,  { duration: 105 }),
      withTiming(-4,  { duration: 85 }),
      withSpring(0,   { damping: 8, stiffness: 180 })
    );
    tapScale.value = withSequence(
      withTiming(0.88, { duration: 65 }),
      withSpring(1.0,  { damping: 5, stiffness: 200 })
    );
  });

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: floatY.value + gyroX.value * 0.4 },
      { translateX: gyroY.value },
      { rotateZ: `${rotateZ.value + gyroY.value * 0.06}deg` },
      { scale: tapScale.value },
    ],
  }));

  const outerGlowStyle = useAnimatedStyle(() => ({
    opacity: glowAlpha.value * 0.4,
    transform: [
      { scale: glowScale2.value },
      { translateX: gyroY.value * 2.0 },
      { translateY: gyroX.value * 1.2 },
    ],
  }));

  const innerGlowStyle = useAnimatedStyle(() => ({
    opacity: glowAlpha.value,
    transform: [
      { scale: glowScale.value },
      { translateX: gyroY.value * 1.4 },
      { translateY: gyroX.value * 0.9 },
    ],
  }));

  const showSparkles = mochiState.state === 'great' || mochiState.state === 'good';

  return (
    <GestureDetector gesture={tap}>
      <Animated.View
        style={[
          {
            width: size,
            height: size,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'visible',
          },
          bodyStyle,
        ]}
      >
        {/* Outer halo */}
        <Animated.View
          style={[
            {
              position: 'absolute',
              width: size * 2.2,
              height: size * 2.2,
              borderRadius: size * 1.1,
              backgroundColor: mochiState.color,
              shadowColor: mochiState.color,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 1,
              shadowRadius: size * 0.5,
            },
            outerGlowStyle,
          ]}
        />

        {/* Inner glow */}
        <Animated.View
          style={[
            {
              position: 'absolute',
              width: size * 1.5,
              height: size * 1.5,
              borderRadius: size * 0.75,
              backgroundColor: mochiState.color,
              shadowColor: mochiState.color,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 1,
              shadowRadius: size * 0.3,
            },
            innerGlowStyle,
          ]}
        />

        {/* Sparkle particles for great / good */}
        {showSparkles && (
          <SparkleRing color={mochiState.color} state={mochiState.state} size={size} />
        )}

        {/* Mochi image */}
        <Image
          source={mochiState.image}
          style={{ width: size, height: size, resizeMode: 'contain' }}
        />
      </Animated.View>
    </GestureDetector>
  );
}
