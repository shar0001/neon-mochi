/**
 * Neon Mochi - LiquidGlassJar
 * Skia RuntimeEffect でレンダリングする液体ガラス瓶
 * ジャイロスコープに反応するフレネル反射・コイン粒子付き
 */

import React, { useEffect } from 'react';
import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import {
  useFrameCallback,
  useSharedValue,
  useDerivedValue,
  withTiming,
} from 'react-native-reanimated';
import { LIQUID_GLASS_SHADER } from '@/shaders/liquidGlass';
import { useGyroscope } from '@/hooks/useGyroscope';

export const JAR_W = 180;
export const JAR_H = 240;

// シェーダーエフェクトをモジュールレベルで一度だけ生成
const jarEffect = Skia.RuntimeEffect.Make(LIQUID_GLASS_SHADER);

interface LiquidGlassJarProps {
  /** 満充填率 0.0 〜 1.0 */
  fillLevel: number;
  /** パーティクル密度 0.0 〜 1.0（コインが揺れる演出） */
  particleDensity?: number;
}

export function LiquidGlassJar({
  fillLevel,
  particleDensity = 0,
}: LiquidGlassJarProps) {
  const { rotationX, rotationY } = useGyroscope(true);

  // アニメーション用 SharedValues
  const iTime = useSharedValue(0);
  const fillSV = useSharedValue(fillLevel);
  const densitySV = useSharedValue(particleDensity);

  // fillLevel が変わったら滑らかに遷移
  useEffect(() => {
    fillSV.value = withTiming(fillLevel, { duration: 800 });
  }, [fillLevel]);

  useEffect(() => {
    densitySV.value = withTiming(particleDensity, { duration: 300 });
  }, [particleDensity]);

  // 毎フレーム iTime を加算
  useFrameCallback((info) => {
    if (info.timeSincePreviousFrame) {
      iTime.value = iTime.value + info.timeSincePreviousFrame / 1000;
    }
  });

  // ユニフォームを毎フレーム更新 (worklet 上で実行)
  const uniforms = useDerivedValue(() => ({
    iResolution: [JAR_W, JAR_H] as [number, number],
    iTime: iTime.value,
    rotationX: rotationX.value,
    rotationY: rotationY.value,
    fillLevel: fillSV.value,
    particleDensity: densitySV.value,
  }));

  // シェーダーのコンパイルに失敗した場合はフォールバック
  if (!jarEffect) {
    return null;
  }

  return (
    <Canvas style={{ width: JAR_W, height: JAR_H }}>
      <Fill>
        <Shader source={jarEffect} uniforms={uniforms} />
      </Fill>
    </Canvas>
  );
}
