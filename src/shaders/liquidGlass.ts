/**
 * Neon Mochi - Liquid Glass SkSL Shader
 * SDF + フレネル反射 + ジャイロ連動の光沢エフェクト
 *
 * Phase 3 Skiaシェーダー実装:
 * - Signed Distance Function で瓶の形状
 * - フレネル反射でガラス質感
 * - ジャイロデータで光の反射角を変化
 */

/** Liquid Glass shader source (SkSL) */
export const LIQUID_GLASS_SHADER = `
uniform float2 iResolution;
uniform float iTime;
uniform float rotationX;
uniform float rotationY;
uniform float fillLevel;      // 0.0 - 1.0
uniform float particleDensity; // 0.0 - 1.0

// Smooth minimum for organic shapes
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * h * k * (1.0 / 6.0);
}

// Jar SDF
float jarSDF(float2 p) {
  // Main body (rounded rect)
  float2 d = abs(p - float2(0.5, 0.45)) - float2(0.25, 0.35);
  float body = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.08;
  
  // Neck
  float2 dn = abs(p - float2(0.5, 0.1)) - float2(0.08, 0.05);
  float neck = length(max(dn, 0.0)) + min(max(dn.x, dn.y), 0.0) - 0.02;
  
  return smin(body, neck, 0.1);
}

// Fresnel approximation
float fresnel(float cosTheta, float f0) {
  return f0 + (1.0 - f0) * pow(1.0 - cosTheta, 5.0);
}

// Hash for particles
float hash(float2 p) {
  return fract(sin(dot(p, float2(127.1, 311.7))) * 43758.5453);
}

half4 main(float2 fragCoord) {
  float2 uv = fragCoord / iResolution;
  
  // Gyro-influenced light direction
  float2 lightDir = float2(
    0.3 + rotationY * 0.3,
    -0.5 + rotationX * 0.2
  );
  
  float dist = jarSDF(uv);
  
  if (dist > 0.005) {
    // Outside jar - transparent
    return half4(0.0, 0.0, 0.0, 0.0);
  }
  
  // === Glass body ===
  // Base glass color (very subtle tint)
  float3 glassColor = float3(0.95, 0.97, 0.96);
  
  // Edge glow (fresnel)
  float edge = smoothstep(-0.005, 0.0, dist);
  float rim = 1.0 - smoothstep(0.0, 0.15, abs(dist));
  float f = fresnel(1.0 - rim, 0.04);
  
  // Specular highlight (moves with gyro)
  float2 specPos = uv - float2(0.5 + lightDir.x * 0.1, 0.3 + lightDir.y * 0.1);
  float spec = exp(-dot(specPos, specPos) * 40.0) * 0.8;
  
  // Secondary highlight
  float2 specPos2 = uv - float2(0.35 + lightDir.x * 0.05, 0.55 + lightDir.y * 0.08);
  float spec2 = exp(-dot(specPos2, specPos2) * 60.0) * 0.3;
  
  // === Fill level (liquid inside) ===
  float fillY = 1.0 - fillLevel;
  float liquidMask = smoothstep(fillY + 0.01, fillY - 0.01, uv.y);
  
  // Liquid color (electric mint, semi-transparent)
  float3 liquidColor = float3(0.0, 0.9, 0.62);
  float liquidAlpha = 0.2 * liquidMask;
  
  // Liquid surface wave
  float wave = sin(uv.x * 20.0 + iTime * 2.0) * 0.005;
  float surfaceLine = smoothstep(0.002, 0.0, abs(uv.y - (fillY + wave)));
  
  // === Particles (チリ) ===
  float particles = 0.0;
  if (particleDensity > 0.01) {
    for (float i = 0.0; i < 20.0; i++) {
      float2 particlePos = float2(
        hash(float2(i, 0.0)),
        hash(float2(0.0, i))
      );
      // Animate particles upward
      particlePos.y = fract(particlePos.y - iTime * (0.02 + hash(float2(i, i)) * 0.03));
      
      float2 diff = uv - float2(0.3 + particlePos.x * 0.4, 0.2 + particlePos.y * 0.6);
      float particleDist = length(diff);
      float particleSize = 0.002 + hash(float2(i * 3.0, i * 7.0)) * 0.003;
      particles += smoothstep(particleSize, 0.0, particleDist) * particleDensity;
    }
  }
  
  // === Compose ===
  float3 color = glassColor * 0.1; // Very subtle base
  color += f * 0.3;                 // Fresnel rim
  color += spec;                    // Main specular
  color += spec2;                   // Secondary specular
  color = mix(color, liquidColor, liquidAlpha); // Liquid fill
  color += surfaceLine * float3(0.0, 0.9, 0.62) * 0.5; // Surface line
  color += particles * float3(0.0, 0.9, 0.62); // Particles in mint
  
  // Glass alpha (mostly transparent with rim and highlights)
  float alpha = 0.08 + f * 0.4 + spec * 0.8 + spec2 * 0.5 + liquidAlpha * 0.6 + surfaceLine * 0.4 + particles * 0.6;
  
  return half4(half3(color), half(alpha));
}
`;

/**
 * Ceramic surface shader for buttons and cards
 */
export const CERAMIC_SURFACE_SHADER = `
uniform float2 iResolution;
uniform float rotationX;
uniform float rotationY;

half4 main(float2 fragCoord) {
  float2 uv = fragCoord / iResolution;
  
  // Subtle matte gradient
  float gradient = mix(0.96, 0.92, uv.y);
  
  // Very subtle noise for matte texture
  float noise = fract(sin(dot(uv * 100.0, float2(12.9898, 78.233))) * 43758.5453);
  gradient += noise * 0.008;
  
  // Soft specular (gyro reactive)
  float2 specUV = uv - float2(0.5 + rotationY * 0.1, 0.3 + rotationX * 0.1);
  float spec = exp(-dot(specUV, specUV) * 8.0) * 0.04;
  
  float3 color = float3(gradient + spec);
  
  // Warm tint
  color.r += 0.01;
  color.b -= 0.005;
  
  return half4(half3(color), 1.0);
}
`;
