export function renderAccordion({ title, body, locked, onToggleLock, open = false }) {
  return `
    <section class="accordion" data-accordion>
      <button class="accordion__header" data-accordion-trigger>
        <strong>${title}</strong>
        <span>
          <button class="icon-button" type="button" data-lock-field>${locked ? '🔒' : '🔓'}</button>
          <span>${open ? '−' : '+'}</span>
        </span>
      </button>
      <div class="accordion__body" ${open ? '' : 'hidden'}>${body}</div>
    </section>
  `;
}

export function bindAccordions(scope, callbacks = {}) {
  scope.querySelectorAll('[data-accordion]').forEach((node) => {
    const body = node.querySelector('.accordion__body');
    node.querySelector('[data-accordion-trigger]').onclick = (event) => {
      if (event.target.closest('[data-lock-field]')) return;
      body.hidden = !body.hidden;
    };
    const lockButton = node.querySelector('[data-lock-field]');
    if (lockButton && callbacks.onToggleLock) lockButton.onclick = callbacks.onToggleLock;
  });
}
