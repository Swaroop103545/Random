import { View, Text, TouchableOpacity, ViewStyle } from 'react-native';
import React from 'react';

interface ButtonProps {
  title: string;
  onPress: () => void;
  color?: string;
  mode?: string;
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  style?: ViewStyle;
  labelStyle?: any;
  contentStyle?: any;
  uppercase?: boolean;
  accessibilityLabel?: string;
  testID?: string;
  accessibilityHint?: string;
  accessibilityRole?: string;
  accessibilityStates?: string[];
  accessibilityValue?: any;
  accessibilityLiveRegion?: 'none' | 'polite' | 'assertive';
  accessibilityComponentType?:
    | 'none'
    | 'button'
    | 'radiobutton_checked'
    | 'radiobutton_unchecked';
}

const Button = ({
  title,
  onPress,
  color,
  mode,
  disabled,
  loading,
  icon,
  style,
  labelStyle,
  contentStyle,
  uppercase,
  accessibilityLabel,
  testID,
  accessibilityHint,
  accessibilityRole,
  accessibilityStates,
  accessibilityValue,
  accessibilityLiveRegion,
  accessibilityComponentType,
}: ButtonProps) => {
  return (
    <>
      <TouchableOpacity testID={testID} accessibilityLabel={accessibilityLabel} onPress={onPress} style={style}>
        <Text style={labelStyle}>{title}</Text>
      </TouchableOpacity>
    </>
  );
};

export default Button;
