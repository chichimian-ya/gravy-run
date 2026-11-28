// input.js — keyboard state, with the jump buffer and coyote time a tight runner needs.

const KEY_ACTIONS = {
  Space: 'jump',
  ArrowUp: 'jump',
  KeyW: 'jump',
  ArrowDown: 'slide',
  KeyS: 'slide',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
  KeyK: 'dash',
  Enter: 'start',
  KeyR: 'restart',
  KeyM: 'mute',
  KeyP: 'pause',
  Escape: 'pause',
};

export class Input {
  constructor(target = window) {
    this.held = new Set();
    this.pressed = new Set();
    this.bufferedJump = 0;
    this.firstInput = null;      // a hook the audio needs: browsers start sound on a gesture

    target.addEventListener('keydown', (event) => {
      const action = KEY_ACTIONS[event.code];
      if (!action) return;
      event.preventDefault();
      if (!event.repeat) {
        this.pressed.add(action);
        if (action === 'jump') this.bufferedJump = 0.12;
        if (this.firstInput) this.firstInput();
      }
      this.held.add(action);
    });

    target.addEventListener('keyup', (event) => {
      const action = KEY_ACTIONS[event.code];
      if (!action) return;
      event.preventDefault();
      this.held.delete(action);
    });

    // Losing focus mid-run must not leave a key stuck down.
    window.addEventListener('blur', () => this.held.clear());
  }

  isDown(action) { return this.held.has(action); }

  /** True once per key press. */
  took(action) {
    if (!this.pressed.has(action)) return false;
    this.pressed.delete(action);
    return true;
  }

  /** A jump asked for recently, spent when the turkey can use it. */
  takeJump() {
    if (this.bufferedJump <= 0) return false;
    this.bufferedJump = 0;
    return true;
  }

  tick(dt) {
    if (this.bufferedJump > 0) this.bufferedJump = Math.max(0, this.bufferedJump - dt);
    this.pressed.clear();
  }
}
