function drop(token, reason) {
  token.status = 'dropped';
  token.resolution = reason;
}

export function resolveTokens(tokens, rules) {
  const resolved = tokens.map((token) => ({ ...token }));

  const byDomain = new Map();
  resolved.forEach((token) => {
    if (!byDomain.has(token.domain)) byDomain.set(token.domain, []);
    byDomain.get(token.domain).push(token);
  });

  for (const [domain, list] of byDomain.entries()) {
    if (list.length > 1 && !domain.endsWith('.style') && !domain.endsWith('.detail') && !domain.endsWith('.state') && !domain.includes('effects') && !domain.includes('color')) {
      list.slice(0, -1).forEach((token) => drop(token, 'single-select dominance'));
    }
  }

  const present = (needle) => resolved.find((token) => token.status !== 'dropped' && token.canonicalValue.includes(needle));
  if (present('no makeup')) {
    resolved.forEach((token) => {
      if (token.domain.startsWith('makeup.') && token.domain !== 'makeup.foundation') drop(token, 'no makeup conflict');
    });
  }
  if (present('bare lips')) {
    resolved.forEach((token) => {
      if (token.domain === 'makeup.lips.color') drop(token, 'bare lips conflict');
    });
  }
  const completeOutfit = resolved.find((token) => token.domain === 'clothing.complete' && token.status !== 'dropped');
  if (completeOutfit) {
    resolved.forEach((token) => {
      if (token.domain.startsWith('clothing.upper.') || token.domain.startsWith('clothing.lower.')) drop(token, 'complete outfit conflict');
      if (completeOutfit.canonicalValue === 'nude' && ['clothing.legwear', 'clothing.footwear'].includes(token.domain)) drop(token, 'nude conflict');
      if (completeOutfit.canonicalValue === 'nude' && token.domain === 'clothing.accessories') drop(token, 'nude accessories conflict');
    });
  }
  if (present('wet skin') && present('dewy skin')) {
    resolved.forEach((token) => {
      if (token.canonicalValue === 'dewy skin') drop(token, 'redundancy wet skin > dewy skin');
    });
  }
  if (present('graphic eyeliner') && present('eyeliner')) {
    resolved.forEach((token) => {
      if (token.canonicalValue === 'eyeliner') drop(token, 'redundancy graphic eyeliner > eyeliner');
    });
  }
  if (present('glowing skin') && present('highlighter')) {
    resolved.forEach((token) => {
      if (token.canonicalValue === 'highlighter') drop(token, 'redundancy glowing skin > highlighter');
    });
  }
  if ((present('freckles') || present('scars') || present('stretch marks') || present('visible veins')) && present('smooth flawless skin')) {
    resolved.forEach((token) => {
      if (token.canonicalValue === 'smooth flawless skin') drop(token, 'contradictory surface logic');
    });
  }
  if ((present('spread open pussy') || present('gaping wide open pussy')) && present('closed tight pussy')) {
    resolved.forEach((token) => {
      if (token.canonicalValue === 'closed tight pussy') drop(token, 'contradictory genital logic');
    });
  }
  if ((present('fully erect throbbing cock') || present('throbbing hard cock')) && present('flaccid soft cock')) {
    resolved.forEach((token) => {
      if (token.canonicalValue === 'flaccid soft cock') drop(token, 'contradictory futa logic');
    });
  }
  if (present('huge breasts')) {
    resolved.forEach((token) => {
      if (token.canonicalValue === 'large breasts') drop(token, 'dominance huge > large');
    });
  }

  resolved.forEach((token) => {
    if (token.isDuplicate) drop(token, 'deduplication');
    if (token.emphasisLevel === 'high') {
      token.finalPromptValue = token.rewrittenPromptValue;
      token.status = token.status === 'dropped' ? token.status : 'rewritten';
    }
  });

  return resolved;
}
