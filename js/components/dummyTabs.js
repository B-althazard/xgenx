export function renderDummyTabs(dummies, activeIndex) {
  return `
    <div class="section dummy-tab-bar dummy-tab-bar--sticky">
      ${dummies.map((dummy, index) => `<button class="tab ${index === activeIndex ? 'is-active' : ''}" data-dummy-index="${index}" data-dummy-tab="${index}">${dummy.name}</button>`).join('')}
      ${dummies.length < 3 ? '<button class="tab" data-add-dummy>+ Add</button>' : ''}
    </div>
  `;
}
