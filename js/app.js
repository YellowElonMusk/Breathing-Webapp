/**
 * App Controller
 * Orchestrates the three phases: Landing -> Breathing -> Messages
 * Connects all modules together.
 */
import { OceanRenderer } from './ocean.js';
import { ParticleSystem } from './particles.js';
import { BreathingGuide } from './breathing.js';
import { MessageBottles } from './bottles.js';

class App {
  constructor() {
    // Canvas layers
    this.ocean = new OceanRenderer(document.getElementById('ocean-canvas'));
    this.particles = new ParticleSystem(document.getElementById('particle-canvas'));

    // Bottles
    this.bottles = new MessageBottles();

    // Breathing guide (initialized when needed)
    this.breathingGuide = null;

    // Phase elements
    this.phases = {
      landing: document.getElementById('phase-landing'),
      breathing: document.getElementById('phase-breathing'),
      messages: document.getElementById('phase-messages'),
    };

    // Current state
    this.currentPhase = 'landing';

    this._bindEvents();
    this._start();
  }

  _start() {
    this.ocean.start();
    this.particles.start();
    this._showPhase('landing');

    // Fade in landing elements with staggered delay
    setTimeout(() => {
      this.phases.landing.querySelector('.title').classList.add('visible');
    }, 500);
    setTimeout(() => {
      this.phases.landing.querySelector('.subtitle').classList.add('visible');
    }, 1200);
    setTimeout(() => {
      this.phases.landing.querySelector('#btn-begin').classList.add('visible');
    }, 2000);
  }

  _bindEvents() {
    // Landing
    document.getElementById('btn-begin').addEventListener('click', () => {
      this._startBreathing();
    });

    // Messages phase
    document.getElementById('btn-find-bottle').addEventListener('click', () => {
      this._showBottleMessage();
    });
    document.getElementById('btn-next-bottle').addEventListener('click', () => {
      this._showBottleMessage();
    });
    document.getElementById('btn-write-bottle').addEventListener('click', () => {
      this._showWriteForm();
    });
    document.getElementById('btn-send').addEventListener('click', () => {
      this._sendMessage();
    });
    document.getElementById('btn-breathe-again').addEventListener('click', () => {
      this._startBreathing();
    });

    // Allow Enter key in message textarea (Shift+Enter for newline)
    document.getElementById('input-message').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this._sendMessage();
      }
    });
  }

  _showPhase(name) {
    for (const [key, el] of Object.entries(this.phases)) {
      if (key === name) {
        el.classList.remove('hidden');
        el.classList.add('phase-enter');
      } else {
        el.classList.add('hidden');
        el.classList.remove('phase-enter');
      }
    }
    this.currentPhase = name;
  }

  _startBreathing() {
    this._showPhase('breathing');

    // Show the orb
    const orbEl = document.getElementById('breathing-orb');
    orbEl.classList.remove('hidden');

    // Reset message phase state for clean re-entry
    document.getElementById('message-display').classList.add('hidden');
    document.getElementById('write-message').classList.add('hidden');
    document.getElementById('sent-confirmation').classList.add('hidden');
    // Reset staggered-in elements so they animate again next time
    this.phases.messages.querySelector('.messages-title').classList.remove('visible');
    this.phases.messages.querySelector('.messages-subtitle').classList.remove('visible');
    document.getElementById('bottle-actions').classList.remove('visible');
    document.getElementById('btn-breathe-again').classList.remove('visible');

    // Create breathing guide
    if (this.breathingGuide) this.breathingGuide.destroy();
    this.breathingGuide = new BreathingGuide(
      orbEl,
      document.getElementById('breathing-text'),
      document.getElementById('breathing-timer'),
      document.getElementById('breathing-progress-bar'),
    );

    // Connect breath to ocean waves
    this.breathingGuide.onBreathUpdate((progress) => {
      this.ocean.setBreathProgress(progress);
    });

    // Session complete
    this.breathingGuide.onComplete(() => {
      setTimeout(() => {
        orbEl.classList.add('hidden');
        this._showMessagesPhase();
      }, 1500);
    });

    this.breathingGuide.start();
  }

  _showMessagesPhase() {
    this._showPhase('messages');
    // Gently reset ocean breath state
    this.ocean.setBreathProgress(0.3); // keep slightly active waves

    // Stagger element appearance
    const title = this.phases.messages.querySelector('.messages-title');
    const subtitle = this.phases.messages.querySelector('.messages-subtitle');
    const actions = document.getElementById('bottle-actions');
    const breatheAgain = document.getElementById('btn-breathe-again');

    title.classList.add('visible');
    setTimeout(() => subtitle.classList.add('visible'), 400);
    setTimeout(() => actions.classList.add('visible'), 800);
    setTimeout(() => breatheAgain.classList.add('visible'), 1200);
  }

  _showBottleMessage() {
    const msg = this.bottles.getRandomMessage();
    if (!msg) return;

    document.getElementById('message-text').textContent = `"${msg.message}"`;
    document.getElementById('message-author').textContent = `— ${msg.name}`;

    const display = document.getElementById('message-display');
    display.classList.remove('hidden');
    document.getElementById('write-message').classList.add('hidden');
    document.getElementById('sent-confirmation').classList.add('hidden');

    // Bottle float-in animation
    const card = display.querySelector('.message-card');
    card.classList.remove('bottle-float-in');
    void card.offsetWidth;
    card.classList.add('bottle-float-in');
  }

  _showWriteForm() {
    document.getElementById('write-message').classList.remove('hidden');
    document.getElementById('message-display').classList.add('hidden');
    document.getElementById('sent-confirmation').classList.add('hidden');
    document.getElementById('input-message').value = '';
    document.getElementById('input-name').value = '';
    document.getElementById('input-message').focus();
  }

  _sendMessage() {
    const messageInput = document.getElementById('input-message');
    const nameInput = document.getElementById('input-name');
    const message = messageInput.value.trim();

    if (!message) {
      messageInput.classList.add('shake');
      setTimeout(() => messageInput.classList.remove('shake'), 500);
      return;
    }

    this.bottles.addMessage(nameInput.value, message);

    // Show confirmation
    document.getElementById('write-message').classList.add('hidden');
    document.getElementById('sent-confirmation').classList.remove('hidden');

    // Reset after a moment
    setTimeout(() => {
      document.getElementById('sent-confirmation').classList.add('hidden');
    }, 4000);
  }
}

// Boot
document.addEventListener('DOMContentLoaded', () => {
  new App();
});
