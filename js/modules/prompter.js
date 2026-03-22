export function renderPrompter(promptResult, activeFields, totalFields) {
  const diagnostics = promptResult?.diagnostics || {};
  return `
    <section class="prompt-panel">
      <div class="prompt-panel__title">Prompt Strength</div>
      <div class="word-counter-bar"><div class="word-counter-fill" style="width:${Math.round((activeFields / Math.max(totalFields, 1)) * 100)}%;background:var(--state-success)"></div></div>
      <div class="toolbar" style="justify-content:space-between;margin-bottom:12px;">
        <span>${activeFields} / ${totalFields} fields</span>
        <span>${diagnostics.wordCount || 0} words</span>
      </div>
      <div class="prompt-panel__title">Positive</div>
      <div class="text-prompt">${promptResult?.positivePrompt || 'Start selecting fields to build your prompt.'}</div>
      <div class="prompt-panel__title" style="margin-top:12px;">Negative</div>
      <div class="text-negative">${promptResult?.negativePrompt || '(empty - mode: none)'}</div>
    </section>
  `;
}
