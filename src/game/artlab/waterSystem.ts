import * as THREE from 'three';
import { EXPANSION_BASE_URL } from '../engine3d/WorldManager';
import { POND_CENTER, POND_RADIUS } from './proceduralTextures';

export interface PondWaterHandle {
  mesh: THREE.Mesh;
  update: (elapsed: number) => void;
  triggerRipple: () => void;
  dispose: () => void;
}

/**
 * Custom GLSL natural pond water surface for Phase A benchmark:
 * - Dual-layer animated normal-map ripples (using existing `textures/water_normal.png`)
 * - Depth-based shallow emerald → deep teal absorption over the real sculpted pebbled bed
 * - Fresnel sky reflection + warm morning sun specular glints
 * - Soft animated shoreline foam ring + expanding interaction ripple
 */
export function buildNaturalPondWater(): PondWaterHandle {
  const loader = new THREE.TextureLoader();
  const normalTex = loader.load(`${EXPANSION_BASE_URL}/textures/water_normal.png`);
  normalTex.wrapS = THREE.RepeatWrapping;
  normalTex.wrapT = THREE.RepeatWrapping;

  const geo = new THREE.CircleGeometry(1, 48);
  geo.rotateX(-Math.PI / 2);

  const uniforms = {
    uTime: { value: 0 },
    uNormalMap: { value: normalTex },
    uSunDir: { value: new THREE.Vector3(0.55, 0.68, 0.48).normalize() },
    uShallowColor: { value: new THREE.Color('#4ca896') },
    uDeepColor: { value: new THREE.Color('#184f59') },
    uSkyColor: { value: new THREE.Color('#ffeed0') },
    uRippleTime: { value: -10.0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying float vRadial;
      uniform float uTime;

      void main() {
        vUv = uv;
        vec2 centered = (uv - 0.5) * 2.0;
        vRadial = length(centered);
        vec3 pos = position;
        pos.y += sin(pos.x * 5.0 + uTime * 1.4) * 0.012 + cos(pos.z * 6.0 + uTime * 1.1) * 0.01;
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying float vRadial;

      uniform float uTime;
      uniform sampler2D uNormalMap;
      uniform vec3 uSunDir;
      uniform vec3 uShallowColor;
      uniform vec3 uDeepColor;
      uniform vec3 uSkyColor;
      uniform float uRippleTime;

      void main() {
        // Dual scrolling ripple normal layers
        vec2 uv1 = vUv * 2.6 + vec2(uTime * 0.025, uTime * 0.018);
        vec2 uv2 = vUv * 3.4 - vec2(uTime * 0.019, -uTime * 0.022);
        vec3 n1 = texture2D(uNormalMap, uv1).rgb * 2.0 - 1.0;
        vec3 n2 = texture2D(uNormalMap, uv2).rgb * 2.0 - 1.0;
        vec3 normal = normalize(vec3((n1.x + n2.x) * 0.24, 1.0, (n1.y + n2.y) * 0.24));

        // Concentric interaction ripple
        float age = uTime - uRippleTime;
        float ring = 0.0;
        if (age > 0.0 && age < 2.2) {
          float rPos = age * 0.42;
          ring = exp(-pow((vRadial - rPos) * 18.0, 2.0)) * (1.0 - age / 2.2);
          normal.x += ring * 0.4;
        }

        // Depth absorption (shallower near shore edge, richer deep teal in center)
        float depthFactor = clamp(1.0 - vRadial, 0.0, 1.0);
        vec3 waterCol = mix(uShallowColor, uDeepColor, pow(depthFactor, 0.72));

        // Fresnel reflection blend
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.0);
        waterCol = mix(waterCol, uSkyColor, fresnel * 0.48);

        // Soft sunlit specular glints
        vec3 halfVec = normalize(uSunDir + viewDir);
        float spec = pow(max(dot(normal, halfVec), 0.0), 54.0);
        waterCol += vec3(1.0, 0.93, 0.75) * spec * 0.72;

        // Animated shoreline foam kiss
        float shoreFoam = smoothstep(0.82, 0.97, vRadial + sin(uTime * 2.1 + vWorldPos.x * 3.0) * 0.025);
        waterCol = mix(waterCol, vec3(0.95, 0.97, 0.92), shoreFoam * 0.46 + ring * 0.35);

        float alpha = mix(0.32, 0.86, smoothstep(1.0, 0.72, vRadial));
        gl_FragColor = vec4(waterCol, alpha);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'ArtLab_Pond_Water';
  mesh.position.set(POND_CENTER.x, -0.22, POND_CENTER.z);
  mesh.scale.set(POND_RADIUS.rx * 0.98, 1, POND_RADIUS.rz * 0.98);

  return {
    mesh,
    update: (elapsed: number) => {
      uniforms.uTime.value = elapsed;
    },
    triggerRipple: () => {
      uniforms.uRippleTime.value = uniforms.uTime.value;
    },
    dispose: () => {
      normalTex.dispose();
      mat.dispose();
      geo.dispose();
    },
  };
}
