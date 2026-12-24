export function isThemeColor(value) {
  return typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);
}

function channels(hex) {
  return [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16));
}

function blend(from, to, fraction) {
  const target = channels(to);
  return '#' + channels(from).map((channel, index) =>
    Math.round(channel + (target[index] - channel) * fraction).toString(16).padStart(2, '0')
  ).join('');
}

function luminance(hex) {
  const [r, g, b] = channels(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(first, second) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function buildPremiumTheme(base, seed) {
  const { isDark } = base;
  const background = blend(base.background, seed, isDark ? 0.07 : 0.04);
  const cardBackground = blend(base.cardBackground, seed, isDark ? 0.07 : 0.03);
  const cardBackgroundSubtle = blend(base.cardBackgroundSubtle, seed, 0.05);
  const lavenderLight = blend(cardBackground, seed, 0.15);
  const tabBarBackground = blend(base.tabBarBackground, seed, 0.05);
  const surfaces = [background, cardBackground, cardBackgroundSubtle, lavenderLight, tabBarBackground];
  const toward = isDark ? '#FFFFFF' : '#000000';
  let lavender = seed;

  for (let step = 0; step <= 20; step += 1) {
    lavender = blend(seed, toward, step / 20);
    if (surfaces.every((surface) => contrast(lavender, surface) >= 5.1)) break;
  }

  return {
    ...base,
    background,
    cardBackground,
    cardBackgroundSubtle,
    lavender,
    lavenderLight,
    lavenderDark: blend(lavender, toward, 0.2),
    tabBarBackground,
    tabBarActive: lavender,
    onAccent: contrast(lavender, '#FFFFFF') >= 4.5 ? '#FFFFFF' : '#000000',
    textMuted: base.textSecondary,
  };
}

export function extractPhotoColor(rgba) {
  const buckets = new Map();
  for (let index = 0; index + 3 < rgba.length; index += 4) {
    const r = rgba[index];
    const g = rgba[index + 1];
    const b = rgba[index + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const bucket = (r >> 5) * 64 + (g >> 5) * 8 + (b >> 5);
    // Favor colorful pixels, with a fallback for monochrome photos.
    const weight = 0.12 + (max - min) / 255;
    const sample = buckets.get(bucket) ?? { r: 0, g: 0, b: 0, count: 0, score: 0 };
    sample.r += r;
    sample.g += g;
    sample.b += b;
    sample.count += 1;
    sample.score += weight;
    buckets.set(bucket, sample);
  }

  let best;
  for (const sample of buckets.values()) {
    if (!best || sample.score > best.score) best = sample;
  }
  if (!best) throw new Error('Photo contained no pixels');
  return '#' + [best.r, best.g, best.b].map((sum) =>
    Math.round(sum / best.count).toString(16).padStart(2, '0')
  ).join('');
}
