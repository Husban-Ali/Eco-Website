/**
 * One leaf, drawn entirely in a shader on a subdivided plane:
 * - the outline, midrib and side veins come from the UVs,
 * - `uDisease` grows brown, yellow-haloed lesions out of noise,
 * - `uScan` sweeps a scan line tip to base and tints what it has read,
 * - `uFound` rings the lesions the "AI" picked out,
 * - `uCurl` and time bend the plane so it feels alive.
 */

export const leafVertex = /* glsl */ `
  uniform float uTime;
  uniform float uCurl;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vUv = uv;
    vec3 p = position;
    float x = p.x;
    float y = p.y;

    // Cup the leaf along its midrib and droop the tip a little.
    p.z += uCurl * (x * x) * 0.9;
    p.z -= uCurl * 0.25 * (y * y);
    // A slow breeze.
    p.z += sin(uTime * 1.3 + y * 2.4) * 0.035 + sin(uTime * 0.7 + x * 3.1) * 0.02;

    vec4 world = modelMatrix * vec4(p, 1.0);
    vView = normalize(cameraPosition - world.xyz);
    vNormal = normalize(normalMatrix * vec3(-2.0 * uCurl * x * 0.9, 0.5 * uCurl * y, 1.0));
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

export const leafFragment = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uDisease;
  uniform float uScan;
  uniform float uFound;
  uniform float uGlow;
  uniform vec3 uHealthyA;
  uniform vec3 uHealthyB;
  uniform vec3 uVein;
  uniform vec3 uLesion;
  uniform vec3 uHalo;
  uniform vec3 uScanColor;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  // Half-width of the leaf blade at height t (0 = stem end, 1 = tip).
  float bladeWidth(float t) {
    float body = pow(sin(3.14159 * clamp(t, 0.0, 1.0)), 0.85);
    float tip = smoothstep(1.0, 0.72, t);
    return 0.46 * body * mix(0.55, 1.0, tip);
  }

  void main() {
    // Leaf space: x in [-0.5, 0.5], t from stem (0) to tip (1).
    float x = vUv.x - 0.5;
    float t = vUv.y;
    float w = bladeWidth(t);
    // Slightly wavy, serrated edge.
    float edge = w * (1.0 + 0.035 * sin(t * 70.0) + 0.04 * (noise(vec2(t * 9.0, 1.0)) - 0.5));
    float inside = edge - abs(x);
    if (inside < 0.0 || t < 0.02) discard;

    float rim = smoothstep(0.0, 0.035, inside);
    float across = abs(x) / max(w, 1e-3);

    // Veins: midrib plus side veins running up and out.
    float midrib = smoothstep(0.012, 0.0, abs(x)) * smoothstep(0.98, 0.6, t);
    float sideCoord = (t - abs(x) * 1.25) * 11.0;
    float side = smoothstep(0.08, 0.0, abs(fract(sideCoord) - 0.5) - 0.42) * smoothstep(0.98, 0.25, across);
    float veins = max(midrib, side * 0.55);

    vec3 base = mix(uHealthyA, uHealthyB, smoothstep(0.0, 1.0, t * 0.7 + across * 0.5));
    base *= 0.9 + 0.2 * fbm(vec2(x, t) * 14.0);
    vec3 color = mix(base, uVein, veins * 0.65);

    // Disease: lesions grow out of a few seeds and the noise field as uDisease rises.
    vec2 q = vec2(x * 2.2, t * 1.6);
    float field = fbm(q * 3.4 + 7.0);
    float seeds = 0.0;
    seeds = max(seeds, smoothstep(0.24, 0.0, distance(q, vec2(0.28, 0.62))));
    seeds = max(seeds, smoothstep(0.20, 0.0, distance(q, vec2(-0.32, 0.92))));
    seeds = max(seeds, smoothstep(0.18, 0.0, distance(q, vec2(0.12, 1.22))));
    seeds = max(seeds, smoothstep(0.16, 0.0, distance(q, vec2(-0.18, 0.40))));
    float spread = field * 0.75 + seeds * 0.7;
    // Full infection covers roughly a third of the blade, not all of it.
    float threshold = 1.32 - uDisease * 0.62;
    float lesion = smoothstep(threshold, threshold + 0.05, spread);
    float halo = smoothstep(threshold - 0.14, threshold, spread) * (1.0 - lesion);
    vec3 lesionColor = mix(uLesion, uLesion * 0.6, smoothstep(threshold + 0.02, threshold + 0.25, spread));
    lesionColor *= 0.85 + 0.3 * fbm(q * 18.0);
    color = mix(color, uHalo, halo * 0.75 * uDisease);
    color = mix(color, lesionColor, lesion);

    // Scan: a bright line moving tip to base; read area picks up a faint grid.
    float scanY = mix(1.08, -0.08, uScan);
    float scanned = step(scanY, t) * step(0.001, uScan);
    float line = smoothstep(0.018, 0.0, abs(t - scanY)) * step(0.001, uScan) * step(uScan, 0.999);
    vec2 grid = abs(fract(vec2(x, t) * 24.0) - 0.5);
    float gridLine = smoothstep(0.47, 0.5, max(grid.x, grid.y));
    color = mix(color, color * 0.75 + uScanColor * 0.25, scanned * 0.55);
    color += uScanColor * gridLine * scanned * 0.12;

    // Found: lesion borders pulse once the scan has read them.
    float border = smoothstep(threshold - 0.05, threshold, spread) * smoothstep(threshold + 0.09, threshold + 0.02, spread);
    float pulse = 0.65 + 0.35 * sin(uTime * 4.0);
    color = mix(color, vec3(1.0, 0.32, 0.25), border * uFound * pulse * 0.9);

    // Light: soft key from the top, fresnel glow on the rim.
    vec3 n = normalize(vNormal);
    float diffuse = 0.55 + 0.45 * max(dot(n, normalize(vec3(0.3, 0.8, 0.6))), 0.0);
    float fresnel = pow(1.0 - max(dot(n, normalize(vView)), 0.0), 2.2);
    color *= diffuse;
    color += uHealthyB * fresnel * 0.35 * uGlow;
    color += uScanColor * line * 1.6;
    // Thin luminous outline.
    color += uHealthyB * smoothstep(0.012, 0.0, inside) * 0.9 * uGlow * (1.0 - uDisease * 0.6);

    gl_FragColor = vec4(color, rim);
  }
`
