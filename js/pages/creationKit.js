import { getState, setCharacterType, setActiveDummy, addDummy, removeDummy, duplicateDummy, renameDummy, setCurrentCategory } from '../store.js';
import { renderCharacterTypeToggle } from '../components/characterTypeToggle.js';
import { renderWordCounter } from '../components/wordCounter.js';
import { renderDummyTabs } from '../components/dummyTabs.js';
import { renderForm } from '../components/formRenderer.js';
import { renderPrompter } from '../modules/prompter.js';
import { showModal } from '../components/modal.js';
import { getCategoryWindow } from '../constants/categories.js';

let isPrompterExpanded = false;
let lastWarnBucket = 'safe';

function openDummyTabMenu(index) {
  const state = getState();
  const dummy = state.dummies[index];
  const { modal } = showModal(`
    <div class="section">
      <div class="section__label">Dummy Actions</div>
      <h2>${dummy.name}</h2>
      <div class="button-row button-row--stack">
        <button class="button" data-rename-dummy>Rename</button>
        <button class="button" data-duplicate-dummy ${state.dummies.length >= 3 ? 'disabled' : ''}>Duplicate</button>
        <button class="button" data-remove-dummy ${state.dummies.length <= 1 ? 'disabled' : ''}>Remove</button>
        <button class="button" data-close-modal>Close</button>
      </div>
    </div>
  `);
  modal.querySelector('[data-rename-dummy]').onclick = () => {
    const name = prompt('Rename dummy:', dummy.name);
    if (name) renameDummy(index, name);
  };
  modal.querySelector('[data-duplicate-dummy]').onclick = () => duplicateDummy(index);
  modal.querySelector('[data-remove-dummy]').onclick = () => removeDummy(index);
}

function bindLongPress(button, callback) {
  let timer = null;
  const clear = () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };
  button.addEventListener('pointerdown', () => {
    clear();
    timer = setTimeout(callback, 450);
  });
  button.addEventListener('pointerup', clear);
  button.addEventListener('pointerleave', clear);
  button.addEventListener('pointercancel', clear);
  button.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    callback();
  });
}

function bindSwipe(container, categories, currentIndex) {
  let startX = 0;
  const surface = container.querySelector('[data-swipe-surface]');
  if (!surface) return;
  surface.addEventListener('pointerdown', (event) => {
    startX = event.clientX;
  });
  surface.addEventListener('pointerup', (event) => {
    const deltaX = event.clientX - startX;
    if (Math.abs(deltaX) < 50) return;
    const nextIndex = deltaX < 0 ? currentIndex + 1 : currentIndex - 1;
    const normalized = (nextIndex + categories.length) % categories.length;
    setCurrentCategory(categories[normalized].id);
  });
}

function maybeWarnPromptLength(wordCount) {
  const bucket = wordCount > 110 ? 'danger' : wordCount > 80 ? 'warn' : 'safe';
  if (bucket === 'danger' && lastWarnBucket !== 'danger') {
    showModal(`
      <div class="section">
        <div class="section__label">Prompt Warning</div>
        <h2>Prompt too long</h2>
        <p class="muted">Prompt too long - model performance may degrade.</p>
        <div class="button-row"><button class="button button--primary" data-close-modal>OK</button></div>
      </div>
    `);
  }
  lastWarnBucket = bucket;
}

export function renderCreationKit(container) {
  const state = getState();
  const totalFields = state.schema.categories.filter((category) => category.id !== 'quality' && category.id !== 'multi_dummy').reduce((sum, category) => sum + category.fields.length, 0);
  const activeFields = Object.values(state.dummies[state.activeDummyIndex].fields || {}).filter((value) => Array.isArray(value) ? value.length : value != null && value !== '').length;
  const { categories, index, current } = getCategoryWindow(state.app.currentCategory, state);
  maybeWarnPromptLength(state.promptResult?.diagnostics?.wordCount || 0);

  container.innerHTML = `
    ${renderWordCounter(state.promptResult, activeFields, totalFields)}
    <div class="section sticky-bar ck-category-label"><div class="page-title page-title--center">${current.label}</div></div>
    ${renderCharacterTypeToggle(state.characterType)}
    ${renderDummyTabs(state.dummies, state.activeDummyIndex)}
    <div class="desktop-shell">
      <div>
        <div id="creation-kit-form"></div>
      </div>
      <aside class="desktop-sticky">
        <section class="section section--compact">
          <div class="section__label">Reference Photo</div>
          <div class="preset-card">
            <div class="preset-card__media">${state.dummies[state.activeDummyIndex].name.slice(0, 2).toUpperCase()}</div>
            <div class="preset-card__footer">${state.dummies[state.activeDummyIndex].name}</div>
          </div>
        </section>
        <section class="prompt-panel prompt-panel--toggleable ${isPrompterExpanded ? 'is-expanded' : 'is-collapsed'}">
          <button class="accordion__header" data-toggle-prompter>
            <strong>MODULE_PROMPTER</strong>
            <span>${isPrompterExpanded ? '−' : '+'}</span>
          </button>
          <div class="accordion__body" ${isPrompterExpanded ? '' : 'hidden'}>${renderPrompter(state.promptResult, activeFields, totalFields)}</div>
          ${isPrompterExpanded ? '' : `<div class="prompt-panel__peek"><div class="word-counter-bar"><div class="word-counter-fill" style="width:${Math.min(100, Math.round(((state.promptResult?.diagnostics?.wordCount || 0) / 140) * 100))}%;background:${(state.promptResult?.diagnostics?.wordCount || 0) <= 80 ? 'var(--state-success)' : (state.promptResult?.diagnostics?.wordCount || 0) <= 110 ? 'var(--state-warning)' : 'var(--state-error)'}"></div></div><div class="text-prompt text-prompt--peek">${state.promptResult?.positivePrompt || ''}</div></div>`}
        </section>
        <section class="section section--compact">
          <div class="section__label">Recent Generations</div>
          <div class="history-strip">
            ${(state.xgen.generatedImages || []).slice(0, 8).map((item) => `<button class="history-thumb"><img src="${item.dataUrl}" alt="Generated thumbnail"></button>`).join('') || '<div class="muted">No images yet.</div>'}
          </div>
        </section>
      </aside>
    </div>
  `;
  renderForm(container.querySelector('#creation-kit-form'));
  bindSwipe(container.querySelector('#creation-kit-form'), categories, index);
  container.querySelectorAll('[data-character-type]').forEach((button) => {
    button.onclick = () => setCharacterType(button.dataset.characterType);
  });
  container.querySelectorAll('[data-dummy-index]').forEach((button) => {
    button.onclick = () => setActiveDummy(Number(button.dataset.dummyIndex));
  });
  container.querySelectorAll('[data-dummy-tab]').forEach((button) => {
    bindLongPress(button, () => openDummyTabMenu(Number(button.dataset.dummyTab)));
  });
  const add = container.querySelector('[data-add-dummy]');
  if (add) add.onclick = () => addDummy();
  const togglePrompter = container.querySelector('[data-toggle-prompter]');
  if (togglePrompter) togglePrompter.onclick = () => {
    isPrompterExpanded = !isPrompterExpanded;
    renderCreationKit(container);
  };
}
