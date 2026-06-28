precision highp float;

varying vec3 vWorldPos;

uniform float uSliceThickness;
uniform float uTwistPerSlice;
uniform float uY0;
uniform int   uLayerCount;
uniform float uEdges[32];
uniform vec3  uColors[32];
uniform bool  uCutawayEnabled;
uniform float uCutawayY;
uniform float uROuterMax;
uniform float uLayerHalfWidth;

void main() {
  if (uCutawayEnabled && vWorldPos.y > uCutawayY) discard;

  float x = vWorldPos.x;
  float y = vWorldPos.y;
  float z = vWorldPos.z;

  float r   = sqrt(x * x + z * z);
  float phi = atan(z, x);

  float k   = floor((y - uY0) / uSliceThickness);
  float ak  = k * uTwistPerSlice;

  float d    = r * cos(phi - ak);
  float absD = abs(d);

  // Map absD into layer space by scaling to the rim radius (rOuterMax).
  // This keeps all layer boundaries at fixed absolute distances — flat layers —
  // and the conical turning simply cuts away outer layers toward the base.
  float scaledD = absD * uLayerHalfWidth / max(1.0, uROuterMax);

  vec3 color = uLayerCount > 0 ? uColors[uLayerCount - 1] : vec3(0.15, 0.12, 0.10);
  for (int i = 0; i < 32; i++) {
    if (i >= uLayerCount) break;
    if (scaledD >= uEdges[i] && scaledD < uEdges[i + 1]) {
      color = uColors[i];
      break;
    }
  }

  gl_FragColor = vec4(color, 1.0);
}
