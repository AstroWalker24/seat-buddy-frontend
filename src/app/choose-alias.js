import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const aliasHint = '3–24 characters. Use letters A–Z, numbers, or underscores.';

/** @param {string} alias */
function validateAlias(alias) {
  if (!alias) return 'Enter an alias to continue.';
  if (alias.length < 3 || alias.length > 24) return 'Use 3–24 characters.';
  if (!/^[a-zA-Z0-9_]+$/.test(alias)) {
    return 'Use letters A–Z, numbers, or underscores.';
  }
  return '';
}

export default function ChooseAliasScreen() {
  const [input, setInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState(false);
  const [focused, setFocused] = useState(false);
  const alias = input.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, '');
  const validationMessage = validateAlias(alias);
  const error = submitted ? validationMessage : '';
  const previewAlias = validationMessage ? '' : alias;

  function saveAlias() {
    setSubmitted(true);
    if (!validationMessage) setSaved(true);
  }

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.keyboardArea}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <Pressable
              accessibilityRole="button"
              onPress={goBack}
              style={({ pressed }) => [styles.back, pressed && styles.pressed]}
            >
              <Text style={styles.backSymbol} aria-hidden>‹</Text>
              <Text style={styles.backText}>Welcome</Text>
            </Pressable>

            <View style={styles.intro}>
              <Text accessibilityRole="header" style={styles.title}>
                Choose your alias
              </Text>
              <Text style={styles.description}>
                Fellow passengers will see this name in matches and conversations.
                Pick something that keeps your identity private.
              </Text>
            </View>

            {!saved && (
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
                  value={input}
                  onChangeText={setInput}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  onSubmitEditing={saveAlias}
                  style={[
                    styles.input,
                    focused && styles.inputFocused,
                    error ? styles.inputError : null,
                  ]}
                />
                <Text
                  accessibilityLiveRegion="polite"
                  style={[styles.hint, error ? styles.error : null]}
                >
                  {error || aliasHint}
                </Text>
              </View>
            )}

            <View style={styles.preview}>
              <View style={styles.avatar} aria-hidden>
                <Text style={styles.initial}>
                  {previewAlias ? previewAlias[0].toUpperCase() : '–'}
                </Text>
              </View>
              <View style={styles.previewCopy}>
                <Text style={styles.previewLabel}>Shown to fellow passengers</Text>
                <Text style={styles.previewAlias}>{previewAlias || 'Your alias'}</Text>
              </View>
            </View>

            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                onPress={saved ? () => setSaved(false) : saveAlias}
                style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
              >
                <Text style={styles.primaryButtonText}>
                  {saved ? 'Edit alias' : 'Save alias'}
                </Text>
              </Pressable>
              <Text accessibilityLiveRegion="polite" style={styles.previewNote}>
                {saved
                  ? 'Alias saved for this preview.'
                  : 'Alias changes are temporary in this preview.'}
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8F7F4',
  },
  keyboardArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 28,
  },
  content: {
    width: '100%',
    maxWidth: 432,
    alignSelf: 'center',
  },
  back: {
    minHeight: 44,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingRight: 12,
  },
  backSymbol: {
    color: '#003D32',
    fontSize: 29,
    lineHeight: 32,
  },
  backText: {
    color: '#003D32',
    fontSize: 15,
    fontWeight: '600',
  },
  intro: {
    marginTop: 28,
    gap: 10,
  },
  title: {
    color: '#003D32',
    fontSize: 34,
    lineHeight: 39,
    letterSpacing: -0.8,
    fontWeight: '700',
  },
  description: {
    color: '#4B5563',
    fontSize: 16,
    lineHeight: 24,
  },
  field: {
    gap: 8,
    marginTop: 30,
  },
  label: {
    color: '#101820',
    fontSize: 15,
    fontWeight: '700',
  },
  input: {
    minHeight: 54,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#8A968F',
    backgroundColor: '#FFFFFF',
    color: '#101820',
    fontSize: 17,
  },
  inputFocused: {
    borderColor: '#003D32',
    borderWidth: 2,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  inputError: {
    borderColor: '#A42932',
  },
  hint: {
    fontSize: 13,
    lineHeight: 19,
    color: '#4B5563',
  },
  error: {
    color: '#A42932',
  },
  preview: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginTop: 24,
    padding: 14,
    backgroundColor: '#EAF0EB',
    borderRadius: 12,
  },
  avatar: {
    width: 40,
    minHeight: 40,
    borderRadius: 20,
    backgroundColor: '#D4E4D8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    color: '#003D32',
    fontSize: 17,
    fontWeight: '700',
  },
  previewCopy: {
    flex: 1,
    gap: 2,
  },
  previewLabel: {
    color: '#43574D',
    fontSize: 13,
    lineHeight: 18,
  },
  previewAlias: {
    color: '#101820',
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '700',
  },
  actions: {
    marginTop: 28,
    gap: 10,
  },
  primaryButton: {
    minHeight: 52,
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#003D32',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
  previewNote: {
    color: '#4B5563',
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 19,
  },
});
