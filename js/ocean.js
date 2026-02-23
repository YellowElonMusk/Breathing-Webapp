/**
 * Ocean Wave Renderer
 * Canvas-based ocean with layered sine waves that respond to breathing state.
 * Each wave layer uses multiple harmonics for natural-looking motion.
 */
export class OceanRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.running = false;
    this.time = 0;
    this.breathProgress = 0;     // 0 = exhaled, 1 = inhaled
    this.targetBreathProgress = 0;
    this.breathSmoothing = 0.04; // how fast the ocean follows the breath

    // Moon position (relative to canvas)
    this.moonX = 0.72;
    this.moonY = 0.15;
    this.moonRadius = 30;

    // Wave layer definitions (back to front)
    this.waveLayers = [
      {
        baseY: 0.42, amplitude: 8, wavelength: 900, speed: 0.15,
        color1: 'rgba(8, 24, 52, 0.95)', color2: 'rgba(6, 18, 40, 1)',
        breathAmplitude: 0.3, breathYShift: -4,
      },
      {
        baseY: 0.47, amplitude: 12, wavelength: 700, speed: 0.22,
        color1: 'rgba(12, 36, 68, 0.9)', color2: 'rgba(8, 28, 55, 1)',
        breathAmplitude: 0.4, breathYShift: -6,
      },
      {
        baseY: 0.53, amplitude: 16, wavelength: 550, speed: 0.3,
        color1: 'rgba(16, 50, 85, 0.85)', color2: 'rgba(10, 38, 65, 1)',
        breathAmplitude: 0.5, breathYShift: -8,
      },
      {
        baseY: 0.60, amplitude: 14, wavelength: 450, speed: 0.38,
        color1: 'rgba(22, 65, 105, 0.85)', color2: 'rgba(14, 48, 82, 1)',
        breathAmplitude: 0.5, breathYShift: -6,
      },
      {
        baseY: 0.70, amplitude: 10, wavelength: 350, speed: 0.45,
        color1: 'rgba(28, 82, 128, 0.9)', color2: 'rgba(18, 58, 95, 1)',
        breathAmplitude: 0.4, breathYShift: -4,
      },
      {
        baseY: 0.82, amplitude: 7, wavelength: 280, speed: 0.55,
        color1: 'rgba(20, 60, 100, 0.95)', color2: 'rgba(12, 42, 72, 1)',
        breathAmplitude: 0.3, breathYShift: -2,
      },
    ];

    this._handleResize = this._handleResize.bind(this);
    window.addEventListener('resize', this._handleResize);
    this._handleResize();
  }

  _handleResize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.canvas.style.width = window.innerWidth + 'px';
    this.canvas.style.height = window.innerHeight + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
  }

  setBreathProgress(progress) {
    this.targetBreathProgress = Math.max(0, Math.min(1, progress));
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._lastTime = performance.now();
    this._animate();
  }

  stop() {
    this.running = false;
  }

  _animate() {
    if (!this.running) return;
    const now = performance.now();
    const dt = (now - this._lastTime) / 1000;
    this._lastTime = now;
    this.time += dt;

    // Smooth breath tracking
    this.breathProgress += (this.targetBreathProgress - this.breathProgress) * this.breathSmoothing;

    this._draw();
    requestAnimationFrame(() => this._animate());
  }

  _draw() {
    const { ctx, width, height } = this;
    ctx.clearRect(0, 0, width, height);

    this._drawSky(ctx, width, height);
    this._drawMoon(ctx, width, height);
    this._drawMoonReflection(ctx, width, height);

    for (const layer of this.waveLayers) {
      this._drawWaveLayer(ctx, width, height, layer);
    }
  }

  _drawSky(ctx, w, h) {
    const horizon = h * 0.45;
    const gradient = ctx.createLinearGradient(0, 0, 0, horizon);
    gradient.addColorStop(0, '#030810');
    gradient.addColorStop(0.3, '#06101f');
    gradient.addColorStop(0.6, '#0a1a33');
    gradient.addColorStop(0.85, '#0e2442');
    gradient.addColorStop(1, '#122d4f');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, horizon + 20);

    // Below horizon - deep ocean base
    const oceanGradient = ctx.createLinearGradient(0, horizon, 0, h);
    oceanGradient.addColorStop(0, '#0c2240');
    oceanGradient.addColorStop(1, '#050e1c');
    ctx.fillStyle = oceanGradient;
    ctx.fillRect(0, horizon, w, h - horizon);
  }

  _drawMoon(ctx, w, h) {
    const x = w * this.moonX;
    const y = h * this.moonY;
    const r = this.moonRadius;

    // Outer glow layers
    const glowLayers = [
      { radius: r * 8, alpha: 0.015 },
      { radius: r * 5, alpha: 0.03 },
      { radius: r * 3, alpha: 0.06 },
      { radius: r * 1.8, alpha: 0.12 },
    ];
    for (const glow of glowLayers) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, glow.radius);
      g.addColorStop(0, `rgba(220, 215, 195, ${glow.alpha})`);
      g.addColorStop(1, 'rgba(220, 215, 195, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, glow.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Moon disc
    const moonGradient = ctx.createRadialGradient(x - r * 0.2, y - r * 0.2, 0, x, y, r);
    moonGradient.addColorStop(0, 'rgba(245, 240, 225, 0.95)');
    moonGradient.addColorStop(0.7, 'rgba(230, 220, 200, 0.85)');
    moonGradient.addColorStop(1, 'rgba(200, 190, 170, 0.6)');
    ctx.fillStyle = moonGradient;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawMoonReflection(ctx, w, h) {
    const moonX = w * this.moonX;
    const startY = h * 0.44;
    const endY = h;
    const reflectionWidth = 80 + this.breathProgress * 20;

    for (let y = startY; y < endY; y += 3) {
      const progress = (y - startY) / (endY - startY);
      const alpha = 0.08 * (1 - progress * 0.7);
      const wobble = Math.sin(y * 0.05 + this.time * 1.5) * (8 + progress * 25);
      const segmentWidth = reflectionWidth * (0.3 + progress * 0.7) * (0.8 + Math.sin(y * 0.02 + this.time) * 0.2);

      ctx.fillStyle = `rgba(220, 215, 190, ${alpha})`;
      ctx.fillRect(moonX + wobble - segmentWidth / 2, y, segmentWidth, 2);
    }
  }

  _drawWaveLayer(ctx, w, h, layer) {
    const breathMult = 1 + layer.breathAmplitude * this.breathProgress;
    const breathY = layer.breathYShift * this.breathProgress;
    const baseY = h * layer.baseY + breathY;
    const amp = layer.amplitude * breathMult;

    ctx.beginPath();
    ctx.moveTo(0, h);

    for (let x = 0; x <= w; x += 2) {
      let y = baseY;

      // Primary wave
      y += amp * Math.sin((x * 2 * Math.PI / layer.wavelength) + this.time * layer.speed * 2);
      // Secondary harmonic
      y += amp * 0.35 * Math.sin((x * 2 * Math.PI / (layer.wavelength * 0.48)) + this.time * layer.speed * 2.8 + 1.3);
      // Tertiary - slow undulation
      y += amp * 0.15 * Math.sin((x * 2 * Math.PI / (layer.wavelength * 2.2)) + this.time * layer.speed * 0.7 + 2.9);
      // Subtle noise-like detail
      y += amp * 0.08 * Math.sin((x * 2 * Math.PI / (layer.wavelength * 0.22)) + this.time * layer.speed * 3.5);

      ctx.lineTo(x, y);
    }

    ctx.lineTo(w, h);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, baseY - amp * 2, 0, h);
    gradient.addColorStop(0, layer.color1);
    gradient.addColorStop(1, layer.color2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Subtle foam highlights on wave crests
    this._drawFoam(ctx, w, h, layer, baseY, amp);
  }

  _drawFoam(ctx, w, h, layer, baseY, amp) {
    ctx.save();
    ctx.globalAlpha = 0.04 + this.breathProgress * 0.02;
    ctx.strokeStyle = 'rgba(200, 220, 240, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = 0; x <= w; x += 2) {
      let y = baseY;
      y += amp * Math.sin((x * 2 * Math.PI / layer.wavelength) + this.time * layer.speed * 2);
      y += amp * 0.35 * Math.sin((x * 2 * Math.PI / (layer.wavelength * 0.48)) + this.time * layer.speed * 2.8 + 1.3);
      y += amp * 0.15 * Math.sin((x * 2 * Math.PI / (layer.wavelength * 2.2)) + this.time * layer.speed * 0.7 + 2.9);
      y += amp * 0.08 * Math.sin((x * 2 * Math.PI / (layer.wavelength * 0.22)) + this.time * layer.speed * 3.5);

      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.stroke();
    ctx.restore();
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this._handleResize);
  }
}
