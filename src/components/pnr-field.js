import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { onboardingStyles as styles } from './onboarding-screen';

/** @param {{
 *   value: string,
 *   error: string,
 *   onChangeText: (value: string) => void,
 *   onSubmit: () => void,
 * }} props */
export function PnrField({ value, error, onChangeText, onSubmit }) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>PNR</Text>
      <TextInput
        accessibilityLabel="PNR"
        accessibilityHint="Enter the 10-digit number from your train ticket"
        autoComplete="off"
        inputMode="numeric"
        placeholder="10-digit number"
        placeholderTextColor="#66736E"
        returnKeyType="done"
        value={value}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChangeText={(text) => onChangeText(text.trim())}
        onSubmitEditing={onSubmit}
        style={[styles.input, focused && styles.inputFocused, error ? styles.inputError : null]}
      />
      <Text accessibilityLiveRegion="polite" style={[styles.hint, error ? styles.error : null]}>
        {error || 'Use the sample PNR for this preview.'}
      </Text>
    </View>
  );
}
