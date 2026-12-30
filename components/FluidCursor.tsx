"use client";

import { useEffect, useRef } from "react";

/**
 * A soft white smudge that follows the mouse (or a finger on a phone) across
 * the whole site, like a finger dragged through wet paint. Coloured smoke also
 * rises from the bottom of the screen while the last section is in view.
 *
 * How it works, in plain words: the screen is covered by an invisible grid.
 * Every cell remembers two things: which way the "air" is moving there, and
 * how much coloured smoke it holds. Moving the mouse pushes the air and drops
 * in some colour. Many times a second the smoke is carried along by the air,
 * the air is made to swirl like a real liquid, and everything fades a little.
 * The graphics card does this work, so it stays smooth.
 *
 * It goes to sleep a few seconds after the mouse or finger stops, so it does
 * not waste battery. Phones use a smaller grid to keep it light.
 */

const CONFIG = {
  /** Grid size for the moving air. Smaller is faster, larger is more detailed. */
  simResolution: 128,
  /** Grid size for the colour. */
  dyeResolution: 512,
  /** How fast colour fades. Bigger fades sooner. */
  densityDissipation: 1.7,
  /** How fast the air calms down. */
  velocityDissipation: 1.1,
  pressure: 0.8,
  pressureIterations: 16,
  /** How strongly it curls. Low keeps it a smooth smear, high makes wispy smoke. */
  curl: 3,
  splatRadius: 0.34,
  splatForce: 3600,
  /** The smoke is see-through. 1 would hide the page under it. */
  opacity: 0.4,
  idleMs: 5000,
  /** The section that gets rising smoke. */
  ambientSectionId: "closing",
};

type Rgb = [number, number, number];
/** Blue, cyan, magenta and violet for the smoke that rises in the last section. */
const AMBIENT_COLORS: Rgb[] = [
  [0.16, 0.4, 1.0],
  [0.08, 0.86, 1.0],
  [1.0, 0.22, 0.64],
  [0.55, 0.34, 1.0],
];
const WHITE: Rgb = [1, 1, 1];
/** On the dark sections the white trail is turned down a little. */
const DARK_THEMES = new Set(["night", "whats"]);
/** White cannot be seen on the near-white sections, so they get a soft yellow. */
const PALE_THEMES = new Set(["cream", "white", "butter"]);
const PALE_TRAIL: Rgb = [1.0, 0.8, 0.22];

const VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPosition;
uniform vec2 texelSize;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const HEADER = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
`;

const SHADERS = {
  // Drop a soft round blob of colour (or of movement) into the grid.
  splat: `
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
void main() {
  vec2 p = vUv - point;
  p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  fragColor = vec4(texture(uTarget, vUv).xyz + splat, 1.0);
}`,
  // Carry whatever is in the grid along with the moving air, and fade it.
  advection: `
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform float dt;
uniform float dissipation;
void main() {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
  fragColor = texture(uSource, coord) / (1.0 + dissipation * dt);
}`,
  // The next five steps make the air behave like a liquid instead of a smear.
  curl: `
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).y;
  float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x;
  float B = texture(uVelocity, vB).x;
  fragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`,
  vorticity: `
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curl;
uniform float dt;
void main() {
  float L = texture(uCurl, vL).x;
  float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x;
  float B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 velocity = texture(uVelocity, vUv).xy + force * dt;
  fragColor = vec4(clamp(velocity, -1000.0, 1000.0), 0.0, 1.0);
}`,
  divergence: `
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).x;
  float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y;
  float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  fragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`,
  fade: `
uniform sampler2D uTexture;
uniform float value;
void main() {
  fragColor = value * texture(uTexture, vUv);
}`,
  pressure: `
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main() {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  fragColor = vec4((L + R + B + T - divergence) * 0.25, 0.0, 0.0, 1.0);
}`,
  gradientSubtract: `
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main() {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  vec2 velocity = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
  fragColor = vec4(velocity, 0.0, 1.0);
}`,
  // Draw the colour to the screen, see-through where there is little of it.
  display: `
uniform sampler2D uTexture;
uniform float opacity;
void main() {
  vec3 c = max(texture(uTexture, vUv).rgb, 0.0);
  float strongest = max(c.r, max(c.g, c.b));
  c /= max(strongest, 1.0);
  fragColor = vec4(c, min(strongest, 1.0)) * opacity;
}`,
};

type Program = {
  handle: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
};
type Target = {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
};
type DoubleTarget = { read: Target; write: Target; swap: () => void };
type Splat = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: Rgb;
  radius: number;
};

/** Sets up the simulation on a canvas. Returns null if the device cannot run it. */
function createFluid(canvas: HTMLCanvasElement, small: boolean) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
  });
  if (!gl) return null;
  // The grid needs to store fractions and negative numbers.
  if (
    !gl.getExtension("EXT_color_buffer_float") &&
    !gl.getExtension("EXT_color_buffer_half_float")
  ) {
    return null;
  }

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(
        gl.getShaderInfoLog(shader) ?? "Shader failed to compile",
      );
    }
    return shader;
  };

  const vertexShader = compile(gl.VERTEX_SHADER, VERTEX);
  const createProgram = (fragment: string): Program => {
    const handle = gl.createProgram()!;
    gl.attachShader(handle, vertexShader);
    gl.attachShader(handle, compile(gl.FRAGMENT_SHADER, HEADER + fragment));
    gl.linkProgram(handle);
    if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(handle) ?? "Program failed to link");
    }
    const uniforms: Program["uniforms"] = {};
    const count = gl.getProgramParameter(handle, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < count; i++) {
      const name = gl.getActiveUniform(handle, i)!.name;
      uniforms[name] = gl.getUniformLocation(handle, name);
    }
    return { handle, uniforms };
  };

  let programs: Record<keyof typeof SHADERS, Program>;
  try {
    programs = Object.fromEntries(
      Object.entries(SHADERS).map(([name, source]) => [
        name,
        createProgram(source),
      ]),
    ) as Record<keyof typeof SHADERS, Program>;
  } catch {
    return null;
  }

  // One rectangle that covers the whole grid. Every step draws it once.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND);

  const createTarget = (width: number, height: number): Target => {
    const texture = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA16F,
      width,
      height,
      0,
      gl.RGBA,
      gl.HALF_FLOAT,
      null,
    );
    const framebuffer = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0,
    );
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { texture, framebuffer, width, height };
  };
  // A pair of grids: read from one, write to the other, then swap.
  const createDouble = (width: number, height: number): DoubleTarget => {
    const pair = {
      read: createTarget(width, height),
      write: createTarget(width, height),
      swap() {
        [pair.read, pair.write] = [pair.write, pair.read];
      },
    };
    return pair;
  };
  const dispose = (target: Target) => {
    gl.deleteTexture(target.texture);
    gl.deleteFramebuffer(target.framebuffer);
  };

  let velocity: DoubleTarget;
  let dye: DoubleTarget;
  let pressure: DoubleTarget;
  let divergence: Target;
  let curl: Target;
  let built = false;

  const gridSize = (resolution: number) => {
    const aspect = canvas.width / canvas.height;
    const long = Math.round(resolution * Math.max(aspect, 1 / aspect));
    return aspect >= 1
      ? { width: long, height: resolution }
      : { width: resolution, height: long };
  };

  const resize = () => {
    // The smoke is soft, so one canvas pixel per screen point is enough.
    canvas.width = Math.max(1, window.innerWidth);
    canvas.height = Math.max(1, window.innerHeight);
    if (built) {
      [velocity, dye, pressure].forEach((pair) => {
        dispose(pair.read);
        dispose(pair.write);
      });
      dispose(divergence);
      dispose(curl);
    }
    const sim = gridSize(CONFIG.simResolution * (small ? 0.75 : 1));
    const color = gridSize(CONFIG.dyeResolution * (small ? 0.75 : 1));
    velocity = createDouble(sim.width, sim.height);
    pressure = createDouble(sim.width, sim.height);
    divergence = createTarget(sim.width, sim.height);
    curl = createTarget(sim.width, sim.height);
    dye = createDouble(color.width, color.height);
    built = true;
  };
  resize();

  const activate = (program: Program) => {
    gl.useProgram(program.handle);
    return program.uniforms;
  };
  const bind = (target: Target, unit: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, target.texture);
    return unit;
  };
  const draw = (target: Target | null) => {
    if (target) {
      gl.viewport(0, 0, target.width, target.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    } else {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const splat = ({ x, y, dx, dy, color, radius }: Splat) => {
    const aspect = canvas.width / canvas.height;
    const u = activate(programs.splat);
    gl.uniform1f(u.aspectRatio, aspect);
    gl.uniform2f(u.point, x, y);
    gl.uniform1f(
      u.radius,
      (CONFIG.splatRadius / 100) * radius * Math.max(aspect, 1),
    );
    // First push the air...
    gl.uniform1i(u.uTarget, bind(velocity.read, 0));
    gl.uniform3f(u.color, dx, dy, 0);
    draw(velocity.write);
    velocity.swap();
    // ...then drop the colour in the same place.
    gl.uniform1i(u.uTarget, bind(dye.read, 0));
    gl.uniform3f(u.color, color[0], color[1], color[2]);
    draw(dye.write);
    dye.swap();
  };

  const step = (dt: number) => {
    const texelX = 1 / velocity.read.width;
    const texelY = 1 / velocity.read.height;
    let u = activate(programs.curl);
    gl.uniform2f(u.texelSize, texelX, texelY);
    gl.uniform1i(u.uVelocity, bind(velocity.read, 0));
    draw(curl);

    u = activate(programs.vorticity);
    gl.uniform2f(u.texelSize, texelX, texelY);
    gl.uniform1i(u.uVelocity, bind(velocity.read, 0));
    gl.uniform1i(u.uCurl, bind(curl, 1));
    gl.uniform1f(u.curl, CONFIG.curl);
    gl.uniform1f(u.dt, dt);
    draw(velocity.write);
    velocity.swap();

    u = activate(programs.divergence);
    gl.uniform2f(u.texelSize, texelX, texelY);
    gl.uniform1i(u.uVelocity, bind(velocity.read, 0));
    draw(divergence);

    u = activate(programs.fade);
    gl.uniform1i(u.uTexture, bind(pressure.read, 0));
    gl.uniform1f(u.value, CONFIG.pressure);
    draw(pressure.write);
    pressure.swap();

    u = activate(programs.pressure);
    gl.uniform2f(u.texelSize, texelX, texelY);
    gl.uniform1i(u.uDivergence, bind(divergence, 0));
    for (let i = 0; i < CONFIG.pressureIterations; i++) {
      gl.uniform1i(u.uPressure, bind(pressure.read, 1));
      draw(pressure.write);
      pressure.swap();
    }

    u = activate(programs.gradientSubtract);
    gl.uniform2f(u.texelSize, texelX, texelY);
    gl.uniform1i(u.uPressure, bind(pressure.read, 0));
    gl.uniform1i(u.uVelocity, bind(velocity.read, 1));
    draw(velocity.write);
    velocity.swap();

    u = activate(programs.advection);
    gl.uniform2f(u.texelSize, texelX, texelY);
    gl.uniform1f(u.dt, dt);
    gl.uniform1i(u.uVelocity, bind(velocity.read, 0));
    gl.uniform1i(u.uSource, bind(velocity.read, 0));
    gl.uniform1f(u.dissipation, CONFIG.velocityDissipation);
    draw(velocity.write);
    velocity.swap();

    gl.uniform1i(u.uVelocity, bind(velocity.read, 0));
    gl.uniform1i(u.uSource, bind(dye.read, 1));
    gl.uniform1f(u.dissipation, CONFIG.densityDissipation);
    draw(dye.write);
    dye.swap();
  };

  const render = () => {
    const u = activate(programs.display);
    gl.uniform1i(u.uTexture, bind(dye.read, 0));
    gl.uniform1f(u.opacity, CONFIG.opacity);
    draw(null);
  };

  const clear = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };

  return { resize, splat, step, render, clear };
}

export default function FluidCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Not for people who asked their device for less motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const touchDevice = window.matchMedia("(pointer: coarse)").matches;

    const fluid = createFluid(canvas, touchDevice);
    if (!fluid) return;

    const queue: Splat[] = [];
    let running = false;
    let frameId = 0;
    let lastFrame = 0;
    let lastActivity = 0;
    let lastAmbient = 0;
    let previous: { x: number; y: number } | null = null;

    const trailColor = (): Rgb => {
      const theme = document.documentElement.dataset.theme ?? "";
      const pale = PALE_THEMES.has(theme);
      const base = pale ? PALE_TRAIL : WHITE;
      const strength = pale ? 0.16 : DARK_THEMES.has(theme) ? 0.13 : 0.2;
      return [base[0] * strength, base[1] * strength, base[2] * strength];
    };

    const ambientSection = document.getElementById(CONFIG.ambientSectionId);
    const ambientActive = () => {
      if (!ambientSection) return false;
      const rect = ambientSection.getBoundingClientRect();
      return rect.top < window.innerHeight * 0.7 && rect.bottom > 0;
    };

    const frame = (now: number) => {
      const dt = Math.min((now - lastFrame) / 1000, 1 / 30);
      lastFrame = now;

      // Smoke rising from the bottom of the screen in the last section.
      if (ambientActive()) {
        lastActivity = now;
        if (now - lastAmbient > 80) {
          lastAmbient = now;
          const color =
            AMBIENT_COLORS[Math.floor(Math.random() * AMBIENT_COLORS.length)];
          queue.push({
            x: 0.04 + Math.random() * 0.92,
            y: Math.random() * 0.1,
            dx: (Math.random() - 0.5) * 160,
            dy: 170 + Math.random() * 230,
            color: [color[0] * 0.95, color[1] * 0.95, color[2] * 0.95],
            radius: 2.8,
          });
        }
      }

      queue.splice(0).forEach(fluid.splat);
      fluid.step(dt);
      fluid.render();

      if (now - lastActivity > CONFIG.idleMs) {
        // Nothing has happened for a while: wipe the canvas and go to sleep.
        fluid.clear();
        running = false;
        return;
      }
      frameId = requestAnimationFrame(frame);
    };

    const wake = () => {
      lastActivity = performance.now();
      if (running) return;
      running = true;
      lastFrame = performance.now();
      frameId = requestAnimationFrame(frame);
    };

    const moveTo = (clientX: number, clientY: number) => {
      const x = clientX / window.innerWidth;
      const y = 1 - clientY / window.innerHeight;
      if (previous) {
        const aspect = window.innerWidth / window.innerHeight;
        let dx = x - previous.x;
        let dy = y - previous.y;
        // A fast move is filled in with extra drops, so the smear has no gaps.
        const drops = Math.min(
          8,
          Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.012)),
        );
        const color = trailColor();
        const stepX = dx / drops;
        const stepY = dy / drops;
        if (aspect < 1) dx *= aspect;
        if (aspect > 1) dy /= aspect;
        for (let i = 1; i <= drops; i++) {
          queue.push({
            x: previous.x + stepX * i,
            y: previous.y + stepY * i,
            dx: (dx * CONFIG.splatForce) / drops,
            dy: (dy * CONFIG.splatForce) / drops,
            color: [color[0] / drops, color[1] / drops, color[2] / drops],
            radius: 1,
          });
        }
        wake();
      }
      previous = { x, y };
    };
    // Touch has its own listeners below, because the browser stops sending
    // pointer events to the page once a finger starts scrolling it.
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "touch") moveTo(event.clientX, event.clientY);
    };
    const onPointerLeave = () => {
      previous = null;
    };
    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      previous = null;
      if (touch) moveTo(touch.clientX, touch.clientY);
    };
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) moveTo(touch.clientX, touch.clientY);
    };
    let lastWidth = window.innerWidth;
    const onResize = () => {
      // On phones the address bar sliding away also counts as a resize.
      // Starting over each time would wipe the smudge, so only width counts there.
      if (touchDevice && window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      fluid.resize();
    };
    const onScroll = () => {
      if (ambientActive()) wake();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}
