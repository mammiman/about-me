/*
 * Folyo ışığı: React Bits "Holo Card" bileşeninden uyarlandı (hue, sparkles ve ışık hesabı).
 * Copyright (c) 2026 David Haz, MIT + Commons Clause. Lisans metni: LICENSE-react-bits.md
 * "foilPages" deseni bu siteye özel: küçük web sayfası taslakları.
 */
export const FOIL_VERTEX_HEAD = `
varying vec2 vFoilUv;
varying vec3 vFoilX;
varying vec3 vFoilY;
`;

export const FOIL_VERTEX_BODY = `
vFoilUv = uv;
vFoilX = normalize((modelViewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
vFoilY = normalize((modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
`;

export const FOIL_FRAGMENT_HEAD = `
uniform sampler2D foilMask;
uniform float foilAspect;
uniform vec3 foilLamp;
varying vec2 vFoilUv;
varying vec3 vFoilX;
varying vec3 vFoilY;

const float FOIL_TAU = 6.28318530718;

struct Foil {
  float mask;
  float angle;
  float jitter;
  vec2 facet;
};

float foilHash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

vec2 foilHash2(vec2 p) {
  return vec2(foilHash(p), foilHash(p + 17.31));
}

vec3 foilHue(float t) {
  t = abs(fract(t * 0.5) * 2.0 - 1.0);
  vec3 c = mix(vec3(0.1, 0.25, 1.0), vec3(0.0, 0.85, 1.0), smoothstep(0.0, 0.25, t));
  c = mix(c, vec3(0.25, 1.0, 0.2), smoothstep(0.25, 0.45, t));
  c = mix(c, vec3(1.0, 0.92, 0.05), smoothstep(0.45, 0.65, t));
  c = mix(c, vec3(1.0, 0.45, 0.05), smoothstep(0.65, 0.85, t));
  return mix(c, vec3(0.95, 0.12, 0.3), smoothstep(0.85, 1.0, t));
}

float foilRect(vec2 q, vec4 r) {
  vec2 a = smoothstep(r.xy - 0.012, r.xy + 0.012, q);
  vec2 b = 1.0 - smoothstep(r.zw - 0.012, r.zw + 0.012, q);
  return a.x * a.y * b.x * b.y;
}

Foil foilPages(vec2 p) {
  vec2 g = (p - vec2(0.0703, 0.2246)) / vec2(0.2148, 0.2344);
  vec2 id = floor(g);
  vec2 q = fract(g);
  float kind = floor(foilHash(id + 5.3) * 3.0);
  float part = 0.0;
  float m = foilRect(q, vec4(0.05, 0.05, 0.95, 0.95)) * 0.42;
  vec4 r[5];
  r[0] = vec4(0.12, 0.11, 0.88, 0.18);
  if (kind < 0.5) {
    r[1] = vec4(0.12, 0.26, 0.88, 0.58);
    r[2] = vec4(0.12, 0.66, 0.34, 0.88);
    r[3] = vec4(0.39, 0.66, 0.61, 0.88);
    r[4] = vec4(0.66, 0.66, 0.88, 0.88);
  } else if (kind < 1.5) {
    r[1] = vec4(0.12, 0.26, 0.46, 0.88);
    r[2] = vec4(0.53, 0.26, 0.88, 0.42);
    r[3] = vec4(0.53, 0.5, 0.88, 0.57);
    r[4] = vec4(0.53, 0.65, 0.76, 0.72);
  } else {
    r[1] = vec4(0.12, 0.28, 0.72, 0.42);
    r[2] = vec4(0.12, 0.49, 0.56, 0.55);
    r[3] = vec4(0.12, 0.63, 0.47, 0.88);
    r[4] = vec4(0.53, 0.63, 0.88, 0.88);
  }
  for (int i = 0; i < 5; i++) {
    float c = foilRect(q, r[i]);
    if (c > 0.5) part = float(i) + 1.0;
    m = max(m, c);
  }
  vec2 key = id + part * 13.7;
  return Foil(m, foilHash(key + 6.0) * FOIL_TAU, foilHash(id + 8.0) + part * 0.13, (foilHash2(key + 2.0) - 0.5) * 0.6);
}

vec4 foilSparkles(vec2 p, vec3 halfway, vec2 sweep, float awake) {
  vec2 g = p * 62.0;
  vec2 cell = floor(g);
  vec2 d = fract(g) - 0.5 - (foilHash2(cell) - 0.5) * 0.36;
  float spin = foilHash(cell + 3.0) * FOIL_TAU;
  d = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * d;
  vec2 a = abs(d);
  float hexagon = max(a.x * 0.866 + a.y * 0.5, a.y);
  float size = mix(0.22, 0.38, foilHash(cell + 2.0));
  float piece = smoothstep(size, size - 0.07, hexagon) * step(0.3, foilHash(cell + 4.0));
  vec3 facet = normalize(vec3((foilHash2(cell + 6.0) - 0.5) * 0.9, 1.0));
  float flash = pow(max(dot(facet, halfway), 0.0), 6.0);
  vec3 tint = foilHue(dot(sweep, vec2(cos(spin), sin(spin))) * 1.2 + dot(sweep, vec2(0.8, 0.6)) * 0.8 + foilHash(cell + 8.0) * 0.5);
  // Beyaz kartta da görünsün diye ışık eklenmez, pullar yüzeyin üstüne boyanır
  return vec4(tint * (0.75 + 0.3 * flash) + vec3(0.7 * pow(flash, 3.0)), piece * (0.45 + 0.55 * flash) * awake);
}
`;

export const FOIL_FRAGMENT_BODY = `
{
  vec2 mask = texture2D(foilMask, vFoilUv).rg;
  vec3 axisX = normalize(vFoilX);
  vec3 axisY = normalize(vFoilY);
  vec3 axisZ = normalize(cross(axisX, axisY));
  vec3 toEye = normalize(vViewPosition);
  vec3 toLamp = normalize(foilLamp + vViewPosition);
  vec3 eye = vec3(dot(toEye, axisX), dot(toEye, axisY), dot(toEye, axisZ));
  vec3 lamp = vec3(dot(toLamp, axisX), dot(toLamp, axisY), dot(toLamp, axisZ));
  vec3 halfway = normalize(lamp + eye);
  vec2 sweep = lamp.xy + eye.xy;
  float sheen = pow(max(halfway.z, 0.0), 10.0);
  vec2 p = vec2(vFoilUv.x, (1.0 - vFoilUv.y) * foilAspect);
  Foil f = foilPages(p);
  float phase = dot(sweep, vec2(cos(f.angle), sin(f.angle))) * 0.8 + dot(sweep, vec2(0.8, 0.6)) * 1.3 + f.jitter * 0.35;
  float glint = pow(max(dot(normalize(vec3(f.facet, 1.0)), halfway), 0.0), 24.0);
  float awake = mix(0.6, 1.0, smoothstep(0.02, 0.25, length(eye.xy)));
  vec3 foil = mix(foilHue(phase), vec3(1.0), 0.1) * (0.75 + 0.3 * sheen) + vec3(0.89, 0.9, 0.93) * glint * 0.45;
  outgoingLight = mix(outgoingLight, foil, clamp(f.mask * mask.r * awake * 0.85, 0.0, 1.0));
  vec4 glitter = foilSparkles(p, halfway, sweep, awake);
  outgoingLight = mix(outgoingLight, glitter.rgb, clamp(glitter.a * mask.g, 0.0, 1.0));
}
`;
