import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Chip, HorizontalChips } from '@/components/ui/controls';
import { InlineNotice } from '@/components/ui/feedback';
import { TextField } from '@/components/ui/form';
import { PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { useTranslation } from '@/lib/i18n';
import { getLocalItem, setLocalItem } from '@/lib/secure-storage';
import { useAuth } from '@/providers/auth-provider';
import { useTheme } from '@/theme/theme-provider';
import { spacing } from '@/theme/tokens';

const KINDS = [
  { id: 'movie', label: 'Film' },
  { id: 'series', label: 'Series' },
  { id: 'documentary', label: 'Documentary' },
  { id: 'music_video', label: 'Music video' },
  { id: 'sport', label: 'Sport (recorded)' },
  { id: 'short', label: 'Short' },
] as const;

type CreatorKind = (typeof KINDS)[number]['id'];

type LocalDraft = {
  title: string;
  synopsis: string;
  kind: CreatorKind;
  videoUri?: string;
  videoName?: string;
  thumbnailUri?: string;
  rightsConfirmed: boolean;
  savedAt: string;
};

const DRAFT_KEY = 'zimflix.creator.draft.v1';

export default function CreatorUploadScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const { user, status } = useAuth();
  const authenticated = status === 'authenticated' && Boolean(user);

  const [title, setTitle] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [kind, setKind] = useState<CreatorKind>('movie');
  const [rights, setRights] = useState(false);
  const [video, setVideo] = useState<{ uri: string; name?: string } | null>(null);
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);

  const invalid = title.trim().length < 2 || !video || !rights;

  const pickVideo = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setNote('Photo library access was not granted. You can still save a text-only draft.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        quality: 0.8,
      });
      if (result.canceled || !result.assets[0]) return;
      const asset = result.assets[0];
      setVideo({ uri: asset.uri, name: asset.fileName ?? undefined });
      setNote('Video attached locally. It is not uploaded anywhere yet.');
    } catch {
      setNote('The media picker could not be opened on this device.');
    }
  };

  const pickThumbnail = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setNote('Photo library access was not granted.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        allowsEditing: true,
      });
      if (result.canceled || !result.assets[0]) return;
      setThumbnail(result.assets[0].uri);
    } catch {
      setNote('The media picker could not be opened on this device.');
    }
  };

  const saveDraft = async () => {
    setTouched(true);
    setBusy(true);
    const draft: LocalDraft = {
      title: title.trim(),
      synopsis: synopsis.trim(),
      kind,
      videoUri: video?.uri,
      videoName: video?.name,
      thumbnailUri: thumbnail ?? undefined,
      rightsConfirmed: rights,
      savedAt: new Date().toISOString(),
    };
    await setLocalItem(DRAFT_KEY, draft);
    setBusy(false);
    setNote(
      invalid
        ? `${t('creator.upload.draftSaved')} Add a title, a video file and the rights confirmation to submit for review once publishing is live.`
        : t('creator.upload.draftSaved'),
    );
  };

  const loadDraft = async () => {
    const draft = await getLocalItem<LocalDraft>(DRAFT_KEY);
    if (!draft) {
      setNote('No local draft found on this device yet.');
      return;
    }
    setTitle(draft.title);
    setSynopsis(draft.synopsis);
    setKind(draft.kind);
    setRights(draft.rightsConfirmed);
    if (draft.videoUri) setVideo({ uri: draft.videoUri, name: draft.videoName });
    if (draft.thumbnailUri) setThumbnail(draft.thumbnailUri);
    setNote('Draft restored from this device.');
  };

  if (!authenticated) {
    return (
      <Screen edges={['top']}>
        <PageHeader title={t('creator.upload.title')} eyebrow={t('creator.title')} />
        <View style={styles.pad}>
          <InlineNotice
            tone="warning"
            title={t('creator.gate.title')}
            body={t('creator.gate.body')}
          />
          <Button label={t('common.signIn')} onPress={() => router.push('/(auth)/login')} />
          <Button label={t('common.createAccount')} variant="secondary" onPress={() => router.push('/(auth)/register')} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={['top']}>
      <PageHeader title={t('creator.upload.title')} eyebrow={t('creator.upload.body')} />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <InlineNotice
          tone="warning"
          title={t('creator.upload.disabled')}
          body="Publishing stays disabled until authenticated media storage, rights checks and review are configured. Drafts save locally and never leave this device."
        />

        {touched && invalid ? (
          <InlineNotice tone="error" body={t('creator.upload.required')} />
        ) : null}
        {note ? <InlineNotice tone="info" body={note} actionLabel="Dismiss" onAction={() => setNote(null)} /> : null}

        <View style={styles.form}>
          <TextField
            label={t('creator.upload.name')}
            value={title}
            onChangeText={setTitle}
            placeholder="Working title"
            autoCapitalize="sentences"
            icon="text-outline"
          />
          <TextField
            label={t('creator.upload.synopsis')}
            value={synopsis}
            onChangeText={setSynopsis}
            placeholder="What is this about? Who is it for?"
            multiline
            numberOfLines={4}
            icon="create-outline"
            hint="Honest synopses only — no invented cast, ratings or audience claims."
          />
        </View>

        <View>
          <SectionHeader eyebrow="Format" title={t('creator.upload.kind')} />
          <HorizontalChips>
            {KINDS.map((option) => (
              <Chip key={option.id} label={option.label} selected={kind === option.id} onPress={() => setKind(option.id)} />
            ))}
          </HorizontalChips>
          {kind === 'sport' ? (
            <AppText variant="caption" color={theme.colors.textMuted} style={styles.kindNote}>
              Recorded sport only. Live streaming is not part of the launch build.
            </AppText>
          ) : null}
        </View>

        <View>
          <SectionHeader eyebrow="Media" title="Files (local only)" />
          <SurfaceCard style={styles.pickCard}>
            <View style={styles.pickRow}>
              <View style={[styles.pickIcon, { backgroundColor: theme.colors.primarySoft }]}>
                <Ionicons name="videocam-outline" size={20} color={theme.colors.primary} />
              </View>
              <View style={styles.pickCopy}>
                <AppText variant="labelStrong">{t('creator.upload.media')}</AppText>
                <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
                  {video?.name ?? video?.uri.split('/').pop() ?? 'No video chosen'}
                </AppText>
              </View>
              <Button label={t('creator.upload.pick')} size="sm" variant="secondary" onPress={() => void pickVideo()} />
            </View>
            <View style={[styles.innerDivider, { backgroundColor: theme.colors.border }]} />
            <View style={styles.pickRow}>
              {thumbnail ? (
                <Image source={{ uri: thumbnail }} style={styles.thumbPreview} contentFit="cover" />
              ) : (
                <View style={[styles.pickIcon, { backgroundColor: theme.colors.surfaceMuted }]}>
                  <Ionicons name="image-outline" size={20} color={theme.colors.textMuted} />
                </View>
              )}
              <View style={styles.pickCopy}>
                <AppText variant="labelStrong">{t('creator.upload.thumbnail')}</AppText>
                <AppText variant="caption" color={theme.colors.textMuted}>
                  {thumbnail ? 'Thumbnail attached locally' : 'Optional poster artwork'}
                </AppText>
              </View>
              <Button label={t('creator.upload.pick')} size="sm" variant="secondary" onPress={() => void pickThumbnail()} />
            </View>
          </SurfaceCard>
        </View>

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: rights }}
          accessibilityLabel={t('creator.upload.rights')}
          onPress={() => setRights((v) => !v)}
          style={styles.rightsRow}
        >
          <View
            style={[
              styles.checkbox,
              {
                backgroundColor: rights ? theme.colors.primary : 'transparent',
                borderColor: rights ? theme.colors.primary : theme.colors.borderStrong,
              },
            ]}
          >
            {rights ? <Ionicons name="checkmark" size={13} color={theme.colors.onPrimary} /> : null}
          </View>
          <AppText variant="caption" color={theme.colors.textSecondary} style={styles.rightsText}>
            {t('creator.upload.rights')}
          </AppText>
        </Pressable>

        <Button
          label={t('creator.upload.publish')}
          icon="cloud-upload-outline"
          disabled
          onPress={() => undefined}
        />
        <View style={styles.draftActions}>
          <Button label={t('creator.upload.saveDraft')} variant="secondary" loading={busy} onPress={() => void saveDraft()} style={{ flex: 1 }} />
          <Button label="Restore draft" variant="ghost" onPress={() => void loadDraft()} />
        </View>
        <AppText variant="caption" color={theme.colors.textMuted} align="center">
          Submitting is deliberately disabled. When publishing goes live, this button will require
          storage, rights verification and review — never a simulated success.
        </AppText>
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.xl, paddingTop: spacing.xs },
  pad: { padding: spacing.lg, gap: spacing.md },
  form: { gap: spacing.md },
  kindNote: { marginTop: spacing.sm },
  pickCard: { gap: spacing.md },
  pickRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  pickIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  pickCopy: { flex: 1, gap: 2 },
  thumbPreview: { width: 44, height: 44, borderRadius: 14 },
  innerDivider: { height: StyleSheet.hairlineWidth },
  rightsRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  rightsText: { flex: 1 },
  draftActions: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
});
