import '@testing-library/jest-dom/vitest';

// jsdom lacks the native modal methods. Browser tests cover the real modal and focus trap.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
}
