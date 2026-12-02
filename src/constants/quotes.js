// Curated 45-Day Offline Motivational Quotes & 5-Scene Stories for HabitFlow
import { getStorySceneImages } from './storyImages';

const SCENE_ACCENTS = ['#E29547', '#5E9C76', '#4B88BE', '#D4AF37', '#7E69AB'];
const FALLBACK_BADGE_KEYS = [
  'scene1Label',
  'scene2Label',
  'scene3Label',
  'scene4Label',
  'scene5Label',
];

export const MOTIVATIONAL_QUOTES = [
  { author: 'Will Durant', theme: 'Excellence', accent: '#E29547' },
  { author: 'Robin Sharma', theme: 'Growth', accent: '#5E9C76' },
  { author: 'James Clear', theme: 'Systems', accent: '#38A3A5' },
  { author: 'Mike Murdock', theme: 'Routine', accent: '#7E69AB' },
  { author: 'James Clear', theme: 'Compound', accent: '#5E9C76' },
  { author: 'Robert Collier', theme: 'Momentum', accent: '#E29547' },
  { author: 'Pablo Picasso', theme: 'Action', accent: '#38A3A5' },
  { author: 'Tony Robbins', theme: 'Consistency', accent: '#7E69AB' },
  { author: 'Confucius', theme: 'Persistence', accent: '#E29547' },
  { author: 'Jack Canfield', theme: 'Future', accent: '#5E9C76' },
  { author: 'James Clear', theme: 'Identity', accent: '#38A3A5' },
  { author: 'Abraham Lincoln', theme: 'Discipline', accent: '#7E69AB' },
  { author: 'Thich Nhat Hanh', theme: 'Calm', accent: '#5E9C76' },
  { author: 'Margaret Fuller', theme: 'Learning', accent: '#4B88BE' },
  { author: 'Jim Rohn', theme: 'Vitality', accent: '#E29547' },
  { author: 'Bruce Lee', theme: 'Focus', accent: '#38A3A5' },
  { author: 'Mark Twain', theme: 'Purpose', accent: '#7E69AB' },
  { author: 'Leo Tolstoy', theme: 'Patience', accent: '#4B88BE' },
  { author: 'Melody Beattie', theme: 'Gratitude', accent: '#D4AF37' },
  { author: 'Dalai Lama', theme: 'Balance', accent: '#5E9C76' },
  { author: 'Lao Tzu', theme: 'Vitality', accent: '#E29547' },
  { author: 'Mahatma Gandhi', theme: 'Vitality', accent: '#5E9C76' },
  { author: 'Benjamin Franklin', theme: 'Focus', accent: '#38A3A5' },
  { author: 'Nelson Mandela', theme: 'Persistence', accent: '#7E69AB' },
  { author: 'Marcus Aurelius', theme: 'Calm', accent: '#4B88BE' },
  { author: 'Benjamin Franklin', theme: 'Routine', accent: '#E29547' },
  { author: 'Albert Einstein', theme: 'Learning', accent: '#38A3A5' },
  { author: 'Aristotle', theme: 'Balance', accent: '#5E9C76' },
  { author: 'William H. McRaven', theme: 'Systems', accent: '#7E69AB' },
  { author: 'Oprah Winfrey', theme: 'Gratitude', accent: '#D4AF37' },
  { author: 'Virgil', theme: 'Vitality', accent: '#5E9C76' },
  { author: 'Theodore Roosevelt', theme: 'Action', accent: '#E29547' },
  { author: 'Swami Vivekananda', theme: 'Patience', accent: '#4B88BE' },
  { author: 'Jim Rohn', theme: 'Discipline', accent: '#7E69AB' },
  { author: 'Helen Keller', theme: 'Purpose', accent: '#38A3A5' },
  { author: 'Ralph Waldo Emerson', theme: 'Calm', accent: '#5E9C76' },
  { author: 'Mahatma Gandhi', theme: 'Learning', accent: '#4B88BE' },
  { author: 'J. W. von Goethe', theme: 'Momentum', accent: '#E29547' },
  { author: 'Og Mandino', theme: 'Consistency', accent: '#7E69AB' },
  { author: 'B.J. Fogg', theme: 'Focus', accent: '#38A3A5' },
  { author: 'Naval Ravikant', theme: 'Compound', accent: '#D4AF37' },
  { author: 'Epictetus', theme: 'Identity', accent: '#7E69AB' },
  { author: 'A.P.J. Abdul Kalam', theme: 'Persistence', accent: '#E29547' },
  { author: 'Peter Drucker', theme: 'Future', accent: '#5E9C76' },
  { author: 'Thiruvalluvar', theme: 'Growth', accent: '#38A3A5' },
];

export const STORY_SCENES = getStorySceneImages(0).map((image, idx) => ({
  key: `s${idx + 1}`,
  badgeKey: `b${idx + 1}`,
  fallbackBadgeKey: FALLBACK_BADGE_KEYS[idx],
  image,
  accent: SCENE_ACCENTS[idx],
}));

function getLocalDayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Continuous local calendar epoch day modulo total story count (45).
 * Avoids year-boundary resets on Jan 1 and never repeats within the 45-day cycle.
 */
function getTodayIndex(date = new Date()) {
  const epochDays = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
  const count = MOTIVATIONAL_QUOTES.length;
  return ((epochDays % count) + count) % count;
}

export function getDailyInspiration(date = new Date()) {
  const quoteIndex = getTodayIndex(date);
  const quoteMeta = MOTIVATIONAL_QUOTES[quoteIndex];
  const sceneImages = getStorySceneImages(quoteIndex);
  const scenes = sceneImages.map((image, idx) => ({
    key: `s${idx + 1}`,
    badgeKey: `b${idx + 1}`,
    fallbackBadgeKey: FALLBACK_BADGE_KEYS[idx],
    image,
    accent: SCENE_ACCENTS[idx],
  }));

  return {
    dayKey: getLocalDayKey(date),
    quoteIndex,
    ...quoteMeta,
    scenes,
  };
}
