(() => {
  const durations = {in: 750, out: 600};
  const hiddenClip = 'polygon(0 0, 0 0, 0 100%, 0 100%)';
  const clamp = (value, lower, upper) => Math.min(upper, Math.max(lower, value));
  const mix = (a, b, ratio) => a + (b - a) * ratio;
  const smooth = value => value * value * (3 - 2 * value);

  function gridValue(x, y) {
    const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return value - Math.floor(value);
  }

  function field(x, y) {
    const i = Math.floor(x), j = Math.floor(y);
    const horizontal = smooth(x - i), vertical = smooth(y - j);
    const top = mix(gridValue(i, j), gridValue(i + 1, j), horizontal);
    const bottom = mix(gridValue(i, j + 1), gridValue(i + 1, j + 1), horizontal);
    return mix(top, bottom, vertical) * 2 - 1;
  }

  function measure(stage, element) {
    const stageBounds = stage.getBoundingClientRect();
    const elementBounds = element.getBoundingClientRect();
    if (!stageBounds.width || !stageBounds.height || !elementBounds.width || !elementBounds.height) return null;

    const canvasWidth = stage.clientWidth || stageBounds.width;
    const canvasHeight = stage.clientHeight || stageBounds.height;
    const scaleX = canvasWidth / stageBounds.width, scaleY = canvasHeight / stageBounds.height;
    return {
      canvasWidth, canvasHeight,
      x: (elementBounds.left - stageBounds.left) * scaleX,
      y: (elementBounds.top - stageBounds.top) * scaleY,
      width: elementBounds.width * scaleX,
      height: elementBounds.height * scaleY
    };
  }

  function frontPoints(height, width, progress, elapsed) {
    const roughness = clamp(height * .052, 9, 22);
    const padding = roughness * 2.5 + 10;
    const head = mix(-padding, width + padding, mix(progress, smooth(progress), .32));
    const divisions = clamp(Math.ceil(height / 4), 24, 96);
    const points = [];
    const drift = elapsed / 1000;
    for (let i = 0; i <= divisions; i++) {
      const y = i / divisions * height;
      const folds = Math.sin(y * .063 - drift * 9.5) * .59 + field(y * .025, drift * 4) * .66;
      const grain = field(y * .152, drift * 9) * .2 + Math.sin(y * .38 - drift * 22) * .10;
      points.push({x: head + roughness * (folds + grain), y});
    }
    return points;
  }

  function setClip(element, points, width, height, revealing) {
    const edge = points.map(({x, y}) => {
      const localX = clamp(x, 0, width);
      return localX.toFixed(2) + 'px ' + y.toFixed(2) + 'px';
    });
    const wall = revealing ? '0' : '100%';
    element.style.clipPath = 'polygon(' + wall + ' 0, ' + edge.join(', ') + ', ' + wall + ' ' + height + 'px)';
  }

  function strokeEdge(ctx, points, x, y, glow) {
    ctx.beginPath();
    ctx.moveTo(points[0].x + x, points[0].y + y);
    for (const point of points.slice(1)) ctx.lineTo(point.x + x, point.y + y);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.globalAlpha = glow;
    const strokes = [
      [8, 'rgba(222, 62, 9, .23)'],
      [3.6, 'rgba(251, 111, 25, .72)'],
      [1.15, 'rgba(255, 204, 128, .95)']
    ];
    for (const [width, color] of strokes) {
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function paintFlames(ctx, points, x, y, elapsed, glow) {
    for (let index = 2; index < points.length - 2; index += 3) {
      const seed = gridValue(index, 43);
      if (seed < .26) continue;
      const point = points[index];
      const movement = elapsed * (.0027 + seed * .0032) + seed * 8.7;
      const life = Math.sin(Math.PI * (movement - Math.floor(movement)));
      const lift = 6 + seed * life * 21;
      const reach = 4 + seed * life * 25;
      const rootX = x + point.x, rootY = y + point.y;
      const tipX = rootX - reach, tipY = rootY - lift;
      const color = ctx.createLinearGradient(rootX, rootY, tipX, tipY);
      color.addColorStop(0, 'rgba(255, 169, 74, .77)');
      color.addColorStop(.43, 'rgba(246, 81, 11, .48)');
      color.addColorStop(1, 'rgba(203, 45, 4, 0)');
      ctx.globalAlpha = glow * life * .83;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(rootX + 1, rootY + 2.5);
      ctx.quadraticCurveTo(rootX - reach * .71, rootY + 3.2, tipX, tipY);
      ctx.quadraticCurveTo(rootX - reach * .36, rootY - lift * .30, rootX, rootY - 2.5);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function spawnEmber(embers, points, dimensions) {
    const point = points[Math.floor(Math.random() * points.length)];
    if (point.x < -3 || point.x > dimensions.width + 3) return;
    embers.push({
      x: dimensions.x + point.x,
      y: dimensions.y + point.y,
      dx: -18 - Math.random() * 78,
      dy: -32 - Math.random() * 103,
      radius: .55 + Math.random() * 1.20,
      heat: 0,
      expires: .18 + Math.random() * .39,
      bright: Math.random() > .62
    });
  }

  function paintEmbers(ctx, embers, frameSeconds, glow) {
    for (let index = embers.length - 1; index >= 0; index--) {
      const ember = embers[index];
      ember.heat += frameSeconds;
      if (ember.heat > ember.expires) {
        embers.splice(index, 1);
        continue;
      }
      ember.x += ember.dx * frameSeconds;
      ember.y += ember.dy * frameSeconds;
      ember.dy += frameSeconds * 31;
      const strength = 1 - ember.heat / ember.expires;
      ctx.globalAlpha = glow * strength;
      ctx.strokeStyle = ember.bright ? '#ffc36c' : '#ea702b';
      ctx.lineWidth = ember.radius;
      ctx.beginPath();
      ctx.moveTo(ember.x, ember.y);
      ctx.lineTo(ember.x - ember.dx * .018, ember.y - ember.dy * .018);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  window.createDeokbaeFire = stage => {
    const owner = stage.ownerDocument;
    const view = owner.defaultView;
    const motion = view.matchMedia('(prefers-reduced-motion: reduce)');
    const hasClip = view.CSS?.supports('clip-path', hiddenClip) ?? false;
    const beforeFallback = new WeakMap();
    let current;

    function unclip(element) {
      element.style.removeProperty('clip-path');
      if (beforeFallback.has(element)) {
        element.style.visibility = beforeFallback.get(element);
        beforeFallback.delete(element);
      }
    }

    function conceal(element) {
      if (hasClip) {
        element.style.clipPath = hiddenClip;
      } else {
        if (!beforeFallback.has(element)) beforeFallback.set(element, element.style.visibility);
        element.style.visibility = 'hidden';
      }
    }

    function clear(element) {
      if (current?.element === element) current.finish();
      unclip(element);
    }

    function play(element, direction) {
      current?.finish();
      const reveal = direction === 'in';
      if (reveal) conceal(element);
      else unclip(element);

      function applyEndpoint() {
        if (reveal) unclip(element);
        else conceal(element);
      }

      if (!hasClip || motion.matches || owner.hidden) {
        applyEndpoint();
        return Promise.resolve();
      }

      const dimensions = measure(stage, element);
      const canvas = owner.createElement('canvas');
      const ctx = dimensions ? canvas.getContext('2d') : null;
      if (!ctx) {
        applyEndpoint();
        return Promise.resolve();
      }

      const {canvasWidth, canvasHeight, x, y, width, height} = dimensions;
      const pixelRatio = Math.min(2, view.devicePixelRatio || 1, Math.sqrt(1400000 / (canvasWidth * canvasHeight)));
      canvas.width = Math.max(1, Math.round(canvasWidth * pixelRatio));
      canvas.height = Math.max(1, Math.round(canvasHeight * pixelRatio));
      canvas.className = 'home-burn-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      stage.append(canvas);
      ctx.setTransform(canvas.width / canvasWidth, 0, 0, canvas.height / canvasHeight, 0, 0);

      const embers = [];
      const duration = durations[direction];
      const start = view.performance.now();
      let frame, previous = start, emberBudget = 0;

      return new Promise(resolve => {
        function finish() {
          view.cancelAnimationFrame(frame);
          owner.removeEventListener('visibilitychange', interrupt);
          motion.removeEventListener?.('change', interrupt);
          canvas.remove();
          applyEndpoint();
          current = undefined;
          resolve();
        }

        function interrupt() {
          if (owner.hidden || motion.matches) finish();
        }

        function animate(now) {
          const elapsed = now - start;
          if (elapsed >= duration) {
            finish();
            return;
          }

          const progress = clamp(elapsed / duration, 0, 1);
          const delta = clamp((now - previous) / 1000, 0, .033);
          const glow = Math.min(1, progress * 14, (1 - progress) * 14);
          previous = now;
          const points = frontPoints(height, width, progress, elapsed);
          setClip(element, points, width, height, reveal);
          ctx.clearRect(0, 0, canvasWidth, canvasHeight);
          strokeEdge(ctx, points, x, y, glow);
          paintFlames(ctx, points, x, y, elapsed, glow);
          emberBudget += delta * 118 * glow;
          while (emberBudget >= 1) {
            spawnEmber(embers, points, dimensions);
            emberBudget -= 1;
          }
          paintEmbers(ctx, embers, delta, glow);
          frame = view.requestAnimationFrame(animate);
        }

        current = {element, finish};
        owner.addEventListener('visibilitychange', interrupt);
        motion.addEventListener?.('change', interrupt);
        animate(start);
      });
    }

    return {play, clear};
  };
})();
