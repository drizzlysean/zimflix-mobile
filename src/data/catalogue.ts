export type InterestOption = {
  id: string;
  label: string;
  description: string;
  icon: string;
  accent: string;
};

export const INTERESTS: InterestOption[] = [
  {
    id: 'film',
    label: 'Film & series',
    description: 'Zimbabwean and African storytelling',
    icon: 'film-outline',
    accent: '#D71920',
  },
  {
    id: 'study',
    label: 'Study',
    description: 'ZIMSEC and Cambridge pathways',
    icon: 'school-outline',
    accent: '#D4AF37',
  },
  {
    id: 'music',
    label: 'Music',
    description: 'Artists, tracks and music videos',
    icon: 'musical-notes-outline',
    accent: '#75F044',
  },
  {
    id: 'podcasts',
    label: 'Podcasts',
    description: 'Voices, interviews and audio stories',
    icon: 'mic-outline',
    accent: '#FFD21F',
  },
  {
    id: 'sport',
    label: 'Sport',
    description: 'Highlights, replays and analysis',
    icon: 'football-outline',
    accent: '#319208',
  },
  {
    id: 'market',
    label: 'Market',
    description: 'Verified Zimbabwean sellers',
    icon: 'bag-handle-outline',
    accent: '#D4AF37',
  },
  {
    id: 'shorts',
    label: 'Shorts',
    description: 'Short-form video from creators',
    icon: 'play-circle-outline',
    accent: '#D71920',
  },
  {
    id: 'creator',
    label: 'Creator tools',
    description: 'Uploads, content and analytics',
    icon: 'sparkles-outline',
    accent: '#A8C3B0',
  },
];

export type DestinationShortcut = {
  id: string;
  label: string;
  description: string;
  href: string;
  icon: string;
  accent: string;
  badge?: string;
};

export const DESTINATIONS: DestinationShortcut[] = [
  {
    id: 'play',
    label: 'Play',
    description: 'Films & series',
    href: '/(app)/play',
    icon: 'play-circle-outline',
    accent: '#D71920',
  },
  {
    id: 'music',
    label: 'Music',
    description: 'Tracks & videos',
    href: '/(app)/music',
    icon: 'musical-notes-outline',
    accent: '#75F044',
  },
  {
    id: 'voices',
    label: 'Voices',
    description: 'Podcasts & audio',
    href: '/(app)/voices',
    icon: 'mic-outline',
    accent: '#FFD21F',
  },
  {
    id: 'sports',
    label: 'Sports',
    description: 'Highlight reels',
    href: '/(app)/sports',
    icon: 'football-outline',
    accent: '#319208',
    badge: 'Recorded',
  },
  {
    id: 'study',
    label: 'Study',
    description: 'ZIMSEC & Cambridge',
    href: '/(app)/(tabs)/study',
    icon: 'school-outline',
    accent: '#D4AF37',
  },
  {
    id: 'market',
    label: 'Market',
    description: 'Verified sellers',
    href: '/(app)/market',
    icon: 'bag-handle-outline',
    accent: '#F6E7A8',
  },
];

export type CatalogueCategory = {
  id: string;
  label: string;
  icon: string;
  accent?: string;
};

export const PLAY_GENRES: CatalogueCategory[] = [
  { id: 'drama', label: 'Drama', icon: 'ribbon-outline' },
  { id: 'comedy', label: 'Comedy', icon: 'happy-outline' },
  { id: 'documentary', label: 'Documentary', icon: 'earth-outline' },
  { id: 'thriller', label: 'Thriller', icon: 'flash-outline' },
  { id: 'romance', label: 'Romance', icon: 'heart-outline' },
  { id: 'family', label: 'Family', icon: 'people-outline' },
  { id: 'action', label: 'Action', icon: 'flame-outline' },
  { id: 'culture', label: 'Culture', icon: 'color-palette-outline' },
];

export const MUSIC_GENRES: CatalogueCategory[] = [
  { id: 'sungura', label: 'Sungura', icon: 'musical-note-outline', accent: '#D4AF37' },
  { id: 'chimurenga', label: 'Chimurenga', icon: 'leaf-outline', accent: '#319208' },
  { id: 'afro-pop', label: 'Afro-pop', icon: 'sparkles-outline', accent: '#75F044' },
  { id: 'hip-hop', label: 'Hip-hop', icon: 'mic-outline', accent: '#D71920' },
  { id: 'gospel', label: 'Gospel', icon: 'sunny-outline', accent: '#FFD21F' },
  { id: 'amapiano', label: 'Amapiano', icon: 'pulse-outline', accent: '#A8C3B0' },
  { id: 'jazz', label: 'Jazz', icon: 'wine-outline', accent: '#D4AF37' },
  { id: 'traditional', label: 'Traditional', icon: 'bonfire-outline', accent: '#319208' },
];

export const VOICE_CATEGORIES: CatalogueCategory[] = [
  { id: 'culture', label: 'Culture', icon: 'color-palette-outline' },
  { id: 'business', label: 'Business', icon: 'briefcase-outline' },
  { id: 'education', label: 'Education', icon: 'school-outline' },
  { id: 'sport', label: 'Sport', icon: 'football-outline' },
  { id: 'health', label: 'Health', icon: 'fitness-outline' },
  { id: 'technology', label: 'Technology', icon: 'hardware-chip-outline' },
];

export const SPORTS_CATEGORIES: CatalogueCategory[] = [
  { id: 'highlights', label: 'Highlights', icon: 'play-outline', accent: '#75F044' },
  { id: 'replays', label: 'Match replays', icon: 'repeat-outline', accent: '#D4AF37' },
  { id: 'interviews', label: 'Interviews', icon: 'mic-outline', accent: '#D71920' },
  { id: 'analysis', label: 'Analysis', icon: 'analytics-outline', accent: '#FFD21F' },
  { id: 'documentaries', label: 'Documentaries', icon: 'film-outline', accent: '#319208' },
];

export const MARKET_CATEGORIES: CatalogueCategory[] = [
  { id: 'home', label: 'Home & living', icon: 'home-outline' },
  { id: 'fashion', label: 'Fashion', icon: 'shirt-outline' },
  { id: 'food', label: 'Food & drink', icon: 'restaurant-outline' },
  { id: 'beauty', label: 'Beauty', icon: 'flower-outline' },
  { id: 'agriculture', label: 'Agriculture', icon: 'leaf-outline' },
  { id: 'technology', label: 'Technology', icon: 'hardware-chip-outline' },
  { id: 'art', label: 'Art & craft', icon: 'color-palette-outline' },
  { id: 'services', label: 'Services', icon: 'construct-outline' },
];

export const CONTENT_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'movie', label: 'Films' },
  { id: 'series', label: 'Series' },
  { id: 'music', label: 'Music' },
  { id: 'podcast', label: 'Podcasts' },
  { id: 'sport', label: 'Sport' },
  { id: 'study', label: 'Study' },
  { id: 'product', label: 'Market' },
] as const;
