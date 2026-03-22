export function renderCharacterTypeToggle(currentType) {
  return `
    <div class="section sticky-bar">
      <div class="segment">
        <button class="tab ${currentType === 'female' ? 'is-active' : ''}" data-character-type="female">♀ Female</button>
        <button class="tab ${currentType === 'futa' ? 'is-active' : ''}" data-character-type="futa">⚧ Futa / Futanari</button>
      </div>
    </div>
  `;
}
