// HabitFlow Theme System
// Cream background, Lavender accents, Sage green progress, White cards, Charcoal text

export const lightTheme = {
  isDark: false,
  background: '#FAF7F2',
  cardBackground: '#FFFFFF',
  cardBackgroundSubtle: '#F4EFEA',
  
  // Accents
  lavender: '#7E69AB',
  lavenderLight: '#EDE8F5',
  lavenderDark: '#5E4A8A',
  
  // Progress & Success
  sage: '#5E9C76',
  sageLight: '#E5F1EB',
  sageDark: '#437657',
  
  // Text colors
  textPrimary: '#232326',
  textSecondary: '#6E6D7A',
  textMuted: '#9B9AA5',
  textInverse: '#FFFFFF',
  onAccent: '#FFFFFF',
  
  // UI Elements
  border: '#E8E3DC',
  borderLight: '#F0ECE6',
  divider: '#EFEAE3',
  inputBackground: '#F7F4EF',
  
  // Status Colors
  warning: '#E29547',
  warningLight: '#FDF1E6',
  danger: '#DF5753',
  dangerLight: '#FDECEC',
  info: '#4B88BE',
  infoLight: '#E8F2FA',

  // Tab bar
  tabBarBackground: '#FFFFFF',
  tabBarActive: '#7E69AB',
  tabBarInactive: '#9695A2',
  tabBarBorder: '#EBE6DF',
};

export const darkTheme = {
  isDark: true,
  background: '#13131A',
  cardBackground: '#1C1C26',
  cardBackgroundSubtle: '#252533',
  
  // Accents
  lavender: '#9F8DE3',
  lavenderLight: '#2C2740',
  lavenderDark: '#C1B2F2',
  
  // Progress & Success
  sage: '#6DB889',
  sageLight: '#1E3326',
  sageDark: '#8CD4A6',
  
  // Text colors
  textPrimary: '#F6F5FA',
  textSecondary: '#A5A4B5',
  textMuted: '#6D6C7E',
  textInverse: '#13131A',
  onAccent: '#FFFFFF',
  
  // UI Elements
  border: '#2A2A38',
  borderLight: '#323244',
  divider: '#262635',
  inputBackground: '#252533',
  
  // Status Colors
  warning: '#F5A75B',
  warningLight: '#382A1B',
  danger: '#EF6A66',
  dangerLight: '#3D1F20',
  info: '#64A5E3',
  infoLight: '#1C2938',

  // Tab bar
  tabBarBackground: '#181822',
  tabBarActive: '#9F8DE3',
  tabBarInactive: '#6D6C7E',
  tabBarBorder: '#2A2A38',
};

export const HABIT_CATEGORIES = [
  { id: 'Health', name: 'Health', icon: 'heart', color: '#5E9C76', bgLight: '#E5F1EB' },
  { id: 'Fitness', name: 'Fitness', icon: 'barbell', color: '#DF5753', bgLight: '#FDECEC' },
  { id: 'Learning', name: 'Learning', icon: 'book', color: '#4B88BE', bgLight: '#E8F2FA' },
  { id: 'Productivity', name: 'Productivity', icon: 'flash', color: '#E29547', bgLight: '#FDF1E6' },
  { id: 'Personal Growth', name: 'Personal Growth', icon: 'leaf', color: '#7E69AB', bgLight: '#EDE8F5' },
  { id: 'Lifestyle', name: 'Lifestyle', icon: 'sunny', color: '#38A3A5', bgLight: '#E3F5F5' },
];

export const HABIT_COLORS = [
  '#7E69AB', // Lavender
  '#5E9C76', // Sage Green
  '#DF5753', // Coral
  '#E29547', // Warm Amber
  '#4B88BE', // Sky Blue
  '#38A3A5', // Teal
  '#9B5DE5', // Purple
  '#F15BB5', // Rose
  '#00BBF9', // Cyan
  '#00F5D4', // Mint
  '#588157', // Forest
  '#6C757D', // Slate
  '#D4AF37', // Royal Gold
  '#F4A261', // Sunset Peach
  '#E63946', // Crimson Ruby
  '#FF6B9D', // Blossom Pink
  '#6366F1', // Indigo
  '#3A5A98', // Cobalt Blue
  '#10B981', // Emerald
  '#84CC16', // Lime Leaf
  '#F59E0B', // Marigold
  '#A47148', // Warm Mocha
  '#8D5B8B', // Plum
  '#14B8A6', // Aqua Jade
];

export const HABIT_ICONS = [
  'water-outline',
  'walk-outline',
  'bicycle-outline',
  'barbell-outline',
  'fitness-outline',
  'bed-outline',
  'restaurant-outline',
  'book-outline',
  'pencil-outline',
  'bulb-outline',
  'code-slash-outline',
  'laptop-outline',
  'briefcase-outline',
  'calendar-outline',
  'time-outline',
  'alarm-outline',
  'leaf-outline',
  'heart-outline',
  'medkit-outline',
  'sparkles-outline',
  'musical-notes-outline',
  'brush-outline',
  'happy-outline',
  'trophy-outline',
];

export const AVATAR_OPTIONS = [
  '🌱', '🌿', '🦁', '🦉', '🚀', '⭐', '⚡', '🎯', 
  '🧘‍♂️', '🏃‍♀️', '🎨', '📚', '☕', '🌟', '💎', '🔥'
];
