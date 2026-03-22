function moveEmphasisEarlier(items) {
  const strong = items.filter((item) => item.emphasisLevel === 'high');
  const rest = items.filter((item) => item.emphasisLevel !== 'high');
  return [...strong, ...rest];
}

function mergeIdentity(values) {
  const ethnicity = values.find((item) => item.domain === 'identity.ethnicity');
  const age = values.find((item) => item.domain === 'identity.age');
  if (ethnicity && age) {
    const ethText = ethnicity.finalPromptValue.replace(/ woman$/, '');
    return [`${ethText} ${age.finalPromptValue}`];
  }
  return values.map((item) => item.finalPromptValue);
}

function mergeHair(values) {
  const colors = values.filter((item) => item.domain === 'hair.color').map((item) => item.finalPromptValue.replace(/ hair$/, ''));
  const length = values.find((item) => item.domain === 'hair.length')?.finalPromptValue || '';
  const styles = values.filter((item) => item.domain === 'hair.style').map((item) => item.finalPromptValue.replace(/ hair$/, ''));
  const merged = [colors.join(' and '), length, ...styles].filter(Boolean).join(', ');
  return merged ? [merged] : [];
}

function mergeEyes(values) {
  const shape = values.find((item) => item.domain === 'face.eyes.shape')?.finalPromptValue;
  const color = values.find((item) => item.domain === 'face.eyes.color')?.finalPromptValue;
  return [shape, color].filter(Boolean).length ? [[shape, color].filter(Boolean).join(', ')] : [];
}

function mergeClothing(prefix, values) {
  const color = values.find((item) => item.domain === `${prefix}.color`)?.finalPromptValue;
  const type = values.find((item) => item.domain === `${prefix}.type`)?.finalPromptValue;
  const styles = values.filter((item) => item.domain === `${prefix}.style`).map((item) => item.finalPromptValue);
  const merged = [color, ...styles, type].filter(Boolean).join(' ');
  return merged ? [merged] : [];
}

export function buildBlocks(tokens, rules, settings) {
  const kept = tokens.filter((token) => token.status !== 'dropped');
  const groupMap = {
    style: [], identity: [], body: [], face: [], hair: [], makeup: [], clothing: [], scene: [], lighting: [], camera: [], pose: [], multi: [],
  };
  kept.forEach((token) => {
    const domain = token.domain;
    if (domain.startsWith('identity.')) groupMap.identity.push(token);
    else if (domain.startsWith('body.')) groupMap.body.push(token);
    else if (domain.startsWith('face.')) groupMap.face.push(token);
    else if (domain.startsWith('hair.')) groupMap.hair.push(token);
    else if (domain.startsWith('makeup.')) groupMap.makeup.push(token);
    else if (domain.startsWith('clothing.')) groupMap.clothing.push(token);
    else if (domain.startsWith('scene.')) groupMap.scene.push(token);
    else if (domain.startsWith('lighting.')) groupMap.lighting.push(token);
    else if (domain.startsWith('camera.')) groupMap.camera.push(token);
    else if (domain.startsWith('pose.') || domain.startsWith('actions.')) groupMap.pose.push(token);
    else if (domain.startsWith('multi.')) groupMap.multi.push(token);
  });

  const opener = {
    studio: 'professional studio photograph, photorealistic photography, RAW photo',
    social: 'candid amateur photograph, posted on social media, photorealistic photography, RAW photo',
    editorial: 'editorial fashion photograph, photorealistic photography, RAW photo',
    auto: 'photorealistic photography, RAW photo',
  };
  const styleText = opener[settings.realismMode] || opener.auto;

  return [
    { id: 'style', text: styleText },
    { id: 'identity', text: mergeIdentity(moveEmphasisEarlier(groupMap.identity)).join(', ') },
    { id: 'body', text: moveEmphasisEarlier(groupMap.body).map((item) => item.finalPromptValue).join(', ') },
    { id: 'face', text: [...mergeEyes(groupMap.face), ...moveEmphasisEarlier(groupMap.face).filter((item) => !['face.eyes.shape', 'face.eyes.color'].includes(item.domain)).map((item) => item.finalPromptValue)].filter(Boolean).join(', ') },
    { id: 'hair', text: mergeHair(moveEmphasisEarlier(groupMap.hair)).join(', ') },
    { id: 'makeup', text: moveEmphasisEarlier(groupMap.makeup).map((item) => item.finalPromptValue).join(', ') },
    { id: 'clothing', text: [
      groupMap.clothing.find((item) => item.domain === 'clothing.complete')?.finalPromptValue,
      ...mergeClothing('clothing.upper', groupMap.clothing),
      ...mergeClothing('clothing.lower', groupMap.clothing),
      ...groupMap.clothing.filter((item) => ['clothing.legwear', 'clothing.footwear', 'clothing.accessories'].includes(item.domain)).map((item) => item.finalPromptValue),
    ].filter(Boolean).join(', ') },
    { id: 'scene', text: moveEmphasisEarlier(groupMap.scene).map((item) => item.finalPromptValue).join(', ') },
    { id: 'lighting', text: moveEmphasisEarlier(groupMap.lighting).map((item) => item.finalPromptValue).join(', ') },
    { id: 'camera', text: moveEmphasisEarlier(groupMap.camera).map((item) => item.finalPromptValue).join(', ') },
    { id: 'pose', text: moveEmphasisEarlier(groupMap.pose).map((item) => item.finalPromptValue).join(', ') },
    { id: 'multi', text: moveEmphasisEarlier(groupMap.multi).map((item) => item.finalPromptValue).join(', ') },
  ].filter((block) => block.text);
}
