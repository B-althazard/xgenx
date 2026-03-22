import { getState, setCharacterType, setActiveDummy, addDummy } from '../store.js';
import { renderCharacterTypeToggle } from '../components/characterTypeToggle.js';
import { renderWordCounter } from '../components/wordCounter.js';
import { renderDummyTabs } from '../components/dummyTabs.js';
import { renderForm } from '../components/formRenderer.js';
import { renderPrompter } from '../modules/prompter.js';

export function renderCreationKit(container) {
  const state = getState();
  const totalFields = state.schema.categories.filter((category) => category.id !== 'quality' && category.id !== 'multi_dummy').reduce((sum, category) => sum + category.fields.length, 0);
  const activeFields = Object.values(state.dummies[state.activeDummyIndex].fields || {}).filter((value) => Array.isArray(value) ? value.length : value != null && value !== '').length;

  container.innerHTML = `
    ${renderWordCounter(state.promptResult, activeFields, totalFields)}
    ${renderCharacterTypeToggle(state.characterType)}
    ${renderDummyTabs(state.dummies, state.activeDummyIndex)}
    <div class="desktop-shell">
      <div>
        <div id="creation-kit-form"></div>
      </div>
      <aside class="desktop-sticky">
        ${renderPrompter(state.promptResult, activeFields, totalFields)}
      </aside>
    </div>
  `;
  renderForm(container.querySelector('#creation-kit-form'));
  container.querySelectorAll('[data-character-type]').forEach((button) => {
    button.onclick = () => setCharacterType(button.dataset.characterType);
  });
  container.querySelectorAll('[data-dummy-index]').forEach((button) => {
    button.onclick = () => setActiveDummy(Number(button.dataset.dummyIndex));
  });
  const add = container.querySelector('[data-add-dummy]');
  if (add) add.onclick = () => addDummy();
}
