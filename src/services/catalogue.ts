import { requireSupabase } from '@/lib/supabase';
import type {
  AppNotification,
  ContentKind,
  CreatorSummary,
  Episode,
  MusicArtist,
  MusicTrack,
  PlaybackSource,
  PodcastEpisode,
  Product,
  Seller,
  Short,
  SportsVideo,
  StudyLesson,
  StudyResource,
  SubtitleTrack,
  Title,
} from '@/types/content';

type Row = Record<string, unknown>;

function asRow(value: unknown): Row | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Row) : null;
}

function str(row: Row | null | undefined, ...keys: string[]) {
  if (!row) return undefined;
  for (const key of keys) {
    const value = row[key];
    if (typeof value === 'string' && value.trim()) return value;
  }
  return undefined;
}

function num(row: Row | null | undefined, ...keys: string[]) {
  if (!row) return undefined;
  for (const key of keys) {
    const value = row[key];
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) {
      return Number(value);
    }
  }
  return undefined;
}

function bool(row: Row | null | undefined, ...keys: string[]) {
  if (!row) return undefined;
  for (const key of keys) {
    const value = row[key];
    if (typeof value === 'boolean') return value;
  }
  return undefined;
}

function list(row: Row | null | undefined, ...keys: string[]) {
  if (!row) return [];
  for (const key of keys) {
    const value = row[key];
    if (Array.isArray(value)) return value;
    if (typeof value === 'string' && value.trim()) {
      return value
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean);
    }
  }
  return [];
}

function mapCreator(row: Row | null | undefined): CreatorSummary | undefined {
  const creator = asRow(row?.creator) ?? asRow(row?.creators) ?? asRow(row?.creator_profile);
  if (!creator) return undefined;
  const id = str(creator, 'id');
  const name = str(creator, 'name', 'display_name', 'title');
  if (!id || !name) return undefined;
  return {
    id,
    name,
    handle: str(creator, 'handle', 'username'),
    avatarUrl: str(creator, 'avatar_url', 'avatarUrl', 'image_url'),
    verified: bool(creator, 'is_verified', 'verified'),
  };
}

function mapSubtitles(row: Row | null | undefined): SubtitleTrack[] {
  const raw = row?.subtitle_tracks ?? row?.subtitles ?? row?.captions;
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((entry, index) => {
    const track = asRow(entry);
    if (!track) return [];
    const language = str(track, 'language', 'lang', 'srclang') ?? `track-${index}`;
    const url = str(track, 'url', 'uri', 'src');
    return [
      {
        id: str(track, 'id') ?? `${language}-${index}`,
        language,
        label: str(track, 'label', 'name') ?? language.toUpperCase(),
        url,
      },
    ];
  });
}

function mapEpisode(row: Row): Episode | null {
  const id = str(row, 'id');
  const titleId = str(row, 'title_id', 'titleId');
  const name = str(row, 'name', 'title');
  if (!id || !titleId || !name) return null;
  return {
    id,
    titleId,
    seasonNumber: num(row, 'season_number', 'seasonNumber') ?? 1,
    episodeNumber: num(row, 'episode_number', 'episodeNumber') ?? 1,
    name,
    synopsis: str(row, 'synopsis', 'description'),
    durationSeconds: num(row, 'duration_seconds', 'durationSeconds', 'duration') ?? 0,
    thumbnailUrl: str(row, 'thumbnail_url', 'thumbnailUrl', 'image_url'),
    streamUrl: str(row, 'stream_url', 'streamUrl', 'video_url', 'hls_url'),
    subtitleTracks: mapSubtitles(row),
  };
}

function mapTitle(row: Row): Title | null {
  const id = str(row, 'id');
  const title = str(row, 'title', 'name');
  if (!id || !title) return null;
  const kindValue = str(row, 'kind', 'content_type', 'type') ?? 'movie';
  const kind = (
    ['movie', 'series', 'documentary', 'music_video', 'sport', 'short', 'lesson'].includes(kindValue)
      ? kindValue
      : 'movie'
  ) as ContentKind;

  const episodeRows = Array.isArray(row.episodes) ? row.episodes : [];

  return {
    id,
    slug: str(row, 'slug') ?? id,
    title,
    synopsis: str(row, 'synopsis', 'description', 'overview'),
    kind,
    posterUrl: str(row, 'poster_url', 'posterUrl', 'image_url'),
    backdropUrl: str(row, 'backdrop_url', 'backdropUrl', 'cover_url'),
    trailerUrl: str(row, 'trailer_url', 'trailerUrl'),
    streamUrl: str(row, 'stream_url', 'streamUrl', 'video_url', 'hls_url'),
    releaseYear: num(row, 'release_year', 'releaseYear', 'year'),
    durationSeconds: num(row, 'duration_seconds', 'durationSeconds', 'duration'),
    genres: list(row, 'genres', 'genre').map(String),
    ageRating: str(row, 'age_rating', 'ageRating', 'rating'),
    isPublished: bool(row, 'is_published', 'isPublished') ?? true,
    publishedAt: str(row, 'published_at', 'publishedAt', 'created_at'),
    creator: mapCreator(row),
    episodes: episodeRows
      .map(asRow)
      .filter((entry): entry is Row => Boolean(entry))
      .map(mapEpisode)
      .filter((entry): entry is Episode => Boolean(entry))
      .sort((a, b) => a.seasonNumber - b.seasonNumber || a.episodeNumber - b.episodeNumber),
  };
}

function mapShort(row: Row): Short | null {
  const id = str(row, 'id');
  if (!id) return null;
  return {
    id,
    creator: mapCreator(row),
    caption: str(row, 'caption', 'description'),
    videoUrl: str(row, 'video_url', 'stream_url', 'hls_url'),
    thumbnailUrl: str(row, 'thumbnail_url', 'poster_url'),
    likeCount: num(row, 'like_count', 'likes') ?? 0,
    commentCount: num(row, 'comment_count', 'comments') ?? 0,
    publishedAt: str(row, 'published_at', 'created_at'),
    viewerHasLiked: bool(row, 'viewer_has_liked'),
    viewerFollowsCreator: bool(row, 'viewer_follows_creator'),
  };
}

function mapArtist(row: Row | null | undefined): MusicArtist | undefined {
  const artist = asRow(row?.artist) ?? asRow(row?.music_artists);
  if (!artist) return undefined;
  const id = str(artist, 'id');
  const name = str(artist, 'name');
  if (!id || !name) return undefined;
  return {
    id,
    name,
    handle: str(artist, 'handle'),
    avatarUrl: str(artist, 'avatar_url', 'image_url'),
    bio: str(artist, 'bio'),
  };
}

function mapTrack(row: Row): MusicTrack | null {
  const id = str(row, 'id');
  const title = str(row, 'title', 'name');
  if (!id || !title) return null;
  return {
    id,
    title,
    artist: mapArtist(row),
    albumId: str(row, 'album_id'),
    albumTitle: str(row, 'album_title'),
    artworkUrl: str(row, 'artwork_url', 'cover_url', 'image_url'),
    audioUrl: str(row, 'audio_url', 'stream_url', 'hls_url'),
    videoUrl: str(row, 'video_url'),
    durationSeconds: num(row, 'duration_seconds', 'duration'),
    genres: list(row, 'genres', 'genre').map(String),
    isPublished: bool(row, 'is_published') ?? true,
    publishedAt: str(row, 'published_at', 'created_at'),
  };
}

function mapPodcast(row: Row): PodcastEpisode | null {
  const id = str(row, 'id');
  const title = str(row, 'title', 'name');
  if (!id || !title) return null;
  const channel = asRow(row.channel) ?? asRow(row.podcast_channels);
  const hostsRaw = row.hosts ?? row.host_names ?? row.host;
  let hosts: string[] = [];
  if (Array.isArray(hostsRaw)) hosts = hostsRaw.map(String);
  else if (typeof hostsRaw === 'string' && hostsRaw.trim()) hosts = [hostsRaw];

  return {
    id,
    title,
    description: str(row, 'description', 'synopsis'),
    channelId: str(row, 'channel_id') ?? str(channel, 'id'),
    channelName: str(row, 'channel_name') ?? str(channel, 'name', 'title'),
    channelArtworkUrl:
      str(row, 'channel_artwork_url', 'artwork_url', 'image_url') ??
      str(channel, 'artwork_url', 'image_url'),
    hosts,
    audioUrl: str(row, 'audio_url', 'stream_url', 'hls_url'),
    videoUrl: str(row, 'video_url'),
    durationSeconds: num(row, 'duration_seconds', 'duration'),
    publishedAt: str(row, 'published_at', 'created_at'),
    isPublished: bool(row, 'is_published') ?? true,
  };
}

function mapSports(row: Row): SportsVideo | null {
  const id = str(row, 'id');
  const title = str(row, 'title', 'name');
  if (!id || !title) return null;
  return {
    id,
    title,
    description: str(row, 'description', 'synopsis'),
    category: str(row, 'category', 'kind'),
    thumbnailUrl: str(row, 'thumbnail_url', 'poster_url', 'image_url'),
    streamUrl: str(row, 'stream_url', 'video_url', 'hls_url'),
    durationSeconds: num(row, 'duration_seconds', 'duration'),
    publishedAt: str(row, 'published_at', 'created_at'),
    rightsNote: str(row, 'rights_note', 'rightsNote'),
    isPublished: bool(row, 'is_published') ?? true,
  };
}

function mapSeller(row: Row | null | undefined): Seller | undefined {
  const seller = asRow(row?.seller) ?? asRow(row?.market_sellers);
  if (!seller) return undefined;
  const id = str(seller, 'id');
  const name = str(seller, 'name', 'display_name');
  if (!id || !name) return undefined;
  return {
    id,
    name,
    handle: str(seller, 'handle'),
    avatarUrl: str(seller, 'avatar_url', 'image_url'),
    bio: str(seller, 'bio'),
    verified: bool(seller, 'is_verified', 'verified') ?? false,
  };
}

function mapProduct(row: Row): Product | null {
  const id = str(row, 'id');
  const title = str(row, 'title', 'name');
  if (!id || !title) return null;
  const priceValue = num(row, 'price_cents', 'priceCents');
  const priceCents = priceValue ?? Math.round((num(row, 'price') ?? 0) * 100);
  return {
    id,
    title,
    description: str(row, 'description', 'details'),
    priceCents,
    currency: str(row, 'currency') ?? 'USD',
    imageUrl: str(row, 'image_url', 'imageUrl', 'thumbnail_url'),
    images: list(row, 'images', 'gallery').map(String),
    category: str(row, 'category'),
    seller: mapSeller(row),
    stockQuantity: num(row, 'stock_quantity', 'stock'),
    isPublished: bool(row, 'is_published') ?? true,
    publishedAt: str(row, 'published_at', 'created_at'),
  };
}

function mapNotification(row: Row): AppNotification | null {
  const id = str(row, 'id');
  const title = str(row, 'title');
  if (!id || !title) return null;
  return {
    id,
    title,
    body: str(row, 'body', 'message') ?? '',
    category: str(row, 'category', 'kind') ?? 'general',
    createdAt: str(row, 'created_at', 'createdAt') ?? new Date().toISOString(),
    readAt: str(row, 'read_at'),
    href: str(row, 'href', 'link'),
  };
}

function mapStudyResource(row: Row): StudyResource | null {
  const id = str(row, 'id');
  const title = str(row, 'title', 'name');
  const lessonId = str(row, 'lesson_id');
  if (!id || !title || !lessonId) return null;
  const kindValue = str(row, 'kind', 'type') ?? 'notes';
  const kind = (['pdf', 'link', 'notes', 'exercise'].includes(kindValue) ? kindValue : 'notes') as
    | 'pdf'
    | 'link'
    | 'notes'
    | 'exercise';
  return {
    id,
    lessonId,
    title,
    kind,
    url: str(row, 'url', 'file_url'),
  };
}

function mapStudyLesson(row: Row): StudyLesson | null {
  const id = str(row, 'id');
  const title = str(row, 'title', 'name');
  const subjectId = str(row, 'subject_id');
  if (!id || !title || !subjectId) return null;
  const resources = Array.isArray(row.resources)
    ? row.resources
        .map(asRow)
        .filter((entry): entry is Row => Boolean(entry))
        .map(mapStudyResource)
        .filter((entry): entry is StudyResource => Boolean(entry))
    : [];
  return {
    id,
    subjectId,
    topicId: str(row, 'topic_id'),
    title,
    description: str(row, 'description', 'summary'),
    videoUrl: str(row, 'video_url', 'stream_url', 'hls_url'),
    durationSeconds: num(row, 'duration_seconds', 'duration'),
    resources,
    publishedAt: str(row, 'published_at', 'created_at'),
  };
}

export async function fetchTitles(options: {
  kind?: string;
  genre?: string;
  search?: string;
  limit?: number;
}) {
  const supabase = requireSupabase();
  let query = supabase
    .from('titles')
    .select('*')
    .eq('is_published', true)
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(options.limit ?? 24);

  if (options.kind && options.kind !== 'all') {
    query = query.eq('kind', options.kind);
  }
  if (options.genre && options.genre !== 'all') {
    query = query.contains('genres', [options.genre]);
  }
  if (options.search?.trim()) {
    query = query.ilike('title', `%${options.search.trim()}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? [])
    .map(asRow)
    .filter((entry): entry is Row => Boolean(entry))
    .map(mapTitle)
    .filter((entry): entry is Title => Boolean(entry));
}

export async function fetchTitle(id: string) {
  const supabase = requireSupabase();
  const { data, error } = await supabase.from('titles').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  const row = asRow(data);
  if (!row) return null;

  let episodes: Episode[] = [];
  try {
    const { data: episodeData, error: episodeError } = await supabase
      .from('episodes')
      .select('*')
      .eq('title_id', id)
      .order('season_number', { ascending: true })
      .order('episode_number', { ascending: true });
    if (!episodeError) {
      episodes = (episodeData ?? [])
        .map(asRow)
        .filter((entry): entry is Row => Boolean(entry))
        .map(mapEpisode)
        .filter((entry): entry is Episode => Boolean(entry));
    }
  } catch {
    // A title can still render if the episodes table has not been installed.
  }

  const title = mapTitle(row);
  return title ? { ...title, episodes } : null;
}

export async function fetchShorts(limit = 20) {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('shorts')
    .select('*, creator:creators(*)')
    .eq('is_published', true)
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? [])
    .map(asRow)
    .filter((entry): entry is Row => Boolean(entry))
    .map(mapShort)
    .filter((entry): entry is Short => Boolean(entry));
}

export async function fetchCreators(limit = 8) {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('creators')
    .select('*')
    .eq('is_published', true)
    .limit(limit);
  if (error) throw error;
  return (data ?? [])
    .map(asRow)
    .filter((entry): entry is Row => Boolean(entry))
    .map((row) => mapCreator(row))
    .filter((entry): entry is CreatorSummary => Boolean(entry));
}

export async function fetchMusicTracks(limit = 24) {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('music_tracks')
    .select('*, artist:music_artists(*)')
    .eq('is_published', true)
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? [])
    .map(asRow)
    .filter((entry): entry is Row => Boolean(entry))
    .map(mapTrack)
    .filter((entry): entry is MusicTrack => Boolean(entry));
}

export async function fetchPodcastEpisodes(limit = 24) {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('podcast_episodes')
    .select('*, channel:podcast_channels(*)')
    .eq('is_published', true)
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? [])
    .map(asRow)
    .filter((entry): entry is Row => Boolean(entry))
    .map(mapPodcast)
    .filter((entry): entry is PodcastEpisode => Boolean(entry));
}

export async function fetchSportsVideos(limit = 24) {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('sports_videos')
    .select('*')
    .eq('is_published', true)
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? [])
    .map(asRow)
    .filter((entry): entry is Row => Boolean(entry))
    .map(mapSports)
    .filter((entry): entry is SportsVideo => Boolean(entry));
}

export async function fetchProducts(options: { search?: string; category?: string; limit?: number } = {}) {
  const supabase = requireSupabase();
  let query = supabase
    .from('market_products')
    .select('*, seller:market_sellers(*)')
    .eq('is_published', true)
    .limit(options.limit ?? 24);

  if (options.category && options.category !== 'all') {
    query = query.eq('category', options.category);
  }
  if (options.search?.trim()) {
    query = query.ilike('title', `%${options.search.trim()}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? [])
    .map(asRow)
    .filter((entry): entry is Row => Boolean(entry))
    .map(mapProduct)
    .filter((entry): entry is Product => Boolean(entry));
}

export async function fetchProduct(id: string) {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('market_products')
    .select('*, seller:market_sellers(*)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  const row = asRow(data);
  return row ? mapProduct(row) : null;
}

export async function fetchNotifications(limit = 30) {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? [])
    .map(asRow)
    .filter((entry): entry is Row => Boolean(entry))
    .map(mapNotification)
    .filter((entry): entry is AppNotification => Boolean(entry));
}

export async function fetchStudyLessons(subjectId: string, limit = 20) {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('study_lessons')
    .select('*, resources:study_resources(*)')
    .eq('subject_id', subjectId)
    .eq('is_published', true)
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? [])
    .map(asRow)
    .filter((entry): entry is Row => Boolean(entry))
    .map(mapStudyLesson)
    .filter((entry): entry is StudyLesson => Boolean(entry));
}

export async function fetchStudyLesson(id: string) {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('study_lessons')
    .select('*, resources:study_resources(*)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  const row = asRow(data);
  return row ? mapStudyLesson(row) : null;
}

export function toPlaybackSource(options: {
  url?: string | null;
  title: string;
  subtitle?: string;
  posterUrl?: string;
  subtitles?: SubtitleTrack[];
  durationSeconds?: number;
}): PlaybackSource | null {
  if (!options.url) return null;
  const cleanUrl = options.url.trim();
  if (!cleanUrl) return null;
  const format = /\.m3u8(\?|$)/i.test(cleanUrl) ? 'hls' : 'mp4';
  return {
    url: cleanUrl,
    format,
    title: options.title,
    subtitle: options.subtitle,
    posterUrl: options.posterUrl,
    subtitles: options.subtitles ?? [],
    durationSeconds: options.durationSeconds,
  };
}

export function titlePlayback(title: Title, episode?: Episode | null) {
  return toPlaybackSource({
    url: episode?.streamUrl ?? title.streamUrl ?? title.trailerUrl,
    title: title.title,
    subtitle: episode ? `S${episode.seasonNumber} E${episode.episodeNumber} · ${episode.name}` : undefined,
    posterUrl: episode?.thumbnailUrl ?? title.posterUrl ?? title.backdropUrl,
    subtitles: episode?.subtitleTracks ?? [],
    durationSeconds: episode?.durationSeconds ?? title.durationSeconds,
  });
}
