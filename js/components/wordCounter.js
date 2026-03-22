export function renderWordCounter(promptResult, activeFields, totalFields) {
  const words = promptResult?.diagnostics?.wordCount || 0;
  const pct = Math.min(100, Math.round((words / 140) * 100));
  const color = words <= 80 ? 'var(--state-success)' : words <= 110 ? 'var(--state-warning)' : 'var(--state-error)';
  const strength = Math.round((activeFields / Math.max(totalFields, 1)) * 100);
  return `
    <div class="sticky-bar">
      <div class="word-counter-bar"><div class="word-counter-fill" style="width:${pct}%;background:${color}"></div></div>
      <div class="toolbar" style="justify-content:space-between;">
        <strong>${words} words</strong>
        <span class="muted">${activeFields} / ${totalFields} fields • ${strength}% strength</span>
      </div>
    </div>
  `;
}
