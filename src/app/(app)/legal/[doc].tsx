import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { AppText } from '@/components/ui/app-text';
import { EmptyState } from '@/components/ui/feedback';
import { FlagRule, PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { useTheme } from '@/theme/theme-provider';
import { spacing } from '@/theme/tokens';

type LegalDoc = {
  title: string;
  status: string;
  intro: string;
  sections: { heading: string; body: string }[];
};

const DOCS: Record<string, LegalDoc> = {
  terms: {
    title: 'Terms of Use',
    status: 'Draft — requires legal review before launch',
    intro:
      'These Terms will govern your use of Zimflix when the service launches. They are shown now so you can see what the launch terms will cover. Nothing here is final legal advice.',
    sections: [
      {
        heading: 'The service',
        body: 'Zimflix is a pre-launch Zimbabwe-first platform for film, series, learning, music, podcasts, recorded sport and a verified marketplace. Features described as “in development” may change, be delayed or not launch.',
      },
      {
        heading: 'Accounts',
        body: 'You must provide accurate information and keep your credentials secure. Accounts created during the preview are stored according to the Privacy Policy.',
      },
      {
        heading: 'Content & rights',
        body: 'Creators warrant that they own or control the rights to what they upload. Zimflix may remove content that infringes rights or breaches the Content Guidelines.',
      },
      {
        heading: 'No live streaming at launch',
        body: 'Sport at launch is recorded content only, subject to rights. Live streaming, payments, creator payouts and data zero-rating are not available until separately announced.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    status: 'Draft — requires legal review before launch',
    intro:
      'This draft explains what the Zimflix app collects, why, and the choices you have. It will be finalised with legal review before any public launch.',
    sections: [
      {
        heading: 'What we collect',
        body: 'Account details you provide (such as email and display name), preferences, watchlist, watch progress, study progress and downloads stored on your device, and playback events needed to operate the service.',
      },
      {
        heading: 'How we use it',
        body: 'To operate accounts, resume playback, save your library, personalise recommendations with your permission, and improve the service. We do not sell personal data.',
      },
      {
        heading: 'Device storage & security',
        body: 'Sessions are kept in the encrypted device secure store. Preferences and local libraries stay on your device until account sync is enabled.',
      },
      {
        heading: 'Your choices',
        body: 'You can change language, visibility, recommendations and notification preferences in Settings at any time, and sign out to remove your session from the device.',
      },
    ],
  },
  cookies: {
    title: 'Cookie Policy',
    status: 'Draft — web notice',
    intro:
      'The mobile app does not use browser cookies. This notice mirrors the launch-site policy for completeness and will be reviewed alongside the website.',
    sections: [
      {
        heading: 'In this app',
        body: 'Zimflix mobile uses secure on-device storage for your session and local storage for preferences — not cookies. No advertising trackers are bundled.',
      },
      {
        heading: 'On the web',
        body: 'The Zimflix marketing website may use strictly necessary cookies for security and analytics. Details will be published with the final website policy.',
      },
    ],
  },
  'content-guidelines': {
    title: 'Content Guidelines',
    status: 'Creator standards',
    intro:
      'Zimflix publishes verified Zimbabwean and African storytelling. These guidelines set the standards every creator agrees to before publishing.',
    sections: [
      {
        heading: 'Rights first',
        body: 'Only upload media you own or are authorised to distribute. “Inspired by” other works is not a licence. Rights confirmations are recorded at upload.',
      },
      {
        heading: 'Accuracy',
        body: 'Titles, synopses and educational material must be honest. Study resources must come from qualified educators and match the stated curriculum.',
      },
      {
        heading: 'Safety',
        body: 'No harassment, hate speech, graphic violence for shock value, or content targeting children inappropriately. Age ratings must match the content.',
      },
      {
        heading: 'Review',
        body: 'Content is reviewed before publishing. Zimflix may decline, restrict or remove material that breaches these guidelines or the law.',
      },
    ],
  },
  copyright: {
    title: 'Copyright & Takedown',
    status: 'Rights holders',
    intro:
      'Zimflix respects the rights of creators and rights holders. If you believe content on Zimflix infringes your rights, tell us and we will act promptly.',
    sections: [
      {
        heading: 'Takedown requests',
        body: 'Contact Zimflix through the Contact page on the launch site with the title, your relationship to the work, and links to the authorised original. Valid requests lead to prompt removal pending review.',
      },
      {
        heading: 'Counter-notices',
        body: 'If your content was removed in error, you may respond with evidence of your rights. Zimflix reviews counter-notices before any restoration.',
      },
      {
        heading: 'Repeat infringement',
        body: 'Accounts that repeatedly infringe copyright will be restricted or closed.',
      },
    ],
  },
};

export default function LegalScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ doc?: string }>();
  const key = params.doc ?? 'terms';
  const doc = DOCS[key];

  if (!doc) {
    return (
      <Screen edges={['top']}>
        <PageHeader title="Legal" eyebrow="Zimflix policies" />
        <View style={styles.pad}>
          <EmptyState
            icon="document-text-outline"
            title="Document not found"
            body="That policy has not been published yet. Draft policies appear here once they are ready for review."
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={['top']}>
      <PageHeader title={doc.title} eyebrow={doc.status} />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <AppText variant="body" color={theme.colors.textSecondary}>
          {doc.intro}
        </AppText>
        {doc.sections.map((section) => (
          <View key={section.heading}>
            <SectionHeader eyebrow="Section" title={section.heading} />
            <SurfaceCard>
              <AppText variant="body" color={theme.colors.textSecondary}>
                {section.body}
              </AppText>
            </SurfaceCard>
          </View>
        ))}
        <FlagRule height={3} />
        <AppText variant="caption" color={theme.colors.textMuted} align="center">
          Zimflix is pre-launch. Policies marked “draft” require legal review before they take effect.
        </AppText>
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  pad: { padding: spacing.lg },
});
