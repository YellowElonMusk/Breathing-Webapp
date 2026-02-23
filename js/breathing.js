/**
 * Breathing Guide
 * Controls the 60-second breathing session with inhale/hold/exhale phases.
 * Manages the Apple Watch-inspired breathing orb animation.
 *
 * Cycle: 4s inhale, 2s hold, 6s exhale = 12s per cycle x 5 = 60s
 */

const PHASES = [
  { name: 'inhale', label: 'Breathe In', duration: 4 },
  { name: 'hold',   label: 'Hold',       duration: 2 },
  { name: 'exhale', label: 'Breathe Out', duration: 6 },
];
const CYCLE_DURATION = PHASES.reduce((sum, p) => sum + p.duration, 0); // 12s
const TOTAL_CYCLES = 5;
const SESSION_DURATION = CYCLE_DURATION * TOTAL_CYCLES; // 60s
const ORB_PETAL_COUNT = 6;

export class BreathingGuide {
  constructor(orbElement, textElement, timerElement, progressBarElement) {
    this.orbEl = orbElement;
    this.textEl = textElement;
    this.timerEl = timerElement;
    this.progressBarEl = progressBarElement;

    this.running = false;
    this.elapsed = 0;
    this.currentPhase = null;
    this.breathProgress = 0; // 0 = exhaled, 1 = inhaled

    this._onPhaseChange = null;
    this._onBreathUpdate = null;
    this._onComplete = null;

    this._petals = [];
    this._coreEl = null;
    this._buildOrb();
  }

  _buildOrb() {
    // Clear existing content
    this.orbEl.innerHTML = '';

    // Core glow
    this._coreEl = document.createElement('div');
    this._coreEl.className = 'orb-core';
    this.orbEl.appendChild(this._coreEl);

    // Petals
    for (let i = 0; i < ORB_PETAL_COUNT; i++) {
      const petal = document.createElement('div');
      petal.className = 'orb-petal';
      this.orbEl.appendChild(petal);
      this._petals.push(petal);
    }
  }

  onPhaseChange(callback) { this._onPhaseChange = callback; }
  onBreathUpdate(callback) { this._onBreathUpdate = callback; }
  onComplete(callback) { this._onComplete = callback; }

  start() {
    if (this.running) return;
    this.running = true;
    this.elapsed = 0;
    this.currentPhase = null;
    this._lastTime = performance.now();
    this._tick();
  }

  stop() {
    this.running = false;
  }

  _tick() {
    if (!this.running) return;

    const now = performance.now();
    const dt = (now - this._lastTime) / 1000;
    this._lastTime = now;
    this.elapsed += dt;

    if (this.elapsed >= SESSION_DURATION) {
      this.elapsed = SESSION_DURATION;
      this._updateDisplay();
      this.running = false;
      if (this._onComplete) this._onComplete();
      return;
    }

    this._updateDisplay();
    requestAnimationFrame(() => this._tick());
  }

  _updateDisplay() {
    const cycleTime = this.elapsed % CYCLE_DURATION;
    let accumulated = 0;
    let phase = PHASES[0];
    let phaseProgress = 0;

    for (const p of PHASES) {
      if (cycleTime < accumulated + p.duration) {
        phase = p;
        phaseProgress = (cycleTime - accumulated) / p.duration;
        break;
      }
      accumulated += p.duration;
    }

    // Calculate breath progress (0 = exhaled, 1 = inhaled)
    if (phase.name === 'inhale') {
      this.breathProgress = this._easeInOutSine(phaseProgress);
    } else if (phase.name === 'hold') {
      this.breathProgress = 1;
    } else if (phase.name === 'exhale') {
      this.breathProgress = 1 - this._easeInOutSine(phaseProgress);
    }

    // Phase change detection
    if (this.currentPhase !== phase.name) {
      this.currentPhase = phase.name;
      if (this.textEl) {
        this.textEl.textContent = phase.label;
        this.textEl.classList.remove('fade-in');
        void this.textEl.offsetWidth; // force reflow
        this.textEl.classList.add('fade-in');
      }
      if (this._onPhaseChange) this._onPhaseChange(phase.name, phase.label);
    }

    // Timer
    if (this.timerEl) {
      const remaining = Math.ceil(SESSION_DURATION - this.elapsed);
      const mins = Math.floor(remaining / 60);
      const secs = remaining % 60;
      this.timerEl.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // Progress bar
    if (this.progressBarEl) {
      const pct = (this.elapsed / SESSION_DURATION) * 100;
      this.progressBarEl.style.width = pct + '%';
    }

    // Update orb
    this._updateOrb();

    // Notify listener
    if (this._onBreathUpdate) this._onBreathUpdate(this.breathProgress);
  }

  _updateOrb() {
    const spread = this.breathProgress;
    const maxSpread = 38;
    const coreScale = 0.6 + spread * 0.5;
    const petalScale = 0.7 + spread * 0.35;

    if (this._coreEl) {
      this._coreEl.style.transform = `translate(-50%, -50%) scale(${coreScale})`;
      this._coreEl.style.opacity = 0.6 + spread * 0.4;
    }

    for (let i = 0; i < this._petals.length; i++) {
      const angle = (i / ORB_PETAL_COUNT) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * maxSpread * spread;
      const y = Math.sin(angle) * maxSpread * spread;
      this._petals[i].style.transform =
        `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${petalScale})`;
      this._petals[i].style.opacity = 0.35 + spread * 0.35;
    }
  }

  _easeInOutSine(t) {
    return -(Math.cos(Math.PI * t) - 1) / 2;
  }

  getSessionProgress() {
    return this.elapsed / SESSION_DURATION;
  }

  destroy() {
    this.stop();
  }
}
