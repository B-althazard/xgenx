import { getState, saveCurrentPreset, setJobState, setActiveImageIndex, resetActiveDummy } from '../store.js';
import { triggerGeneration } from '../bridgeManager.js';
import { randomizeCurrentDummy } from '../modules/terminal.js';

let positiveOpen = true;
let negativeOpen = false;

export function renderXgen(container) {
  const state = getState();
  const image = state.xgen.generatedImages[state.xgen.activeImageIndex];
  const metrics = state.promptResult?.diagnostics || {};
  const canPrev = state.xgen.activeImageIndex < state.xgen.generatedImages.length - 1;
  const canNext = state.xgen.activeImageIndex > 0;

  container.innerHTML = `
    <div class="desktop-shell">
      <div>
        <section class="section image-viewer">
          ${image ? `<img class="viewer-image" src="${image.dataUrl}" alt="Generated result">` : `<div class="empty-state"><h3>No image generated yet</h3><p class="muted">Generate from the current prompt to see your image history here.</p></div>`}
          <div class="toolbar" style="justify-content:space-between;margin-top:12px;">
            <button class="button" data-prev-image ${canPrev ? '' : 'disabled'}>← Prev</button>
            <button class="button" data-next-image ${canNext ? '' : 'disabled'}>Next →</button>
          </div>
        </section>
        <section class="section">
          <div class="toolbar">
            <button class="button" data-open-gallery>+ Gallery</button>
            <button class="button" data-download-image ${image ? '' : 'disabled'}>↓ Download</button>
            <button class="button" data-fullscreen-image ${image ? '' : 'disabled'}>⛶ Fullscreen</button>
          </div>
        </section>
        <section class="history-strip">
          ${(state.xgen.generatedImages || []).map((item, index) => `<button class="history-thumb ${index === state.xgen.activeImageIndex ? 'is-selected' : ''}" data-history-index="${index}"><img src="${item.dataUrl}" alt="History thumbnail"></button>`).join('') || '<div class="muted" style="padding:12px;">No history yet.</div>'}
        </section>
      </div>
      <aside class="desktop-sticky">
        <section class="prompt-panel">
          <button class="accordion__header" data-toggle-positive><strong>Positive Prompt</strong><span>${positiveOpen ? '−' : '+'}</span></button>
          <div class="accordion__body" ${positiveOpen ? '' : 'hidden'}><div class="text-prompt">${state.promptResult?.positivePrompt || ''}</div></div>
          <button class="accordion__header" data-toggle-negative><strong>Negative Prompt</strong><span>${negativeOpen ? '−' : '+'}</span></button>
          <div class="accordion__body" ${negativeOpen ? '' : 'hidden'}><div class="text-negative">${state.promptResult?.negativePrompt || '(empty)'}</div></div>
        </section>
        <section class="section metrics-grid">
          <div class="metric"><strong>${metrics.wordCount || 0}</strong> words</div>
          <div class="metric"><strong>${metrics.tokenCountEstimate || 0}</strong> tokens est.</div>
          <div class="metric"><strong>${state.promptResult?.keptTokens?.length || 0}</strong> items</div>
          <div class="metric"><strong>${state.settings.selectedModel}</strong> model</div>
          <div class="metric"><strong>${state.settings.defaultAspectRatio}</strong> ratio</div>
          <div class="metric"><strong>${state.settings.selectedModel === 'chroma1-hd' ? 'Medium' : 'Unknown'}</strong> cost</div>
        </section>
        <section class="action-grid">
          <button class="button" data-copy-prompt>Copy to Clipboard</button>
          <button class="button button--primary" data-generate>Generate ▶</button>
          <button class="button" data-back-edit>Back to Edit</button>
          <button class="button" data-save-doll>Save as Doll</button>
          <button class="button" data-empty-form>Empty Form</button>
          <button class="button" data-randomize>Randomize</button>
        </section>
        <section class="section bridge-panel ${state.app.bridgeDetected ? '' : 'status-banner--warning'}" style="margin-top:16px;">
          <div><strong>Bridge:</strong> ${state.app.bridgeDetected ? 'Connected' : 'Not detected'}</div>
          ${state.xgen.errorMessage ? `<div class="status-banner status-banner--error" style="margin-top:12px;">${state.xgen.errorMessage}</div>` : ''}
        </section>
      </aside>
    </div>
  `;

  container.querySelector('[data-copy-prompt]').onclick = async () => navigator.clipboard.writeText(state.promptResult?.positivePrompt || '');
  container.querySelector('[data-generate]').onclick = () => triggerGeneration();
  container.querySelector('[data-back-edit]').onclick = () => { window.location.hash = '#creation-kit'; };
  container.querySelector('[data-save-doll]').onclick = async () => {
    const name = prompt('Name this Doll:', 'Saved Doll');
    if (!name) return;
    await saveCurrentPreset({ type: 'doll', name });
  };
  container.querySelector('[data-empty-form]').onclick = () => resetActiveDummy();
  container.querySelector('[data-randomize]').onclick = () => randomizeCurrentDummy();
  container.querySelector('[data-toggle-positive]').onclick = () => {
    positiveOpen = !positiveOpen;
    renderXgen(container);
  };
  container.querySelector('[data-toggle-negative]').onclick = () => {
    negativeOpen = !negativeOpen;
    renderXgen(container);
  };
  const prev = container.querySelector('[data-prev-image]');
  if (prev) prev.onclick = () => setActiveImageIndex(Math.min(state.xgen.generatedImages.length - 1, state.xgen.activeImageIndex + 1));
  const next = container.querySelector('[data-next-image]');
  if (next) next.onclick = () => setActiveImageIndex(Math.max(0, state.xgen.activeImageIndex - 1));
  container.querySelectorAll('[data-history-index]').forEach((button) => {
    button.onclick = () => setActiveImageIndex(Number(button.dataset.historyIndex));
  });
  const dl = container.querySelector('[data-download-image]');
  if (dl) dl.onclick = () => {
    if (!image) return;
    const a = document.createElement('a');
    a.href = image.dataUrl;
    a.download = `xgen-${image.nonce}.png`;
    a.click();
  };
  const fs = container.querySelector('[data-fullscreen-image]');
  if (fs) fs.onclick = () => {
    const img = container.querySelector('.viewer-image');
    if (img?.requestFullscreen) img.requestFullscreen();
  };
}
