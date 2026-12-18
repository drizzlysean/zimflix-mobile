export type Language = 'en' | 'sn' | 'nd';
export type ThemeMode = 'system' | 'light' | 'dark';
export type PlaybackQuality = 'auto' | 'data-saver' | 'high';
export type VideoRate = 0.5 | 0.75 | 1 | 1.25 | 1.5 | 2;

export type LocalProfile = {
  displayName: string;
  avatarUri?: string;
  interests: string[];
  completedAt?: string;
};

/** Entertainment vs Study experience (one account, switchable; see Phase 3). */
export type ExperienceMode = 'entertainment' | 'study';

export type StudentProfile = {
  curriculumId?: 'zimsec' | 'cambridge';
  qualificationId?: string;
  subjectIds: string[];
  schoolName?: string;
  /** Free-form study preferences (e.g. daily_goal_minutes). Stored locally + synced best-effort. */
  preferences: Record<string, string>;
};

export type PlaybackPreferences = {
  quality: PlaybackQuality;
  downloadQuality: 'standard' | 'high';
  autoplayNext: boolean;
  wifiOnlyDownloads: boolean;
  subtitles: boolean;
  defaultRate: VideoRate;
};

export type NotificationPreferences = {
  newReleases: boolean;
  creators: boolean;
  study: boolean;
  sports: boolean;
  market: boolean;
  downloads: boolean;
};

export type AccessibilityPreferences = {
  reduceMotion: 'system' | 'always' | 'never';
  haptics: boolean;
  largerText: boolean;
};

export type PrivacyPreferences = {
  visibility: 'public' | 'private';
  activityStatus: boolean;
  personalisedRecommendations: boolean;
};

export type WatchlistItem = {
  id: string;
  titleId: string;
  kind: string;
  title: string;
  posterUrl?: string;
  meta?: string;
  addedAt: string;
};

export type WatchProgress = {
  contentId: string;
  titleId: string;
  title: string;
  kind: string;
  posterUrl?: string;
  episodeId?: string;
  episodeLabel?: string;
  positionSeconds: number;
  durationSeconds: number;
  updatedAt: string;
};

export type StudyProgress = {
  lessonId: string;
  subjectId?: string;
  completed: boolean;
  progress: number;
  updatedAt: string;
};

export type CartItem = {
  productId: string;
  title: string;
  priceCents: number;
  currency: string;
  imageUrl?: string;
  sellerName?: string;
  quantity: number;
};

export type DownloadStatus = 'queued' | 'downloading' | 'paused' | 'complete' | 'failed';

export type DownloadItem = {
  id: string;
  titleId: string;
  title: string;
  kind: 'video' | 'audio' | 'lesson';
  posterUrl?: string;
  status: DownloadStatus;
  progress: number;
  localUri?: string;
  bytesTotal?: number;
  bytesDownloaded?: number;
  createdAt: string;
  error?: string;
};

export type SearchHistoryItem = {
  query: string;
  searchedAt: string;
};
