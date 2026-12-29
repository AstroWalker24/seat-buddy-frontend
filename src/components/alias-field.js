import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { aliasHint } from '../utils/alias';
import { onboardingStyles as styles } from './onboarding-screen';

/** @param {{
 *   value: string,
 *   error: string,
 *   onChangeText: (value: string) => void,
 *   onSubmit: () => void,
 * }} props */
export function AliasField({ value, error, onChangeText, onSubmit }) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Alias</Text>
      <TextInput
        accessibilityLabel="Alias"
        accessibilityHint={aliasHint}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        placeholder="e.g. MayaR"
        placeholderTextColor="#66736E"
        returnKeyType="done"
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onSubmitEditing={onSubmit}
        style={[styles.input, focused && styles.inputFocused, error ? styles.inputError : null]}
      />
      <Text accessibilityLiveRegion="polite" style={[styles.hint, error ? styles.error : null]}>
        {error || aliasHint}
      </Text>
    </View>
  );
}
