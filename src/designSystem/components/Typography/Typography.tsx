import { Text, type TextProps } from 'react-native';

import { typographyStyle, type TextLook } from '@/designSystem/components/Typography/Typography.style';

type TypographyProps = TextProps & TextLook;

export function Typography({ variant, weight, italic, underline, color, style, ...textProps }: TypographyProps) {
  return <Text {...textProps} style={[typographyStyle({ variant, weight, italic, underline, color }), style]} />;
}
