import { getState, loadDummyFields, saveCurrentPreset, deletePreset } from '../store.js';

function placeholderEmoji(name) {
  return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
}

export function renderPresetCard(preset, actions = []) {
  const locked = preset.lockedFields?.length ? '<span class="chip" style="position:absolute;top:10px;right:10px;background:rgba(251,146,60,0.18);border-color:rgba(251,146,60,0.4);">Locked</span>' : '';
  return `
    <article class="preset-card">
      ${locked}
      <div class="preset-card__media">${placeholderEmoji(preset.name)}</div>
      <div class="preset-card__footer">
        <div><strong>${preset.name}</strong></div>
        <div class="muted">${preset.description || preset.type || 'Preset'}</div>
        <div class="preset-card__actions" style="margin-top:8px;">${actions.join('')}</div>
      </div>
    </article>
  `;
}

export function bindPresetSection(scope) {
  scope.querySelectorAll('[data-load-preset]').forEach((button) => {
    button.onclick = () => {
      const state = getState();
      const id = button.dataset.loadPreset;
      const preset = [...state.defaultDummies, ...(state.savedPresets || [])].find((item) => item.id === id);
      if (!preset) return;
      loadDummyFields(preset);
      window.location.hash = '#creation-kit';
    };
  });
  scope.querySelectorAll('[data-delete-preset]').forEach((button) => {
    button.onclick = async () => {
      await deletePreset(button.dataset.deletePreset);
    };
  });
  scope.querySelectorAll('[data-save-current]').forEach((button) => {
    button.onclick = async () => {
      const type = button.dataset.saveCurrent || 'doll';
      const name = prompt(`Name this ${type}:`, 'New Doll');
      if (!name) return;
      await saveCurrentPreset({ type, name });
    };
  });
}
