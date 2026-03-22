import { getState, saveCurrentPreset, setJobState } from '../store.js';
import { triggerGeneration } from '../bridgeManager.js';

export function renderXgen(container) {
  const state = getState();
  const image = state.xgen.generatedImages[state.xgen.activeImageIndex];
  const metrics = state.promptResult?.diagnostics || {};

  container.innerHTML = `
    <div class="desktop-shell">
      <div>
        <section class="section image-viewer">
          ${image ? `<img class="viewer-image" src="${image.dataUrl}" alt="Generated result">` : `<div class="empty-state"><h3>No image generated yet</h3><p class="muted">Generate from the current prompt to see your image history here.</p></div>`}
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
          <div class="prompt-panel__title">Positive Prompt</div>
          <div class="text-prompt">${state.promptResult?.positivePrompt || ''}</div>
          <div class="prompt-panel__title" style="margin-top:12px;">Negative Prompt</div>
          <div class="text-negative">${state.promptResult?.negativePrompt || '(empty)'}</div>
        </section>
        <section class="section metrics-grid">
          <div class="metric"><strong>${metrics.wordCount || 0}</strong> words</div>
          <div class="metric"><strong>${metrics.tokenCountEstimate || 0}</strong> tokens est.</div>
          <div class="metric"><strong>${state.promptResult?.keptTokens?.length || 0}</strong> items</div>
          <div class="metric"><strong>${state.settings.selectedModel}</strong> model</div>
          <div class="metric"><strong>${state.settings.defaultAspectRatio}</strong> ratio</div>
        </section>
        <section class="action-grid">
          <button class="button" data-copy-prompt>Copy to Clipboard</button>
          <button class="button button--primary" data-generate>Generate ▶</button>
          <button class="button" data-back-edit>Back to Edit</button>
          <button class="button" data-save-doll>Save as Doll</button>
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
  container.querySelectorAll('[data-history-index]').forEach((button) => {
    button.onclick = () => setJobState({ activeImageIndex: Number(button.dataset.historyIndex) });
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
