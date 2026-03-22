import { markAgeConfirmed } from '../store.js';

export function renderAgeGate() {
  const root = document.getElementById('age-gate');
  root.hidden = false;
  root.innerHTML = `
    <div class="modal-overlay" style="position:fixed;inset:0;display:grid;place-items:center;padding:16px;background:var(--overlay-dim);z-index:80;">
      <div class="modal" style="max-width:520px;text-align:center;">
        <div class="section__label">x.GEN</div>
        <h1>This app contains adult content.</h1>
        <p class="muted">By continuing you confirm you are 18 years of age or older.</p>
        <div class="button-row" style="justify-content:center;margin-top:16px;">
          <button class="button button--primary" data-age-enter>I am 18 or older. Enter.</button>
          <button class="button" data-age-exit>I am under 18 - Exit</button>
        </div>
      </div>
    </div>
  `;
  root.querySelector('[data-age-enter]').onclick = () => {
    markAgeConfirmed();
    root.hidden = true;
  };
  root.querySelector('[data-age-exit]').onclick = () => {
    window.location.href = 'about:blank';
  };
}
