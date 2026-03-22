import { markOnboardingComplete } from '../store.js';

export function renderOnboarding() {
  const root = document.getElementById('onboarding-overlay');
  const slides = [
    { title: 'Build Your Dummy', body: 'Use the Creation Kit to define identity, body, face, styling, scene, and pose with structured fields.' },
    { title: 'Refine The Prompt', body: 'Watch the live prompt update in real time. Keep it in the green zone for the best Chroma results.' },
    { title: 'Generate In xGEN', body: 'Move to xGEN to review prompts, generate through the Venice bridge, and manage image history.' },
  ];
  let index = 0;
  const paint = () => {
    const slide = slides[index];
    root.hidden = false;
    root.innerHTML = `
      <div class="modal-overlay" style="position:fixed;inset:0;display:grid;place-items:center;padding:16px;background:var(--overlay-dim);z-index:79;">
        <div class="modal" style="max-width:560px;">
          <div class="section__label">Onboarding ${index + 1} / ${slides.length}</div>
          <h2>${slide.title}</h2>
          <p class="muted">${slide.body}</p>
          <div class="button-row" style="margin-top:16px;">
            ${index > 0 ? '<button class="button" data-prev>Back</button>' : ''}
            <button class="button button--primary" data-next>${index === slides.length - 1 ? 'Start using x.GEN' : 'Next'}</button>
          </div>
        </div>
      </div>
    `;
    root.querySelector('[data-next]').onclick = () => {
      if (index === slides.length - 1) {
        markOnboardingComplete();
        root.hidden = true;
        return;
      }
      index += 1;
      paint();
    };
    const prev = root.querySelector('[data-prev]');
    if (prev) prev.onclick = () => { index -= 1; paint(); };
  };
  paint();
}
