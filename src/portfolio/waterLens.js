// Imperative graphics engine owned by the React Hero lifecycle.
export function mountWaterLens({ titleArea, title, canvas, toggle }) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const motion = { follow: 12, settle: 3, rippleDecay: 3.1 };
  const surface = titleArea.closest(".atelier-opening");
  const maxFragments = 5;
  let disposed = false;
  let disposeRenderer = () => {};
  async function initializeLens() {
    await document.fonts.ready;
    if (disposed) return;
    const events = new AbortController();
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const vertexSource = `
      attribute vec2 position;
      varying vec2 uv;
      void main() {
        uv = position * 0.5 + 0.5;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;
    const fragmentSource = `
      precision mediump float;
      varying vec2 uv;
      uniform sampler2D titleTexture;
      uniform vec2 resolution;
      uniform vec4 drops[6];
      uniform int dropCount;
      uniform vec2 flow;
      uniform vec4 lensBounds;
      uniform float time;
      uniform float ripple;

      void main() {
        vec2 pixel = uv * resolution;
        if (pixel.x < lensBounds.x || pixel.y < lensBounds.y ||
            pixel.x > lensBounds.z || pixel.y > lensBounds.w) {
          gl_FragColor = vec4(0.0);
          return;
        }
        float density = 0.0;
        vec2 gradient = vec2(0.0);
        float localRadius = 0.0;
        float weightSum = 0.0;
        vec2 direction = normalize(flow + vec2(0.001, 0.0));
        vec2 tangent = vec2(-direction.y, direction.x);
        float stretch = 1.0 + min(length(flow) * 0.00015, 0.24);
        for (int i = 0; i < 6; i++) {
          if (i >= dropCount) break;
          vec2 offset = pixel - drops[i].xy;
          float radius = drops[i].z;
          vec2 local = vec2(dot(offset, direction) / stretch, dot(offset, tangent) * stretch) / radius;
          float angle = atan(local.y, local.x);
          float wobble = 1.0 + sin(angle * 3.0 + time * 1.1 + float(i)) * 0.035;
          wobble += sin(angle * 5.0 - time * 3.0) * ripple * 0.025;
          local /= wobble;
          float influence = exp(-2.0 * dot(local, local));
          density += influence;
          vec2 derivative = direction * local.x / stretch + tangent * local.y * stretch;
          gradient += derivative * influence / radius;
          localRadius += radius * influence;
          weightSum += influence;
        }
        float threshold = 0.135335;
        float mask = smoothstep(threshold - 0.008, threshold + 0.008, density);
        if (mask < 0.001) {
          float shadow = smoothstep(0.005, threshold, density) * 0.12;
          gl_FragColor = vec4(vec3(0.12, 0.1, 0.08) * shadow, shadow);
          return;
        }
        float height = sqrt(clamp(log(max(density, threshold) / threshold) * 0.5, 0.0, 1.0));
        float radial = sqrt(max(0.0, 1.0 - height * height));
        vec2 normalXY = normalize(gradient + vec2(0.000001)) * radial;
        float radius = localRadius / max(weightSum, 0.0001);
        vec2 shift = normalXY * height * radius / resolution * 0.72;
        shift += normalXY * sin(radial * 24.0 - time * 6.0) * ripple * 0.003;
        vec2 samplePoint = uv - shift;
        vec2 dispersion = normalXY * radius / resolution * (0.012 + pow(radial, 5.0) * 0.032);
        vec3 glass;
        glass.r = texture2D(titleTexture, clamp(samplePoint + dispersion, 0.0, 1.0)).r;
        glass.g = texture2D(titleTexture, clamp(samplePoint, 0.0, 1.0)).g;
        glass.b = texture2D(titleTexture, clamp(samplePoint - dispersion, 0.0, 1.0)).b;
        float rim = pow(radial, 7.0);
        float angle = atan(normalXY.y, normalXY.x);
        vec3 pearl = 0.5 + 0.5 * cos(angle * 2.5 + height * 9.0 + vec3(0.0, 2.1, 4.2));
        glass = mix(glass, pearl * 0.42 + 0.54, rim * 0.35);
        glass *= 1.0 - rim * 0.18;
        vec3 normal = normalize(vec3(normalXY, height));
        float shine = pow(max(dot(normal, normalize(vec3(-0.4, 0.62, 0.8))), 0.0), 42.0);
        float crescent = pow(max(dot(normalize(normalXY + vec2(0.001)), normalize(vec2(-0.7, 0.7))), 0.0), 12.0);
        glass += vec3(1.0) * shine * 0.75;
        glass += vec3(0.7, 0.8, 0.9) * crescent * rim * 0.3;
        gl_FragColor = vec4(glass * mask, mask);
      }
    `;

    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        throw new Error("Water lens shader could not compile");
      }
      return shader;
    }

    const program = gl.createProgram();
    const vertexShader = compile(gl.VERTEX_SHADER, vertexSource);
    const fragmentShader = compile(gl.FRAGMENT_SHADER, fragmentSource);
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const uniforms = Object.fromEntries(
      [
        "resolution",
        "drops[0]",
        "dropCount",
        "flow",
        "lensBounds",
        "time",
        "ripple",
      ].map((name) => [name, gl.getUniformLocation(program, name)]),
    );
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    let width = 0;
    let height = 0;
    let frame = 0;
    let elapsed = 0;
    let previousDraw = performance.now();
    let visible = true;
    let enabled = true;
    let contextLost = false;
    let pointerInside = false;
    let ripple = 0;
    let fragments = [];
    let mainScale = 1;
    let lastPointer = null;
    let lastSplit = -1000;
    let press = null;
    let flow = { x: 0, y: 0 };
    const packedDrops = new Float32Array(24);
    const point = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const sourceCanvas = document.createElement("canvas");
    const sourceContext = sourceCanvas.getContext("2d");
    if (!sourceContext) return;

    function shouldRun() {
      return (
        enabled &&
        visible &&
        !document.hidden &&
        !reducedMotion.matches &&
        !contextLost
      );
    }

    function baseRadius() {
      return Math.min(height * 0.18, width * 0.17, 155);
    }

    function paintTexture() {
      const pixelRatio = canvas.width / width;
      const bounds = surface.getBoundingClientRect();
      sourceContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      sourceContext.fillStyle = "#f2f0ea";
      sourceContext.fillRect(0, 0, width, height);
      const button = surface.querySelector(".explore-pill");
      const buttonBounds = button.getBoundingClientRect();
      sourceContext.fillStyle = "#34312c";
      sourceContext.beginPath();
      sourceContext.roundRect(
        buttonBounds.left - bounds.left,
        buttonBounds.top - bounds.top,
        buttonBounds.width,
        buttonBounds.height,
        35,
      );
      sourceContext.fill();
      const walker = document.createTreeWalker(surface, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.textContent.trim()) continue;
        const parent = node.parentElement;
        if (!parent || parent.closest("canvas") || parent.hidden) continue;
        const style = getComputedStyle(parent);
        if (style.display === "none" || style.visibility === "hidden") continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const rect = range.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        sourceContext.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        sourceContext.letterSpacing = style.letterSpacing;
        sourceContext.textAlign = "left";
        sourceContext.fillStyle = style.color;
        const metrics = sourceContext.measureText(node.textContent.trim());
        const baseline =
          rect.top -
          bounds.top +
          (rect.height +
            metrics.actualBoundingBoxAscent -
            metrics.actualBoundingBoxDescent) /
            2;
        sourceContext.fillText(
          node.textContent.trim(),
          rect.left - bounds.left,
          baseline,
        );
      }
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        sourceCanvas,
      );
    }

    function resize() {
      const bounds = surface.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = sourceCanvas.width = Math.round(width * pixelRatio);
      canvas.height = sourceCanvas.height = Math.round(height * pixelRatio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      paintTexture();
      const titleBounds = titleArea.getBoundingClientRect();
      point.x = target.x = width * 0.57;
      point.y = target.y =
        titleBounds.top - bounds.top + titleBounds.height / 2;
      fragments = [];
      mainScale = 1;
      lastPointer = null;
    }

    function splitDrops(velocityX, velocityY, burst = false) {
      if (!shouldRun()) return;
      const now = performance.now();
      if (now - lastSplit < 350 || fragments.length) return;
      lastSplit = now;
      ripple = 1;
      const count = burst ? maxFragments : 3;
      const radius = baseRadius();
      const area = burst ? 0.13 : 0.14;
      const direction = Math.atan2(velocityY, velocityX);
      for (let index = 0; index < count; index++) {
        const angle = burst
          ? (index * Math.PI * 2) / count
          : direction + (index - 1) * 1.25;
        const speed = radius * (burst ? 4 : 3.4);
        fragments.push({
          x: point.x + Math.cos(angle) * radius * 0.4,
          y: point.y + Math.sin(angle) * radius * 0.4,
          vx: Math.cos(angle) * speed + velocityX * 0.08,
          vy: Math.sin(angle) * speed + velocityY * 0.08,
          area,
          age: 0,
          merging: false,
        });
      }
    }

    function updateFragments(delta) {
      const radius = baseRadius();
      for (const fragment of fragments) {
        fragment.age += delta;
        const attraction = fragment.age > 0.55 ? 11 : 0.4;
        fragment.vx += (point.x - fragment.x) * attraction * delta;
        fragment.vy += (point.y - fragment.y) * attraction * delta;
        const damping = Math.exp(-(fragment.age > 0.55 ? 3.2 : 1.5) * delta);
        fragment.vx *= damping;
        fragment.vy *= damping;
        fragment.x += fragment.vx * delta;
        fragment.y += fragment.vy * delta;
        const edge = radius * Math.sqrt(fragment.area);
        if (fragment.x < edge || fragment.x > width - edge)
          fragment.vx *= -0.45;
        if (fragment.y < edge || fragment.y > height - edge)
          fragment.vy *= -0.45;
        fragment.x = Math.max(edge, Math.min(width - edge, fragment.x));
        fragment.y = Math.max(edge, Math.min(height - edge, fragment.y));
        const distanceToMain = Math.hypot(
          fragment.x - point.x,
          fragment.y - point.y,
        );
        if (fragment.age > 0.65 && distanceToMain < radius * 0.72)
          fragment.merging = true;
        // Transfer area continuously once the two liquid surfaces overlap.
        if (fragment.merging) fragment.area *= Math.exp(-10 * delta);
      }
      fragments = fragments.filter((fragment) => fragment.area > 0.0005);
      const remainingArea =
        1 - fragments.reduce((sum, fragment) => sum + fragment.area, 0);
      mainScale +=
        (Math.sqrt(remainingArea) - mainScale) * (1 - Math.exp(-12 * delta));
      packedDrops.fill(0);
      packedDrops.set([point.x, height - point.y, radius * mainScale, 0]);
      // Include the soft shadow and the velocity stretch, not only the glass.
      // A tight shader bound leaves a visible rectangular cut around the drop.
      const paintExtent = 2.2;
      let minimumX = point.x - radius * paintExtent;
      let maximumX = point.x + radius * paintExtent;
      let minimumY = height - point.y - radius * paintExtent;
      let maximumY = height - point.y + radius * paintExtent;
      fragments.forEach((fragment, index) => {
        const fragmentRadius = radius * Math.sqrt(fragment.area);
        packedDrops.set(
          [fragment.x, height - fragment.y, fragmentRadius, 0],
          (index + 1) * 4,
        );
        minimumX = Math.min(minimumX, fragment.x - fragmentRadius * paintExtent);
        maximumX = Math.max(maximumX, fragment.x + fragmentRadius * paintExtent);
        minimumY = Math.min(
          minimumY,
          height - fragment.y - fragmentRadius * paintExtent,
        );
        maximumY = Math.max(
          maximumY,
          height - fragment.y + fragmentRadius * paintExtent,
        );
      });
      gl.uniform4fv(uniforms["drops[0]"], packedDrops);
      gl.uniform1i(uniforms.dropCount, fragments.length + 1);
      gl.uniform4f(uniforms.lensBounds, minimumX, minimumY, maximumX, maximumY);
    }

    function draw(now) {
      frame = 0;
      if (!shouldRun()) return;
      const delta = Math.min((now - previousDraw) / 1000, 0.05);
      previousDraw = now;
      elapsed += delta;
      const speed = pointerInside ? motion.follow : motion.settle;
      const follow = 1 - Math.exp(-speed * delta);
      const previousX = point.x;
      const previousY = point.y;
      point.x += (target.x - point.x) * follow;
      point.y += (target.y - point.y) * follow;
      const velocityBlend = 1 - Math.exp(-9 * delta);
      flow.x +=
        ((point.x - previousX) / Math.max(delta, 0.001) - flow.x) *
        velocityBlend;
      flow.y +=
        ((point.y - previousY) / Math.max(delta, 0.001) - flow.y) *
        velocityBlend;
      updateFragments(delta);
      ripple *= Math.exp(-motion.rippleDecay * delta);
      gl.uniform2f(uniforms.resolution, width, height);
      gl.uniform2f(uniforms.flow, flow.x, -flow.y);
      gl.uniform1f(uniforms.time, elapsed);
      gl.uniform1f(uniforms.ripple, ripple);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      surface.classList.add("liquid-ready");
      frame = requestAnimationFrame(draw);
    }

    function updatePlayback() {
      cancelAnimationFrame(frame);
      frame = 0;
      surface.classList.toggle("liquid-ready", shouldRun());
      toggle.hidden = reducedMotion.matches || contextLost;
      toggle.setAttribute("aria-pressed", String(enabled));
      toggle.textContent = enabled ? "Tắt giọt nước" : "Bật giọt nước";
      lastPointer = null;
      if (shouldRun()) {
        previousDraw = performance.now();
        frame = requestAnimationFrame(draw);
      }
    }

    function movePointer(event) {
      const bounds = surface.getBoundingClientRect();
      const x = Math.max(0, Math.min(width, event.clientX - bounds.left));
      const y = Math.max(0, Math.min(height, event.clientY - bounds.top));
      const now = performance.now();
      if (lastPointer && shouldRun()) {
        const delta = Math.max(
          0.008,
          Math.min((now - lastPointer.time) / 1000, 0.1),
        );
        const vx = (x - lastPointer.x) / delta;
        const vy = (y - lastPointer.y) / delta;
        const dx = x - lastPointer.x;
        const dy = y - lastPointer.y;
        const projection = Math.max(
          0,
          Math.min(
            1,
            ((point.x - lastPointer.x) * dx + (point.y - lastPointer.y) * dy) /
              Math.max(dx * dx + dy * dy, 1),
          ),
        );
        const distance = Math.hypot(
          lastPointer.x + dx * projection - point.x,
          lastPointer.y + dy * projection - point.y,
        );
        if (
          Math.hypot(vx, vy) > baseRadius() * 7 &&
          distance < baseRadius() * 1.3
        )
          splitDrops(vx, vy);
      }
      lastPointer = { x, y, time: now };
      target.x = x;
      target.y = y;
      pointerInside = true;
    }

    surface.addEventListener("pointermove", movePointer, {
      passive: true,
      signal: events.signal,
    });
    surface.addEventListener(
      "pointerdown",
      (event) => {
        lastPointer = null;
        movePointer(event);
        press = { x: event.clientX, y: event.clientY };
        ripple = 1;
      },
      { passive: true, signal: events.signal },
    );
    surface.addEventListener(
      "pointerup",
      (event) => {
        if (
          press &&
          Math.hypot(event.clientX - press.x, event.clientY - press.y) < 15 &&
          !event.target.closest("a,button")
        )
          splitDrops(0, 0, true);
        press = null;
      },
      { passive: true, signal: events.signal },
    );
    surface.addEventListener(
      "pointercancel",
      () => {
        press = null;
        lastPointer = null;
      },
      { signal: events.signal },
    );
    surface.addEventListener(
      "pointerleave",
      () => {
        pointerInside = false;
        lastPointer = null;
        const bounds = surface.getBoundingClientRect();
        const titleBounds = titleArea.getBoundingClientRect();
        target.x = width * 0.57;
        target.y = titleBounds.top - bounds.top + titleBounds.height / 2;
      },
      { signal: events.signal },
    );
    toggle.addEventListener(
      "click",
      () => {
        enabled = !enabled;
        updatePlayback();
      },
      { signal: events.signal },
    );
    reducedMotion.addEventListener("change", updatePlayback, {
      signal: events.signal,
    });
    document.addEventListener("visibilitychange", updatePlayback, {
      signal: events.signal,
    });
    canvas.addEventListener(
      "webglcontextlost",
      (event) => {
        event.preventDefault();
        contextLost = true;
        updatePlayback();
      },
      { signal: events.signal },
    );
    // The HTML title remains readable if the GPU context becomes unavailable.
    canvas.addEventListener(
      "webglcontextrestored",
      () => {
        surface.classList.remove("liquid-ready");
      },
      { signal: events.signal },
    );
    const visibility = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      updatePlayback();
    });
    visibility.observe(surface);
    const resizeObserver = new ResizeObserver(() => {
      if (!contextLost) resize();
      updatePlayback();
    });
    resizeObserver.observe(surface);
    resize();
    updatePlayback();
    return () => {
      cancelAnimationFrame(frame);
      events.abort();
      visibility.disconnect();
      resizeObserver.disconnect();
      surface.classList.remove("liquid-ready");
      toggle.hidden = true;
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }

  initializeLens()
    .then((cleanup) => {
      if (disposed) cleanup?.();
      else disposeRenderer = cleanup || (() => {});
    })
    .catch(() => {
      if (disposed) return;
      surface.classList.remove("liquid-ready");
      toggle.hidden = true;
    });
  return () => {
    disposed = true;
    disposeRenderer();
  };
}
