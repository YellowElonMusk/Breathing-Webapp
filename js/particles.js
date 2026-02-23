/**
 * Particle System
 * Renders twinkling stars in the sky and ambient light motes over the ocean.
 */
export class ParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.running = false;
    this.time = 0;
    this.stars = [];
    this.motes = [];

    this._handleResize = this._handleResize.bind(this);
    window.addEventListener('resize', this._handleResize);
    this._handleResize();
    this._initStars();
    this._initMotes();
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

  _initStars() {
    const count = Math.min(200, Math.floor(this.width * this.height / 5000));
    this.stars = [];
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height * 0.42, // sky region only
        radius: Math.random() * 1.2 + 0.3,
        baseAlpha: Math.random() * 0.6 + 0.2,
        twinkleSpeed: Math.random() * 2 + 0.5,
        twinklePhase: Math.random() * Math.PI * 2,
      });
    }
  }

  _initMotes() {
    const count = 25;
    this.motes = [];
    for (let i = 0; i < count; i++) {
      this.motes.push(this._createMote());
    }
  }

  _createMote() {
    return {
      x: Math.random() * this.width,
      y: this.height * 0.45 + Math.random() * this.height * 0.55,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.08,
      radius: Math.random() * 1.5 + 0.5,
      baseAlpha: Math.random() * 0.15 + 0.03,
      pulseSpeed: Math.random() * 1.5 + 0.3,
      pulsePhase: Math.random() * Math.PI * 2,
    };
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

    this._update(dt);
    this._draw();
    requestAnimationFrame(() => this._animate());
  }

  _update(dt) {
    // Update motes
    for (const mote of this.motes) {
      mote.x += mote.vx;
      mote.y += mote.vy;

      // Gentle wandering
      mote.vx += (Math.random() - 0.5) * 0.01;
      mote.vy += (Math.random() - 0.5) * 0.005;
      mote.vx *= 0.99;
      mote.vy *= 0.99;

      // Wrap around
      if (mote.x < -10) mote.x = this.width + 10;
      if (mote.x > this.width + 10) mote.x = -10;
      if (mote.y < this.height * 0.4) mote.vy += 0.005;
      if (mote.y > this.height) mote.vy -= 0.005;
    }
  }

  _draw() {
    const { ctx, width, height } = this;
    ctx.clearRect(0, 0, width, height);

    this._drawStars(ctx);
    this._drawMotes(ctx);
  }

  _drawStars(ctx) {
    for (const star of this.stars) {
      const twinkle = Math.sin(this.time * star.twinkleSpeed + star.twinklePhase);
      const alpha = star.baseAlpha * (0.5 + twinkle * 0.5);

      ctx.fillStyle = `rgba(220, 230, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();

      // Tiny glow on brighter stars
      if (star.radius > 1 && alpha > 0.4) {
        ctx.fillStyle = `rgba(200, 220, 255, ${alpha * 0.15})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawMotes(ctx) {
    for (const mote of this.motes) {
      const pulse = Math.sin(this.time * mote.pulseSpeed + mote.pulsePhase);
      const alpha = mote.baseAlpha * (0.5 + pulse * 0.5);

      // Soft glow
      const g = ctx.createRadialGradient(mote.x, mote.y, 0, mote.x, mote.y, mote.radius * 4);
      g.addColorStop(0, `rgba(180, 220, 240, ${alpha})`);
      g.addColorStop(1, 'rgba(180, 220, 240, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.radius * 4, 0, Math.PI * 2);
      ctx.fill();

      // Core
      ctx.fillStyle = `rgba(220, 240, 255, ${alpha * 2})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this._handleResize);
  }
}
