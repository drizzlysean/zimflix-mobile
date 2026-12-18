import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type {
  AccessibilityPreferences,
  CartItem,
  DownloadItem,
  ExperienceMode,
  Language,
  LocalProfile,
  NotificationPreferences,
  PlaybackPreferences,
  PrivacyPreferences,
  SearchHistoryItem,
  StudentProfile,
  StudyProgress,
  ThemeMode,
  WatchProgress,
  WatchlistItem,
} from '@/types/app';

export const DEFAULT_PLAYBACK: PlaybackPreferences = {
  quality: 'auto',
  downloadQuality: 'standard',
  autoplayNext: true,
  wifiOnlyDownloads: true,
  subtitles: true,
  defaultRate: 1,
};

export const DEFAULT_NOTIFICATIONS: NotificationPreferences = {
  newReleases: true,
  creators: true,
  study: true,
  sports: false,
  market: false,
  downloads: true,
};

export const DEFAULT_ACCESSIBILITY: AccessibilityPreferences = {
  reduceMotion: 'system',
  haptics: true,
  largerText: false,
};

export const DEFAULT_PRIVACY: PrivacyPreferences = {
  visibility: 'public',
  activityStatus: true,
  personalisedRecommendations: true,
};

type AppState = {
  onboardingComplete: boolean;
  language: Language;
  themeMode: ThemeMode;
  experienceMode: ExperienceMode;
  studentProfile: StudentProfile;
  localProfile: LocalProfile;
  playback: PlaybackPreferences;
  notifications: NotificationPreferences;
  accessibility: AccessibilityPreferences;
  privacy: PrivacyPreferences;
  watchlist: WatchlistItem[];
  watchProgress: Record<string, WatchProgress>;
  studyProgress: Record<string, StudyProgress>;
  savedLessons: string[];
  cart: CartItem[];
  downloads: DownloadItem[];
  blockedAccounts: string[];
  searchHistory: SearchHistoryItem[];

  completeOnboarding: (profile?: Partial<LocalProfile>) => void;
  resetOnboarding: () => void;
  setLanguage: (language: Language) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setExperienceMode: (mode: ExperienceMode) => void;
  updateStudentProfile: (patch: Partial<StudentProfile>) => void;
  toggleStudentSubject: (subjectId: string) => void;
  setLocalProfile: (profile: Partial<LocalProfile>) => void;
  toggleInterest: (interestId: string) => void;
  updatePlayback: (patch: Partial<PlaybackPreferences>) => void;
  updateNotifications: (patch: Partial<NotificationPreferences>) => void;
  updateAccessibility: (patch: Partial<AccessibilityPreferences>) => void;
  updatePrivacy: (patch: Partial<PrivacyPreferences>) => void;
  toggleWatchlist: (item: WatchlistItem) => void;
  isInWatchlist: (titleId: string) => boolean;
  setWatchProgress: (progress: WatchProgress) => void;
  removeWatchProgress: (contentId: string) => void;
  upsertStudyProgress: (progress: StudyProgress) => void;
  toggleSavedLesson: (lessonId: string) => void;
  addToCart: (item: CartItem) => void;
  setCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  addDownload: (item: DownloadItem) => void;
  updateDownload: (id: string, patch: Partial<DownloadItem>) => void;
  removeDownload: (id: string) => void;
  toggleBlockedAccount: (accountId: string) => void;
  addSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
};

const initialProfile: LocalProfile = {
  displayName: '',
  interests: [],
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      onboardingComplete: false,
      language: 'en',
      themeMode: 'system',
      experienceMode: 'entertainment',
      studentProfile: { subjectIds: [], preferences: {} },
      localProfile: initialProfile,
      playback: DEFAULT_PLAYBACK,
      notifications: DEFAULT_NOTIFICATIONS,
      accessibility: DEFAULT_ACCESSIBILITY,
      privacy: DEFAULT_PRIVACY,
      watchlist: [],
      watchProgress: {},
      studyProgress: {},
      savedLessons: [],
      cart: [],
      downloads: [],
      blockedAccounts: [],
      searchHistory: [],

      completeOnboarding: (profile) =>
        set((state) => ({
          onboardingComplete: true,
          localProfile: {
            ...state.localProfile,
            ...profile,
            completedAt: new Date().toISOString(),
          },
        })),

      resetOnboarding: () =>
        set({
          onboardingComplete: false,
          localProfile: initialProfile,
        }),

      setLanguage: (language) => set({ language }),
      setThemeMode: (themeMode) => set({ themeMode }),

      setExperienceMode: (experienceMode) => set({ experienceMode }),

      updateStudentProfile: (patch) =>
        set((state) => ({
          studentProfile: {
            ...state.studentProfile,
            ...patch,
            preferences: { ...state.studentProfile.preferences, ...(patch.preferences ?? {}) },
          },
        })),

      toggleStudentSubject: (subjectId) =>
        set((state) => {
          const subjectIds = state.studentProfile.subjectIds.includes(subjectId)
            ? state.studentProfile.subjectIds.filter((id) => id !== subjectId)
            : [...state.studentProfile.subjectIds, subjectId];
          return { studentProfile: { ...state.studentProfile, subjectIds } };
        }),

      setLocalProfile: (profile) =>
        set((state) => ({ localProfile: { ...state.localProfile, ...profile } })),

      toggleInterest: (interestId) =>
        set((state) => {
          const interests = state.localProfile.interests.includes(interestId)
            ? state.localProfile.interests.filter((id) => id !== interestId)
            : [...state.localProfile.interests, interestId];
          return { localProfile: { ...state.localProfile, interests } };
        }),

      updatePlayback: (patch) =>
        set((state) => ({ playback: { ...state.playback, ...patch } })),

      updateNotifications: (patch) =>
        set((state) => ({ notifications: { ...state.notifications, ...patch } })),

      updateAccessibility: (patch) =>
        set((state) => ({ accessibility: { ...state.accessibility, ...patch } })),

      updatePrivacy: (patch) => set((state) => ({ privacy: { ...state.privacy, ...patch } })),

      toggleWatchlist: (item) =>
        set((state) => {
          const exists = state.watchlist.some((entry) => entry.titleId === item.titleId);
          return {
            watchlist: exists
              ? state.watchlist.filter((entry) => entry.titleId !== item.titleId)
              : [item, ...state.watchlist],
          };
        }),

      isInWatchlist: (titleId) => get().watchlist.some((entry) => entry.titleId === titleId),

      setWatchProgress: (progress) =>
        set((state) => {
          const next = {
            ...state.watchProgress,
            [progress.contentId]: progress,
          };
          return {
            watchProgress: Object.fromEntries(
              Object.entries(next)
                .sort(
                  ([, a], [, b]) =>
                    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
                )
                .slice(0, 30),
            ),
          };
        }),

      removeWatchProgress: (contentId) =>
        set((state) => {
          const next = { ...state.watchProgress };
          delete next[contentId];
          return { watchProgress: next };
        }),

      upsertStudyProgress: (progress) =>
        set((state) => ({
          studyProgress: {
            ...state.studyProgress,
            [progress.lessonId]: progress,
          },
        })),

      toggleSavedLesson: (lessonId) =>
        set((state) => ({
          savedLessons: state.savedLessons.includes(lessonId)
            ? state.savedLessons.filter((id) => id !== lessonId)
            : [lessonId, ...state.savedLessons],
        })),

      addToCart: (item) =>
        set((state) => {
          const existing = state.cart.find((entry) => entry.productId === item.productId);
          return {
            cart: existing
              ? state.cart.map((entry) =>
                  entry.productId === item.productId
                    ? { ...entry, quantity: entry.quantity + item.quantity }
                    : entry,
                )
              : [...state.cart, item],
          };
        }),

      setCartQuantity: (productId, quantity) =>
        set((state) => ({
          cart:
            quantity <= 0
              ? state.cart.filter((entry) => entry.productId !== productId)
              : state.cart.map((entry) =>
                  entry.productId === productId ? { ...entry, quantity } : entry,
                ),
        })),

      removeFromCart: (productId) =>
        set((state) => ({
          cart: state.cart.filter((entry) => entry.productId !== productId),
        })),

      clearCart: () => set({ cart: [] }),

      addDownload: (item) =>
        set((state) => ({
          downloads: [item, ...state.downloads.filter((entry) => entry.id !== item.id)],
        })),

      updateDownload: (id, patch) =>
        set((state) => ({
          downloads: state.downloads.map((entry) =>
            entry.id === id ? { ...entry, ...patch } : entry,
          ),
        })),

      removeDownload: (id) =>
        set((state) => ({ downloads: state.downloads.filter((entry) => entry.id !== id) })),

      toggleBlockedAccount: (accountId) =>
        set((state) => ({
          blockedAccounts: state.blockedAccounts.includes(accountId)
            ? state.blockedAccounts.filter((id) => id !== accountId)
            : [accountId, ...state.blockedAccounts],
        })),

      addSearchHistory: (query) =>
        set((state) => {
          const cleaned = query.trim();
          if (cleaned.length < 2) return state;
          const next = [
            { query: cleaned, searchedAt: new Date().toISOString() },
            ...state.searchHistory.filter(
              (entry) => entry.query.toLowerCase() !== cleaned.toLowerCase(),
            ),
          ].slice(0, 8);
          return { searchHistory: next };
        }),

      clearSearchHistory: () => set({ searchHistory: [] }),
    }),
    {
      name: 'zimflix.app.v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 2,
      migrate: (persisted) => {
        const state = persisted as Partial<AppState>;
        return {
          ...state,
          experienceMode: state.experienceMode ?? 'entertainment',
          studentProfile: state.studentProfile ?? { subjectIds: [], preferences: {} },
        } as AppState;
      },
      partialize: (state) => ({
        onboardingComplete: state.onboardingComplete,
        language: state.language,
        themeMode: state.themeMode,
        experienceMode: state.experienceMode,
        studentProfile: state.studentProfile,
        localProfile: state.localProfile,
        playback: state.playback,
        notifications: state.notifications,
        accessibility: state.accessibility,
        privacy: state.privacy,
        watchlist: state.watchlist,
        watchProgress: state.watchProgress,
        studyProgress: state.studyProgress,
        savedLessons: state.savedLessons,
        cart: state.cart,
        downloads: state.downloads,
        blockedAccounts: state.blockedAccounts,
        searchHistory: state.searchHistory,
      }),
    },
  ),
);
