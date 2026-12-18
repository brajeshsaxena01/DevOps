export const vertexShader = `#version 300 es
in vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }`;

/**
 * Sunlight on the floor of a shallow stream. Three layers drift at different
 * speeds and move by different amounts on scroll, which gives the depth.
 */
export const fragmentShader = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uTime;
uniform float uScroll;
uniform vec3 uBase;
uniform vec3 uDeep;
uniform vec3 uLight;
uniform float uStrength;
uniform vec3 uRipples[8];
out vec4 outColor;

float net(vec2 p, float t) {
  for (int i = 0; i < 4; i++) {
    p += 0.5 * sin(p.yx * vec2(1.15, 1.35) + t * vec2(0.55, -0.45) + float(i) * 1.9);
    p = mat2(0.86, 0.51, -0.51, 0.86) * p * 1.12;
  }
  vec2 ridge = abs(sin(p));
  return pow(1.0 - min(ridge.x, ridge.y), 7.0);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec2 p = px / 420.0;
  float glint = 0.0;
  for (int i = 0; i < 8; i++) {
    float age = uTime - uRipples[i].z;
    if (age < 0.0 || age > 3.0) continue;
    vec2 away = (px - uRipples[i].xy) / 420.0;
    float d = length(away);
    float front = (d - age * 0.42) * 9.0;
    float ring = sin((d - age * 0.42) * 42.0) * exp(-front * front) * exp(-age * 1.3);
    p += away / max(d, 0.001) * ring * 0.09;
    glint += max(ring, 0.0);
  }
  float t = uTime;
  vec2 flow = vec2(-t * 0.07, t * 0.018);
  float far = net(p * 2.0 + flow * 0.5 + vec2(0.0, uScroll * 0.2), t * 0.5);
  float mid = net(p * 3.2 + flow + vec2(4.0, uScroll * 0.9), t * 0.7);
  float near = net(p * 5.0 + flow * 2.1 + vec2(9.0, uScroll * 2.6), t * 0.95);
  float swell = 0.5 + 0.5 * sin(p.x * 1.6 + p.y * 2.2 + uScroll * 0.2 - t * 0.14 + sin(p.y * 1.8 + t * 0.1));
  vec3 color = mix(uBase, uDeep, swell * 0.75);
  float light = far * 0.55 + mid * 0.4 + near * 0.28;
  color = mix(color, uLight, clamp((light + glint * 1.1) * uStrength, 0.0, 0.75));
  outColor = vec4(color, 1.0);
}`;
