🌫️ FRAME-BY-FRAME SLOW DESCRIPTION OF THE ANIMATION
0 — 0.2s

A dark screen.
You can barely see anything at first except the faintest, faintest floating texture.
Like a film grain that hasn’t decided whether it wants to exist yet.
Tiny particles drift in and out of visibility — slow, hesitant, drifting like dust caught in a single beam of light.

⭐ THE MOMENT THE SCAN BEGINS
0.2s — 0.4s

A bright vertical line — thin as a strand of light — suddenly appears at the far left edge.
It’s not sharp. It glows softly, like neon bleeding into fog.
The edges feather outward, vibrating just a little, as if powered by unstable energy.

The line pulses once
— a soft inhale
— then begins sliding to the right.

➡️ THE TRAVEL OF THE SCAN LINE

(The heart of the animation — very slow motion description)

0.4s — 1.5s

The scanning line glides horizontally.
Its movement is smooth, but not perfectly smooth —
there’s a gentle micro-tremble, like an electrical hum causing the line to jitter by one pixel up and down.
This jitter gives it life.

As the line moves right, everything behind it begins to lift out of the darkness.

A human face begins to emerge.
But not all at once.
It rises like a relief sculpture being carved by the moving line.

Immediately behind the line, the face appears flat — just brightness and shadow.
But 0.3 seconds later, the depth map effect kicks in:

the nose protrudes forward

the cheeks round out

the forehead leans back

the chin dips into shadow

It feels like the face is being built from the scan, piece by piece.

🌑 THE GRAIN TEXTURE

The entire screen has a soft, dynamic grain:
not harsh, not static —
it’s organic, drifting, more like mist or fine digital dust.

Every time the scan line passes a region:

the grain tightens briefly (more contrast)

then relaxes

as if the scan “energizes” each pixel for a moment

This causes a slight shimmering effect over the entire image.

🌬️ THE DEPTH MOTION
1.5s — 2.5s

As more of the face is revealed, the depth effect becomes more pronounced.

The face doesn’t stay still —
it breathes.

The cheeks expand outward and retract a millimeter.
The nose rises and falls subtly, like a heartbeat transmitting through the depth map.
The background warps gently, bending inward toward the scan line like it’s pulling reality with it.

This gives a hypnotic, underwater feeling —
as if the whole scene exists inside a soft, rippling fluid.

⚡ THE PULSE

Every ~0.6 seconds, a pulse of brightness travels along the scan line:

The line brightens.

The glow intensifies.

The film grain shifts sharply — like static being jolted.

The face’s highlights flare for an instant.

Then everything settles back like a heartbeat exhaling.

It feels like the scan line has a rhythmic life-force.

▶️ THE SECOND HALF — MORE REFINEMENT, MORE DEPTH
2.5s — 4.5s

The line continues its steady crawl to the right.
More of the face emerges:

eyelids

eyelashes

the curve of the lips

the slope of the nose bridge

The depth now becomes more 3D —
you feel like the face could almost break out of the screen.

The grain adds texture, like a hologram struggling to stabilize.

The lighting gently sways, synchronized with the scanning motion.

🌌 WHEN THE SCAN REACHES THE FAR RIGHT
4.5s — 5.0s

The line slows slightly —
barely noticeable, like a sigh at the end of a long breath.

The glow softens.

The completed face now appears fully sculpted, emerging from darkness with a surreal, dreamlike 3D shape —
not photographic, not flat, but something between digital and organic.

The grain continues drifting, giving a sense of infinite depth.

🌫️ THE FINAL MOMENTS
5.0s — End

The line disappears.
The face remains, suspended in a twilight glow.
The grain settles into a gentle, atmospheric drift —
like particles falling in slow motion.

The animation fades out, leaving behind the impression of a scanning machine that revealed not just an image but a presence. <!doctype html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>WebGL Scan + Depth Demo</title>
  <style>
    html,body { height:100%; margin:0; background:#000; display:flex; align-items:center; justify-content:center; }
    canvas { width:100vw; height:100vh; display:block; }
  </style>
</head>
<body>
<canvas id="c"></canvas>

<script>
// ---------- CONFIG ----------
const VIDEO_SRC = "/mnt/data/Scanning effect with depth map _ Codrops - Google Chrome 2025-11-23 23-40-19.mp4";
// If you have separate color image and depth image use those URLs instead:
const COLOR_SRC = null; // e.g. "/path/to/color.jpg" (null means use VIDEO_SRC if available)
const DEPTH_SRC = null; // e.g. "/path/to/depth.png" (if null we will use the video's red channel as depth if video present)

// ---------- WEBGL BOILERPLATE ----------
const canvas = document.getElementById('c');
const gl = canvas.getContext('webgl2', { antialias: true });
if(!gl) { alert('WebGL2 required'); throw new Error('WebGL2 required'); }
let DPR = window.devicePixelRatio || 1;
function resize() {
  const w = Math.floor(window.innerWidth * DPR);
  const h = Math.floor(window.innerHeight * DPR);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w; canvas.height = h;
    gl.viewport(0,0,w,h);
  }
}
window.addEventListener('resize', resize);
resize();

// ---------- SHADERS ----------
const vs = `#version 300 es
precision highp float;
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const fs = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 frag;

uniform sampler2D u_color;
uniform sampler2D u_depth;
uniform float u_time;
uniform vec2 u_res;

// Scan parameters
uniform float u_scanPos;     // 0..1 normalized x pos of the scan
uniform float u_scanWidth;   // width in normalized coords
uniform float u_scanGlow;    // glow strength
uniform float u_pulseAmp;    // pulsing amplitude
uniform float u_pulseFreq;   // pulses per second
uniform float u_depthScale;  // how much depth displaces
uniform float u_grainAmount; // grain intensity
uniform float u_jitterAmp;   // jitter amplitude for scan line

// Random function for grain
float rand(vec2 co){
  return fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453);
}

void main(){
  vec2 uv = v_uv;

  // Sample depth (assume single channel depth in red channel)
  float d = texture(u_depth, uv).r; // 0..1

  // Depth-based parallax: offset uv by depth map to create pseudo 3D
  // We nudge upward/downward and sideways slightly based on depth value to make features pop.
  vec2 depthOffset = (d - 0.5) * u_depthScale * vec2(0.03, 0.02);
  vec2 displacedUV = uv + depthOffset;

  // Fetch colors
  vec4 base = texture(u_color, displacedUV);

  // --- SCAN MASK ---
  // add a tiny jitter to the scan position to avoid perfectly straight mechanical motion
  float jitter = (rand(vec2(u_time, floor(uv.y * 1000.0))) - 0.5) * u_jitterAmp;
  float scanX = u_scanPos + jitter;

  float dist = abs(uv.x - scanX);
  // Smooth-edged mask for the scanning band
  float band = 1.0 - smoothstep(0.0, u_scanWidth*1.25, dist);

  // A thinner hard edge for a bright core
  float core = 1.0 - smoothstep(0.0, u_scanWidth*0.33, dist);

  // Pulse that syncs with global time (higher when the scan passes)
  float pulse = 1.0 + u_pulseAmp * sin(u_time * u_pulseFreq * 6.28318530718);

  // Glow falloff
  float glow = pow(max(0.0, 1.0 - dist / (u_scanWidth * 2.5)), 2.0) * u_scanGlow;

  // Highlight color from the scan (you can tint here)
  vec3 scanHighlight = vec3(1.0, 0.98, 0.9); // warm highlight

  // Mix in the scan effect: brighten along the band, stronger core, plus glow
  vec3 scanned = base.rgb * (1.0 + band * (pulse * 0.45)) + scanHighlight * core * (pulse * 0.6);
  scanned += glow * scanHighlight * core * 0.8;

  // --- GRAIN / NOISE ---
  // Grain increases slightly when scan passes (energizing the pixels)
  float g = rand(vec2(uv.x * 1200.0 + u_time*12.0, uv.y * 800.0 - u_time*7.0));
  float grain = (g - 0.5) * u_grainAmount * (0.6 + 0.9 * band);

  // Slight vignette to add focus
  vec2 center = (uv - 0.5);
  float vign = smoothstep(0.8, 0.45, length(center));

  vec3 finalColor = scanned + grain;
  finalColor *= mix(0.92, 1.0, vign);

  // Subtle desaturation near edges (makes center pop)
  float lum = dot(finalColor, vec3(0.299,0.587,0.114));
  finalColor = mix(vec3(lum), finalColor, 0.95);

  frag = vec4(finalColor, 1.0);
}`;

function compileShader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(s));
    throw new Error('Shader compile error');
  }
  return s;
}
function createProgram(gl, vsSrc, fsSrc) {
  const v = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const f = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const p = gl.createProgram();
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(p));
    throw new Error('Program link error');
  }
  return p;
}

// Create program & quad
const prog = createProgram(gl, vs, fs);
gl.useProgram(prog);
const a_pos = gl.getAttribLocation(prog, 'a_pos');
const quad = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, quad);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
  -1,-1,  1,-1,  -1,1,
  -1,1,  1,-1,  1,1
]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(a_pos);
gl.vertexAttribPointer(a_pos, 2, gl.FLOAT, false, 0, 0);

// Uniform locations
const uni = {
  u_color: gl.getUniformLocation(prog, 'u_color'),
  u_depth: gl.getUniformLocation(prog, 'u_depth'),
  u_time: gl.getUniformLocation(prog, 'u_time'),
  u_res: gl.getUniformLocation(prog, 'u_res'),
  u_scanPos: gl.getUniformLocation(prog, 'u_scanPos'),
  u_scanWidth: gl.getUniformLocation(prog, 'u_scanWidth'),
  u_scanGlow: gl.getUniformLocation(prog, 'u_scanGlow'),
  u_pulseAmp: gl.getUniformLocation(prog, 'u_pulseAmp'),
  u_pulseFreq: gl.getUniformLocation(prog, 'u_pulseFreq'),
  u_depthScale: gl.getUniformLocation(prog, 'u_depthScale'),
  u_grainAmount: gl.getUniformLocation(prog, 'u_grainAmount'),
  u_jitterAmp: gl.getUniformLocation(prog, 'u_jitterAmp'),
};

// Create textures
function createTexture(unit) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  // Safe defaults
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return t;
}
const colorTex = createTexture(0);
const depthTex = createTexture(1);

// Load color either from a video or an image
let video = null;
let colorImage = null;
let depthImage = null;
let usingVideo = false;

function updateTextureFromImage(texUnit, img) {
  gl.activeTexture(gl.TEXTURE0 + texUnit);
  gl.bindTexture(gl.TEXTURE_2D, texUnit === 0 ? colorTex : depthTex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
}

function updateTextureFromVideoFrame(texUnit, vid) {
  if (vid.readyState >= vid.HAVE_CURRENT_DATA) {
    gl.activeTexture(gl.TEXTURE0 + texUnit);
    gl.bindTexture(gl.TEXTURE_2D, texUnit === 0 ? colorTex : depthTex);
    try {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, vid);
    } catch(e) {
      // Some browsers require power-of-two or special handling; we already clamp-to-edge and use linear.
    }
  }
}

// Load separate depth image if provided
if (DEPTH_SRC) {
  depthImage = new Image();
  depthImage.src = DEPTH_SRC;
  depthImage.onload = () => {
    updateTextureFromImage(1, depthImage);
  };
}

// If COLOR_SRC provided (image), load it
if (COLOR_SRC) {
  colorImage = new Image();
  colorImage.src = COLOR_SRC;
  colorImage.onload = () => {
    updateTextureFromImage(0, colorImage);
  };
} else {
  // fallback to loading video (your uploaded file)
  video = document.createElement('video');
  video.src = VIDEO_SRC;
  video.loop = true;
  video.muted = true;
  video.playsInline = true;
  // autoplay attempt
  video.addEventListener('canplay', () => {
    usingVideo = true;
    video.play().catch(()=>{ /* may require user gesture */});
  });
  // If no separate depth image is given, we'll sample the red channel of the video as depth.
  // start loading
  video.load();
}

// ---------- RENDER LOOP ----------
let start = performance.now();
function render(t) {
  resize();
  const time = (performance.now() - start) / 1000;

  // Update textures each frame
  if (usingVideo && video) {
    // Use video frame as color texture
    updateTextureFromVideoFrame(0, video);
    // If no separate depth, update depth texture with same video (depth in .r)
    if (!DEPTH_SRC) updateTextureFromVideoFrame(1, video);
  } else {
    // If static images were loaded, ensure they bound
    if (colorImage) updateTextureFromImage(0, colorImage);
    if (depthImage) updateTextureFromImage(1, depthImage);
  }

  // Set uniforms
  gl.useProgram(prog);
  gl.uniform1i(uni.u_color, 0);
  gl.uniform1i(uni.u_depth, 1);
  gl.uniform1f(uni.u_time, time);
  gl.uniform2f(uni.u_res, canvas.width, canvas.height);

  // --- SCAN MOTION: calculate normalized scan position (wraps) ---
  const speed = 0.12; // normalized units per second (0.12 means scan crosses in ~8-9s)
  // you can tune speed; smaller = slower
  let scanNorm = (time * speed) % 1.0;

  // Try alternative: ease-in/ease-out for start/stop: uncomment if you want
  // scanNorm = (0.5 - 0.5 * Math.cos(scanNorm * Math.PI * 2.0));

  // Uniform values - tweak these for your desired look
  gl.uniform1f(uni.u_scanPos, scanNorm);
  gl.uniform1f(uni.u_scanWidth, 0.03);    // width of band (0.01..0.08)
  gl.uniform1f(uni.u_scanGlow, 1.2);      // glow multiplier
  gl.uniform1f(uni.u_pulseAmp, 0.35);     // pulse amplitude
  gl.uniform1f(uni.u_pulseFreq, 0.9);     // pulses per second (if >0 pulse oscillates)
  gl.uniform1f(uni.u_depthScale, 1.0);    // increase for deeper 3D push
  gl.uniform1f(uni.u_grainAmount, 0.045); // grain, try 0.02..0.08
  gl.uniform1f(uni.u_jitterAmp, 0.004);   // jitter amplitude (0.0..0.01)

  // Draw
  gl.drawArrays(gl.TRIANGLES, 0, 6);

  requestAnimationFrame(render);
}
requestAnimationFrame(render);

</script>
</body>
</html>
