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

  // Outermost layer is the fallback for regions beyond the laminate edge
  vec3 color = uLayerCount > 0 ? uColors[uLayerCount - 1] : vec3(0.15, 0.12, 0.10);
  for (int i = 0; i < 32; i++) {
    if (i >= uLayerCount) break;
    if (absD >= uEdges[i] && absD < uEdges[i + 1]) {
      color = uColors[i];
      break;
    }
  }

  gl_FragColor = vec4(color, 1.0);
}
