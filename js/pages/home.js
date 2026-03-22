import { getState, addDummy } from '../store.js';
import { renderPresetCard, bindPresetSection } from '../modules/presets.js';

export function renderHome(container) {
  const state = getState();
  const defaultCards = state.defaultDummies.map((preset) => renderPresetCard(preset, [
    `<button class="small-button" data-load-preset="${preset.id}">Use</button>`,
    `<button class="small-button" data-load-preset="${preset.id}">Save As...</button>`,
  ])).join('');
  const savedCards = (state.savedPresets || []).length
    ? state.savedPresets.map((preset) => renderPresetCard(preset, [
        `<button class="small-button" data-load-preset="${preset.id}">Use</button>`,
        `<button class="small-button" data-delete-preset="${preset.id}">Delete</button>`,
      ])).join('')
    : `<div class="empty-state"><h3>No Dolls yet</h3><p class="muted">Save a configured dummy from Creation Kit or xGEN.</p></div>`;

  container.innerHTML = `
    <div class="page-shell">
      <section class="section">
        <div class="section__head">
          <div><div class="section__label">Dummies</div><div class="page-subtitle">Default archetypes - tap to load, save to customize</div></div>
        </div>
        <div class="grid-3">${defaultCards}</div>
      </section>
      <section class="section">
        <div class="section__head">
          <div><div class="section__label">Dolls</div><div class="page-subtitle">Your saved consistent characters</div></div>
        </div>
        <div class="grid-3">${savedCards}</div>
      </section>
      <section class="section hero-card">
        <div class="page-title">Ready to xGEN your Doll?</div>
        <p class="muted">Start a fresh dummy or load one of the built-in archetypes into the Creation Kit.</p>
        <button class="button button--primary" data-start-build>xGEN your Doll</button>
      </section>
    </div>
  `;
  bindPresetSection(container);
  container.querySelector('[data-start-build]').onclick = () => {
    addDummy();
    window.location.hash = '#creation-kit';
  };
}
