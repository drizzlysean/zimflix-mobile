import { Text, type TextProps, type TextStyle } from 'react-native';

import { useTheme } from '@/theme/theme-provider';
import { type } from '@/theme/tokens';

export type AppTextVariant = keyof typeof type;

type AppTextProps = TextProps & {
  variant?: AppTextVariant;
  color?: string;
  align?: TextStyle['textAlign'];
  weight?: 'regular' | 'medium' | 'bold';
};

export function AppText({
  variant = 'body',
  color,
  align,
  style,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  return (
    <Text
      {...rest}
      style={[
        type[variant],
        { color: color ?? theme.colors.text },
        align ? { textAlign: align } : null,
        style,
      ]}
    />
  );
}
