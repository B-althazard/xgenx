import { getState, resetActiveDummy, updateField } from '../store.js';

function randomChoice(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function randomizeCurrentDummy() {
  const state = getState();
  const dummy = state.dummies[state.activeDummyIndex];
  state.schema.categories.forEach((category) => {
    category.fields.forEach((field) => {
      if (dummy.lockedFields.includes(field.id)) return;
      const items = field.options || field.colors || [];
      if (!items.length) return;
      if (field.type === 'multi-select' || field.multiSelect) {
        const count = Math.floor(Math.random() * Math.min(3, items.length + 1));
        const selected = [...items].sort(() => Math.random() - 0.5).slice(0, count).map((item) => item.id);
        updateField(field.id, selected);
      } else {
        const next = Math.random() < 0.2 ? null : randomChoice(items).id;
        updateField(field.id, next);
      }
    });
  });
}

export function getFabActions() {
  return [
    { id: 'reset', label: 'Reset All', action: () => resetActiveDummy() },
    { id: 'randomize', label: 'Randomize', action: () => randomizeCurrentDummy() },
    { id: 'home', label: 'Home', action: () => { window.location.hash = '#home'; } },
    { id: 'create', label: 'CK', action: () => { window.location.hash = '#creation-kit'; } },
    { id: 'xgen', label: 'xGEN', action: () => { window.location.hash = '#xgen'; } },
  ];
}
