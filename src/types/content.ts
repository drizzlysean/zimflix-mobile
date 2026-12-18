export type ContentKind =
  | 'movie'
  | 'series'
  | 'documentary'
  | 'music_video'
  | 'sport'
  | 'short'
  | 'lesson';

export type CreatorSummary = {
  id: string;
  name: string;
  handle?: string;
  avatarUrl?: string;
  verified?: boolean;
};

export type SubtitleTrack = {
  id: string;
  language: string;
  label: string;
  url?: string;
};

export type Episode = {
  id: string;
  titleId: string;
  seasonNumber: number;
  episodeNumber: number;
  name: string;
  synopsis?: string;
  durationSeconds: number;
  thumbnailUrl?: string;
  streamUrl?: string;
  subtitleTracks: SubtitleTrack[];
};

export type Title = {
  id: string;
  slug: string;
  title: string;
  synopsis?: string;
  kind: ContentKind;
  posterUrl?: string;
  backdropUrl?: string;
  trailerUrl?: string;
  streamUrl?: string;
  releaseYear?: number;
  durationSeconds?: number;
  genres: string[];
  ageRating?: string;
  isPublished: boolean;
  publishedAt?: string;
  creator?: CreatorSummary;
  episodes: Episode[];
};

export type Short = {
  id: string;
  creator?: CreatorSummary;
  caption?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  likeCount: number;
  commentCount: number;
  publishedAt?: string;
  viewerHasLiked?: boolean;
  viewerFollowsCreator?: boolean;
};

export type MusicArtist = {
  id: string;
  name: string;
  handle?: string;
  avatarUrl?: string;
  bio?: string;
};

export type MusicTrack = {
  id: string;
  title: string;
  artist?: MusicArtist;
  albumId?: string;
  albumTitle?: string;
  artworkUrl?: string;
  audioUrl?: string;
  videoUrl?: string;
  durationSeconds?: number;
  genres: string[];
  isPublished: boolean;
  publishedAt?: string;
};

export type PodcastEpisode = {
  id: string;
  title: string;
  description?: string;
  channelId?: string;
  channelName?: string;
  channelArtworkUrl?: string;
  hosts: string[];
  audioUrl?: string;
  videoUrl?: string;
  durationSeconds?: number;
  publishedAt?: string;
  isPublished: boolean;
};

export type SportsVideo = {
  id: string;
  title: string;
  description?: string;
  category?: string;
  thumbnailUrl?: string;
  streamUrl?: string;
  durationSeconds?: number;
  publishedAt?: string;
  rightsNote?: string;
  isPublished: boolean;
};

export type Seller = {
  id: string;
  name: string;
  handle?: string;
  avatarUrl?: string;
  bio?: string;
  verified: boolean;
};

export type Product = {
  id: string;
  title: string;
  description?: string;
  priceCents: number;
  currency: string;
  imageUrl?: string;
  images: string[];
  category?: string;
  seller?: Seller;
  stockQuantity?: number;
  isPublished: boolean;
  publishedAt?: string;
};

export type AppNotification = {
  id: string;
  title: string;
  body: string;
  category: string;
  createdAt: string;
  readAt?: string;
  href?: string;
};

export type StudyLesson = {
  id: string;
  subjectId: string;
  topicId?: string;
  title: string;
  description?: string;
  videoUrl?: string;
  durationSeconds?: number;
  resources: StudyResource[];
  publishedAt?: string;
};

export type StudyResource = {
  id: string;
  lessonId: string;
  title: string;
  kind: 'pdf' | 'link' | 'notes' | 'exercise';
  url?: string;
};

export type PlaybackSource = {
  url: string;
  format: 'hls' | 'mp4';
  title: string;
  subtitle?: string;
  posterUrl?: string;
  subtitles: SubtitleTrack[];
  durationSeconds?: number;
};

/** YouTube source carried on catalogue rows (platform `content_assets` kind=youtube). */
export type YoutubeSource = {
  videoId: string;
  /** Set by the player when YouTube reports embedding is disallowed/unavailable. */
  embeddable?: boolean;
};

/** Rights/attribution surfaced honestly in the UI. */
export type RightsStatus = 'cleared' | 'pending' | 'restricted' | 'unknown';
