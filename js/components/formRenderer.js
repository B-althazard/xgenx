import { renderAccordion, bindAccordions } from './accordion.js';
import { renderSwatch } from './colorSwatch.js';
import { renderImageCard } from './imageCard.js';
import { getState, updateField, toggleLockField, setEmphasis } from '../store.js';
import { showModal } from './modal.js';

function ensureArray(value) {
  if (Array.isArray(value)) return value;
  if (value == null) return [];
  return [value];
}

function detailModal(field, option) {
  const promptValue = option.promptValue || '';
  const { modal } = showModal(`
    <div class="section">
      <div class="section__label">Option Detail</div>
      <h2>${option.label}</h2>
      <p class="muted">Prompt token: <code>${promptValue || '(empty)'}</code></p>
      <div class="toolbar">
        <button class="button" data-emphasis="low">Low</button>
        <button class="button" data-emphasis="medium">Medium</button>
        <button class="button button--primary" data-emphasis="high">High</button>
      </div>
      <div class="button-row" style="margin-top:16px;">
        <button class="button" data-close-modal>Close</button>
      </div>
    </div>
  `);
  modal.querySelectorAll('[data-emphasis]').forEach((button) => {
    button.onclick = () => {
      if (promptValue) setEmphasis(promptValue, button.dataset.emphasis);
    };
  });
}

function renderField(field, value) {
  const selectedValues = ensureArray(value);
  const collection = field.options || field.colors || [];
  const isImageCard = field.type === 'shape-modal';
  const isSwatch = field.type === 'color-swatch';
  const optionsHtml = collection.map((option) => {
    const selected = selectedValues.includes(option.id);
    if (isSwatch) return renderSwatch(option, selected);
    if (isImageCard) return renderImageCard(option, selected);
    return `<button class="option-button ${selected ? 'is-selected' : ''}" data-option-id="${option.id}">${option.label}</button>`;
  }).join('');
  return `<div class="${isSwatch ? 'swatch-grid' : 'option-grid'}" data-field-id="${field.id}" data-multi="${field.type === 'multi-select' || field.multiSelect ? 'true' : 'false'}">${optionsHtml}</div>`;
}

export function renderForm(container) {
  const state = getState();
  const dummy = state.dummies[state.activeDummyIndex];
  const categories = state.schema.categories.filter((category) => category.id !== 'quality' && category.id !== 'multi_dummy');
  const routeMap = ['identity', 'physique', 'bust', 'lower_body', 'nsfw_body', 'futa', 'face', 'hair', 'makeup', 'clothing', 'location', 'lighting', 'camera', 'posing', 'actions'];
  const activeKey = state.app.currentCategory || 'identity';
  const activeCategoryId = routeMap.includes(activeKey) ? activeKey : 'identity';
  const visible = categories.filter((category) => {
    if (category.id === 'futa') return dummy.fields.futa_enabled === 'on' || state.characterType === 'futa';
    return true;
  });
  const category = visible.find((item) => item.id === activeCategoryId) || visible[0];

  container.innerHTML = `
    <div class="section sticky-bar"><div class="page-title" style="text-align:center;">${category.label}</div></div>
    ${category.fields.map((field) => renderAccordion({
      title: field.label,
      body: renderField(field, dummy.fields[field.id]),
      locked: dummy.lockedFields.includes(field.id),
      open: false,
    })).join('')}
  `;

  bindAccordions(container, {
    onToggleLock: (event) => {
      event.stopPropagation();
      const header = event.target.closest('.accordion');
      const heading = header.querySelector('[data-field-id]');
      if (heading) toggleLockField(heading.dataset.fieldId);
    },
  });

  category.fields.forEach((field) => {
    const fieldNode = container.querySelector(`[data-field-id="${field.id}"]`);
    if (!fieldNode) return;
    fieldNode.querySelectorAll('[data-option-id]').forEach((button) => {
      const optionId = button.dataset.optionId;
      button.onclick = () => {
        const current = dummy.fields[field.id];
        if (field.type === 'multi-select' || field.multiSelect) {
          const values = ensureArray(current);
          const next = values.includes(optionId) ? values.filter((value) => value !== optionId) : [...values, optionId];
          updateField(field.id, next);
        } else {
          updateField(field.id, current === optionId ? null : optionId);
        }
      };
      button.oncontextmenu = (event) => {
        event.preventDefault();
        const option = (field.options || field.colors || []).find((item) => item.id === optionId);
        detailModal(field, option);
      };
    });
  });
}
