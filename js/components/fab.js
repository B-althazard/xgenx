import { getState } from '../store.js';
import { getFabActions } from '../modules/terminal.js';
import { getCategoryWindow } from '../constants/categories.js';
import { showModal } from './modal.js';

let expanded = false;

export function renderFab() {
  const container = document.getElementById('fab-container');
  const state = getState();
  const actions = getFabActions();
  const { categories, prev, current, next } = getCategoryWindow(state.app.currentCategory, state);
  const triplet = [prev, current, next];

  const nav = state.app.currentPage === 'creationKit' ? `
    <div class="floating-category-nav">
      ${triplet.map((item, index) => `<button class="floating-category-item ${index === 1 ? 'is-active' : ''}" data-category-nav="${item.id}">${labelFor(item)}</button>`).join('')}
    </div>
  ` : '';

  container.innerHTML = `
    <div class="fab-shell">
      ${nav}
      <div style="position:relative;">
        <div class="fab-actions" ${expanded ? '' : 'hidden'}>${actions.map((item) => `<button class="fab-action" data-fab-action="${item.id}">${item.label}</button>`).join('')}</div>
        <button class="fab-main" data-fab-toggle>${expanded ? '×' : '+'}</button>
      </div>
    </div>
  `;

  container.querySelector('[data-fab-toggle]').onclick = () => {
    expanded = !expanded;
    renderFab();
  };
  container.querySelectorAll('[data-fab-action]').forEach((button) => {
    button.onclick = () => {
      const action = actions.find((item) => item.id === button.dataset.fabAction);
      expanded = false;
      action?.action();
    };
  });
  container.querySelectorAll('[data-category-nav]').forEach((button) => {
    button.onclick = () => {
      const categoryId = button.dataset.categoryNav;
      if (categoryId === current.id) {
        const cards = categories.map((item) => `<button class="select-card" data-jump-category="${item.id}"><div class="select-card__media">◈</div><div class="select-card__footer">${item.label}</div></button>`).join('');
        const { modal } = showModal(`<div class="section"><div class="section__label">Category Overview</div><div class="overview-grid">${cards}</div><div class="button-row" style="margin-top:16px;"><button class="button" data-close-modal>Close</button></div></div>`);
        modal.querySelectorAll('[data-jump-category]').forEach((card) => {
          card.onclick = () => window.dispatchEvent(new CustomEvent('xgen:set-category', { detail: { categoryId: card.dataset.jumpCategory } }));
        });
        return;
      }
      window.dispatchEvent(new CustomEvent('xgen:set-category', { detail: { categoryId } }));
    };
  });
}

function labelFor(id) {
  const map = {
    identity: 'Identity', physique: 'Physique', bust: 'Bust', 'lower-body': 'Lower Body', face: 'Face', hair: 'Hair', makeup: 'Makeup', clothing: 'Clothing', location: 'Location', lighting: 'Lighting', camera: 'Camera', posing: 'Posing', 'multi-dummy': 'Multi',
  };
  return map[id.id || id] || id.label || id;
}
