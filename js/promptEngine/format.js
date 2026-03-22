export function formatPositivePrompt(blocks, rules) {
  const separator = rules.formatting?.separator || ', ';
  let prompt = blocks.map((block) => block.text).filter(Boolean).join(separator);
  let words = prompt.trim().split(/\s+/).filter(Boolean);
  if (words.length > (rules.lengthBudget?.softMaxWords || 110)) {
    words = words.slice(0, rules.lengthBudget?.hardMaxWords || 140);
    prompt = words.join(' ');
  }
  return prompt;
}
