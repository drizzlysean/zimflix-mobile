import type { ComponentProps, ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';

import { useHaptics } from '@/hooks/use-haptics';
import { getInitials } from '@/lib/format';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';
import { AppText } from './app-text';

type IconName = ComponentProps<typeof Ionicons>['name'];

export function Chip({
  label,
  selected = false,
  onPress,
  icon,
  accent,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  accent?: string;
}) {
  const theme = useTheme();
  const haptics = useHaptics();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={() => {
        haptics.selection();
        onPress?.();
      }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? theme.colors.primary : theme.colors.surface,
          borderColor: selected ? theme.colors.primary : theme.colors.border,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      {icon ? (
        <Ionicons
          name={icon}
          size={14}
          color={selected ? theme.colors.onPrimary : accent ?? theme.colors.textSecondary}
        />
      ) : null}
      <AppText
        variant="label"
        color={selected ? theme.colors.onPrimary : theme.colors.textSecondary}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

export function SearchField({
  value,
  onChangeText,
  placeholder,
  onSubmitEditing,
  autoFocus = false,
  returnKeyType = 'search',
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  onSubmitEditing?: TextInputProps['onSubmitEditing'];
  autoFocus?: boolean;
  returnKeyType?: TextInputProps['returnKeyType'];
}) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.search,
        { backgroundColor: theme.colors.input, borderColor: theme.colors.border },
      ]}
    >
      <Ionicons name="search-outline" size={19} color={theme.colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.placeholder}
        secureTextEntry={false}
        autoFocus={autoFocus}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel={placeholder}
        style={[styles.searchInput, { color: theme.colors.text }]}
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText('')}
          hitSlop={10}
        >
          <Ionicons name="close-circle" size={19} color={theme.colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function ListRow({
  title,
  body,
  icon,
  iconColor,
  value,
  onPress,
  right,
  destructive = false,
  showChevron = true,
}: {
  title: string;
  body?: string;
  icon?: IconName;
  iconColor?: string;
  value?: string;
  onPress?: () => void;
  right?: ReactNode;
  destructive?: boolean;
  showChevron?: boolean;
}) {
  const theme = useTheme();
  const haptics = useHaptics();
  const content = (
    <>
      {icon ? (
        <View
          style={[
            styles.rowIcon,
            {
              backgroundColor: destructive ? theme.colors.dangerSoft : theme.colors.surfaceMuted,
            },
          ]}
        >
          <Ionicons
            name={icon}
            size={19}
            color={destructive ? theme.colors.danger : iconColor ?? theme.colors.primary}
          />
        </View>
      ) : null}
      <View style={styles.rowCopy}>
        <AppText variant="labelStrong" color={destructive ? theme.colors.danger : theme.colors.text}>
          {title}
        </AppText>
        {body ? (
          <AppText variant="caption" color={theme.colors.textMuted}>
            {body}
          </AppText>
        ) : null}
      </View>
      {value ? (
        <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
          {value}
        </AppText>
      ) : null}
      {right}
      {onPress && showChevron ? (
        <Ionicons name="chevron-forward" size={17} color={theme.colors.textMuted} />
      ) : null}
    </>
  );

  if (!onPress) {
    return <View style={styles.row}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={body}
      onPress={() => {
        haptics.selection();
        onPress();
      }}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
    >
      {content}
    </Pressable>
  );
}

export function ToggleRow({
  title,
  body,
  value,
  onValueChange,
  icon,
}: {
  title: string;
  body?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  icon?: IconName;
}) {
  const theme = useTheme();
  const haptics = useHaptics();

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={title}
      accessibilityHint={body}
      onPress={() => {
        haptics.selection();
        onValueChange(!value);
      }}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
    >
      {icon ? (
        <View style={[styles.rowIcon, { backgroundColor: theme.colors.surfaceMuted }]}>
          <Ionicons name={icon} size={19} color={theme.colors.primary} />
        </View>
      ) : null}
      <View style={styles.rowCopy}>
        <AppText variant="labelStrong">{title}</AppText>
        {body ? (
          <AppText variant="caption" color={theme.colors.textMuted}>
            {body}
          </AppText>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={(next) => {
          haptics.selection();
          onValueChange(next);
        }}
        trackColor={{ false: theme.colors.surfaceMuted, true: theme.colors.primary }}
        thumbColor={value ? theme.colors.onPrimary : theme.colors.textMuted}
        ios_backgroundColor={theme.colors.surfaceMuted}
      />
    </Pressable>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const theme = useTheme();
  const haptics = useHaptics();
  return (
    <View
      style={[
        styles.segmented,
        { backgroundColor: theme.colors.surfaceMuted, borderColor: theme.colors.border },
      ]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            onPress={() => {
              haptics.selection();
              onChange(option.value);
            }}
            style={[
              styles.segment,
              selected && {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <AppText
              variant="label"
              color={selected ? theme.colors.text : theme.colors.textMuted}
              numberOfLines={1}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ProgressBar({
  progress,
  accent,
  height = 4,
  style,
}: {
  progress: number;
  accent?: string;
  height?: number;
  style?: ViewStyle;
}) {
  const theme = useTheme();
  const value = Math.max(0, Math.min(100, progress));
  return (
    <View
      style={[
        styles.progressTrack,
        { height, borderRadius: height, backgroundColor: theme.colors.surfaceMuted },
        style,
      ]}
    >
      <View
        style={{
          width: `${value}%`,
          height,
          borderRadius: height,
          backgroundColor: accent ?? theme.colors.primary,
        }}
      />
    </View>
  );
}

export function Avatar({
  name,
  uri,
  size = 48,
  ring = false,
}: {
  name?: string | null;
  uri?: string | null;
  size?: number;
  ring?: boolean;
}) {
  const theme = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: ring ? 2 : 1,
        borderColor: ring ? theme.colors.gold : theme.colors.border,
        backgroundColor: theme.colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: '100%', height: '100%' }}
          contentFit="cover"
          accessibilityLabel={name ? `${name}'s profile photo` : 'Profile photo'}
        />
      ) : (
        <AppText variant="labelStrong" color={theme.colors.primary} style={{ fontSize: size * 0.34 }}>
          {getInitials(name)}
        </AppText>
      )}
    </View>
  );
}

export function HorizontalChips({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chipRow}
    >
      {children}
    </ScrollView>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <AppText variant="label" color={theme.colors.textSecondary} style={styles.fieldLabel}>
      {children}
    </AppText>
  );
}

export function ChoiceCard({
  title,
  body,
  selected,
  onPress,
  icon,
  accent,
  right,
}: {
  title: string;
  body?: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  accent?: string;
  right?: ReactNode;
}) {
  const theme = useTheme();
  const haptics = useHaptics();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={title}
      accessibilityHint={body}
      onPress={() => {
        haptics.selection();
        onPress?.();
      }}
      style={({ pressed }) => [
        styles.choice,
        {
          backgroundColor: selected ? theme.colors.primarySoft : theme.colors.surface,
          borderColor: selected ? theme.colors.primary : theme.colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      {icon ? (
        <View
          style={[
            styles.choiceIcon,
            { backgroundColor: accent ? `${accent}1A` : theme.colors.surfaceMuted },
          ]}
        >
          <Ionicons name={icon} size={20} color={accent ?? theme.colors.primary} />
        </View>
      ) : null}
      <View style={styles.rowCopy}>
        <AppText variant="labelStrong">{title}</AppText>
        {body ? (
          <AppText variant="caption" color={theme.colors.textMuted}>
            {body}
          </AppText>
        ) : null}
      </View>
      {right}
      {selected ? (
        <Ionicons name="checkmark-circle" size={20} color={theme.colors.primary} />
      ) : null}
    </Pressable>
  );
}

export const inputStyle = (theme: ReturnType<typeof useTheme>) => ({
  backgroundColor: theme.colors.input,
  borderColor: theme.colors.border,
  borderWidth: 1,
  borderRadius: radius.md,
  minHeight: 50,
  paddingHorizontal: spacing.md,
  paddingVertical: 12,
  color: theme.colors.text,
});

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  chipRow: {
    gap: spacing.xs,
    paddingRight: spacing.lg,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    minHeight: 50,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 12,
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowCopy: {
    flex: 1,
    gap: 2,
  },
  segmented: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  segment: {
    flex: 1,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'transparent',
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  progressTrack: {
    overflow: 'hidden',
    width: '100%',
  },
  fieldLabel: {
    marginBottom: 7,
    marginTop: 2,
  },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  choiceIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
