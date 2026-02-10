import { View, Text, TextInput, ViewStyle } from 'react-native';
import React from 'react';

interface InputProps {
  placeholder: string;
  secureTextEntry?: boolean;
  value?: string;
  onChangeText: (text: string) => void;
  onSubmitEditing: () => void;
  returnKeyType?: string;
  autoCapitalize?: string;
  autoCorrect?: boolean;
  keyboardType?: string;
  maxLength?: number;
  editable?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  placeholderTextColor?: string;
  underlineColorAndroid?: string;
  style?: ViewStyle;
}

const Input = ({
  placeholder,
  secureTextEntry,
  value,
  onChangeText,
  onSubmitEditing,
  returnKeyType,
  autoCapitalize,
  autoCorrect,
  keyboardType,
  maxLength,
  editable,
  multiline,
  numberOfLines,
  placeholderTextColor,
  underlineColorAndroid,
  style
}: InputProps) => {
  return (
    <>
      <TextInput 
        placeholder={placeholder}
        secureTextEntry={secureTextEntry}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        returnKeyType={returnKeyType}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        keyboardType={keyboardType}
        maxLength={maxLength}
        editable={editable}
        multiline={multiline}
        numberOfLines={numberOfLines}
        placeholderTextColor={placeholderTextColor}
        underlineColorAndroid={underlineColorAndroid}
        style={style}
      />
    </>
  );
};

export default Input;
