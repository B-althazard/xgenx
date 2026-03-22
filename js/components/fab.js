import { getState } from '../store.js';
import { getFabActions } from '../modules/terminal.js';

let expanded = false;

export function renderFab() {
  const container = document.getElementById('fab-container');
  const state = getState();
  const actions = getFabActions();
  const categoryIds = ['identity', 'physique', 'bust', 'face', 'hair', 'makeup', 'clothing', 'location', 'lighting', 'camera', 'posing', 'actions'];
  const active = state.app.currentCategory || 'identity';
  const activeIndex = Math.max(0, categoryIds.indexOf(active));
  const triplet = [categoryIds[activeIndex - 1] || categoryIds.at(-1), categoryIds[activeIndex], categoryIds[activeIndex + 1] || categoryIds[0]];

  const nav = state.app.currentPage === 'creationKit' ? `
    <div class="floating-category-nav">
      ${triplet.map((id, index) => `<button class="floating-category-item ${index === 1 ? 'is-active' : ''}" data-category-nav="${id}">${labelFor(id)}</button>`).join('')}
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
      window.dispatchEvent(new CustomEvent('xgen:set-category', { detail: { categoryId: button.dataset.categoryNav } }));
    };
  });
}

function labelFor(id) {
  const map = {
    identity: 'Identity', physique: 'Physique', bust: 'Bust', face: 'Face', hair: 'Hair', makeup: 'Makeup', clothing: 'Clothing', location: 'Location', lighting: 'Lighting', camera: 'Camera', posing: 'Pose', actions: 'Action',
  };
  return map[id] || id;
}
