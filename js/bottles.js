/**
 * Message in a Bottle System
 * Manages seeded and user-written messages, localStorage persistence,
 * and the UI for finding/reading/writing bottle messages.
 */

const STORAGE_KEY = 'ocean-breath-messages';

const SEED_MESSAGES = [
  { name: 'Luna', message: 'Remember to breathe. Everything passes like waves.' },
  { name: 'Marcus', message: 'You are stronger than you think.' },
  { name: 'Kai', message: 'The ocean teaches patience. Each wave is a new beginning.' },
  { name: 'Aria', message: 'Sending love to whoever finds this. You matter.' },
  { name: 'Sam', message: 'Sometimes all you need is a deep breath and a beautiful view.' },
  { name: 'River', message: 'Storms don\'t last forever. Keep going.' },
  { name: 'Nova', message: 'If you\'re reading this, the universe wanted you to know you\'re doing great.' },
  { name: 'Zara', message: 'Be like water. Soft enough to flow, strong enough to carve canyons.' },
  { name: 'Eli', message: 'The stars above you have been shining for millions of years. Your worries are temporary.' },
  { name: 'Maya', message: 'Breathe in peace. Breathe out worry. Repeat.' },
  { name: 'Finn', message: 'Every sunset is proof that endings can be beautiful too.' },
  { name: 'Sage', message: 'You don\'t have to have it all figured out. Just take the next step.' },
  { name: 'Aurora', message: 'The sea remembers everything but judges nothing.' },
  { name: 'Jade', message: 'Rest is not a reward. It\'s a necessity.' },
  { name: 'Leo', message: 'Wherever you are right now is exactly where you need to be.' },
  { name: 'Iris', message: 'Let the waves carry away what no longer serves you.' },
  { name: 'Atlas', message: 'You are the sky. Everything else is just weather.' },
  { name: 'Pearl', message: 'The most beautiful pearls come from the deepest struggles.' },
  { name: 'Raven', message: 'Your calm is your superpower.' },
  { name: 'Eden', message: 'There is magic in simply being alive.' },
  { name: 'Sol', message: 'The ocean was once a raindrop. Small beginnings matter.' },
  { name: 'Wren', message: 'Kind words cost nothing but mean everything.' },
  { name: 'Coral', message: 'Let yourself be carried sometimes. You don\'t always have to swim.' },
  { name: 'Ash', message: 'This moment is yours. No one can take it from you.' },
  { name: 'Marina', message: 'High tide or low tide, I\'ll be by your side.' },
];

export class MessageBottles {
  constructor(container) {
    this.container = container;
    this.userMessages = this._loadUserMessages();
    this._allMessages = [...SEED_MESSAGES, ...this.userMessages];
    this._recentlyShown = new Set();
  }

  /**
   * Get a random message that hasn't been shown recently.
   */
  getRandomMessage() {
    // Reset if we've shown most messages
    if (this._recentlyShown.size >= this._allMessages.length - 1) {
      this._recentlyShown.clear();
    }

    const available = this._allMessages.filter((_, i) => !this._recentlyShown.has(i));
    const idx = Math.floor(Math.random() * available.length);
    const msg = available[idx];
    const realIdx = this._allMessages.indexOf(msg);
    this._recentlyShown.add(realIdx);
    return msg;
  }

  /**
   * Add a user-written message and persist to localStorage.
   */
  addMessage(name, message) {
    const trimmedName = (name || '').trim();
    const entry = {
      name: trimmedName || 'Anonymous',
      message: message.trim(),
      timestamp: Date.now(),
    };
    this.userMessages.push(entry);
    this._allMessages.push(entry);
    this._saveUserMessages();
    return entry;
  }

  _loadUserMessages() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  _saveUserMessages() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.userMessages));
    } catch {
      // localStorage full or unavailable
    }
  }

  getTotalCount() {
    return this._allMessages.length;
  }
}
