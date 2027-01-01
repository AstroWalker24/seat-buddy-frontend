import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AliasField } from '../components/alias-field';
import { OnboardingAction, OnboardingScreen, onboardingStyles } from '../components/onboarding-screen';
import { usePreviewSession } from '../preview/session';
import { normalizeAlias, validateAlias } from '../utils/alias';

export default function ChooseAliasScreen() {
  const { alias: savedAlias, setAlias } = usePreviewSession();
  const [input, setInput] = useState(savedAlias ?? '');
  const [submitted, setSubmitted] = useState(false);
  const [editing, setEditing] = useState(!savedAlias);
  const saved = Boolean(savedAlias) && !editing;
  const alias = normalizeAlias(input);
  const validationMessage = validateAlias(alias);
  const error = submitted ? validationMessage : '';
  const previewAlias = saved ? savedAlias : validationMessage ? '' : alias;

  function saveAlias() {
    setSubmitted(true);
    if (validationMessage) return;

    setAlias(alias);
    setEditing(false);
  }

  return (
    <OnboardingScreen
      backLabel="Welcome"
      backHref="/"
      title="Choose your alias"
      description="Fellow passengers will see this name in matches and conversations. Pick something that keeps your identity private."
    >
      {!saved && <AliasField value={input} error={error} onChangeText={setInput} onSubmit={saveAlias} />}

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
        <OnboardingAction
          label={saved ? 'Look up a booking' : 'Save alias'}
          onPress={saved ? () => router.push('/verify-journey') : saveAlias}
        />
        {saved && (
          <>
            <OnboardingAction
              label="My Journeys"
              onPress={() => router.push('/my-journeys')}
              secondary
            />
            <OnboardingAction
              label="Edit alias"
              onPress={() => {
                setInput(savedAlias ?? '');
                setSubmitted(false);
                setEditing(true);
              }}
              secondary
            />
            <OnboardingAction
              label="Profile & settings"
              onPress={() => router.push('/profile')}
              secondary
            />
          </>
        )}
        <Text accessibilityLiveRegion="polite" style={styles.previewNote}>
          {saved
            ? 'Alias saved for this preview.'
            : 'Alias changes are temporary in this preview.'}
        </Text>
      </View>
    </OnboardingScreen>
  );
}

const styles = {
  ...onboardingStyles,
  ...StyleSheet.create({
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
  }),
};
