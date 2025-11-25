import { useRef, useMemo } from 'react';
import { useFrame, extend, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { shaderMaterial, useTexture } from '@react-three/drei';

// Custom Shader Material - Scan + Depth + Grain
// Ported from the reference WebGL implementation
const CyberScanMaterial = shaderMaterial(
  {
    uTexture: new THREE.Texture(),
    uDepthTexture: new THREE.Texture(), // Using same texture for depth if one isn't available
    uTime: 0,
    uResolution: new THREE.Vector2(1, 1),
    uScanColor: new THREE.Color(0.0, 1.0, 1.0), // User's Cyan
    
    // Scan parameters
    uScanPos: 0.0,
    uScanWidth: 0.03,
    uScanGlow: 1.2,
    uPulseAmp: 0.35,
    uPulseFreq: 0.9,
    uDepthScale: 1.0,
    uGrainAmount: 0.045,
    uJitterAmp: 0.004,
  },
  // Vertex Shader
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
          // Fragment Shader
        `
          precision highp float;
      
          uniform sampler2D uTexture;
          uniform sampler2D uDepthTexture;
          uniform float uTime;
          uniform vec2 uResolution;
          uniform vec3 uScanColor;
      
          uniform float uScanPos; // Now represents radial progress (0.0 to 1.0+)
          uniform float uScanWidth;
          uniform float uScanGlow;
          uniform float uPulseAmp;
          uniform float uPulseFreq;
          uniform float uDepthScale;
          uniform float uGrainAmount;
          uniform float uJitterAmp;
      
          varying vec2 vUv;
      
          const float PI = 3.14159265359;
      
          // Random function
          float rand(vec2 co){
            return fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453);
          }
      
          // Value noise for more coherent pixelation
          float noise(vec2 p) {
              vec2 ip = floor(p);
              vec2 u = fract(p);
              u = u*u*(3.0-2.0*u);
              
              float res = mix(
                  mix(rand(ip), rand(ip+vec2(1.0,0.0)), u.x),
                  mix(rand(ip+vec2(0.0,1.0)), rand(ip+vec2(1.0,1.0)), u.x),
                  u.y);
              return res;
          }
      
          void main(){
           vec2 uv = vUv;

           // Sample depth (assume single channel depth in red channel)
           float d = texture2D(uDepthTexture, uv).r;

           // Depth-based parallax: offset uv by depth map to create pseudo 3D
           vec2 depthOffset = (d - 0.5) * uDepthScale * vec2(0.03, 0.02);
           vec2 displacedUV = uv + depthOffset;

           // Fetch base color
           vec4 base = texture2D(uTexture, displacedUV);

           // --- PROCEDURAL DOT GRID (screen-space) ---
           float aspect = uResolution.x / uResolution.y;
           vec2 tUv = vec2(uv.x * aspect, uv.y);
           float tiling = 120.0;
           vec2 tiledUv = mod(tUv * tiling, 2.0) - 1.0;
           float brightness = noise(tUv * tiling * 0.5);
           float dist = length(tiledUv);
           float dotShape = smoothstep(0.5, 0.49, dist);
           float dotMask = dotShape * brightness;

           // --- DEPTH-BASED FLOW (shell in depth space) ---
           float flow = 1.0 - smoothstep(0.0, uScanWidth, abs(d - uScanPos));

           float mask = dotMask * flow;

           // Pulse that syncs with global time
           float pulse = 1.0 + uPulseAmp * sin(uTime * uPulseFreq * 6.28318530718);

           // Scan layer color (cyan in our case)
           vec3 scanLayer = uScanColor * mask * pulse * 4.0;

           // Screen blend the scan layer over the base image
           vec3 baseColor = base.rgb;
           vec3 finalColor = 1.0 - (1.0 - baseColor) * (1.0 - scanLayer);

           // --- GRAIN / NOISE ---
           float g = rand(uv * 1000.0 + uTime * 5.0);
           float grain = (g - 0.5) * uGrainAmount;
           finalColor += grain;

           gl_FragColor = vec4(finalColor, 1.0);
         }
        `);

extend({ CyberScanMaterial });

export const ScanningImage = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const materialRef = useRef<any>(null);
  const { viewport } = useThree();

  const texture = useTexture('/cyber-city.png');
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  
  // Use the same texture for depth since we don't have a specific depth map
  const depthTexture = texture; 
  
  const scanColor = useMemo(() => new THREE.Color(0.0, 1.0, 1.0), []); // Cyan

  useFrame(({ clock }) => {
    if (materialRef.current) {
      const time = clock.getElapsedTime();

      // --- SCAN MOTION ---
      // The scan position now wraps with easing, so it slows down at the edges.
      // We will adjust the speed for the `uScanPos` uniform which is used in the shader
      // to drive the eased movement.
      const speed = 0.12; 
      // We want uScanPos to go from 0 to 1 linearly, and the shader will apply the easing
      const raw = (time * speed) % 1.0;
      const scanNorm = Math.sin(raw * Math.PI * 0.5);

      // Update Uniforms
      materialRef.current.uTime = time;
      materialRef.current.uScanPos = scanNorm;
      materialRef.current.uResolution.set(viewport.width, viewport.height);
    }
  });

  return (
    <mesh>
      <planeGeometry args={[viewport.width, viewport.height]} />
      {/* @ts-ignore */}
      <cyberScanMaterial 
        ref={materialRef} 
        uTexture={texture}
        uDepthTexture={depthTexture}
        uScanColor={scanColor}
        transparent
      />
    </mesh>
  );
};
