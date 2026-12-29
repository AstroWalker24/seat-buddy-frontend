import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AliasField } from '../components/alias-field';
import { OnboardingAction, OnboardingScreen, onboardingStyles } from '../components/onboarding-screen';
import { mockProfile } from '../mocks/fixtures';
import { usePreviewSession } from '../preview/session';
import { normalizeAlias, validateAlias } from '../utils/alias';
import { formatJourneyDate } from '../utils/journey-display';

const memberSince = formatJourneyDate(mockProfile.created_at);

/** @typedef {'view' | 'edit' | 'signout'} ProfileMode */

export default function ProfileScreen() {
  const { alias, setAlias, signOut } = usePreviewSession();
  const [mode, setMode] = useState(/** @type {ProfileMode} */ ('view'));
  const [draft, setDraft] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [feedback, setFeedback] = useState('');

  const normalized = normalizeAlias(draft);
  const error = submitted ? validateAlias(normalized) : '';

  function editAlias() {
    setDraft(alias ?? '');
    setSubmitted(false);
    setFeedback('');
    setMode('edit');
  }

  function saveAlias() {
    setSubmitted(true);
    if (validateAlias(normalized)) return;

    setAlias(normalized);
    setMode('view');
    setFeedback('Alias updated.');
  }

  function confirmSignOut() {
    router.dismissTo('/');
    signOut();
  }

  return (
    <OnboardingScreen
      backLabel="Back"
      backHref="/choose-alias"
      title="Profile & settings"
      description="Manage the alias other passengers see and your preview session."
    >
      <View style={styles.profile}>
        <View style={styles.avatar} aria-hidden>
          <Text style={styles.initial}>{alias?.[0].toUpperCase()}</Text>
        </View>
        <View style={styles.profileCopy}>
          <Text style={styles.caption}>Your public alias</Text>
          <Text style={styles.alias}>{alias}</Text>
        </View>
      </View>

      {mode === 'edit' ? (
        <>
          <AliasField value={draft} error={error} onChangeText={setDraft} onSubmit={saveAlias} />
          <View style={onboardingStyles.actions}>
            <OnboardingAction label="Save alias" onPress={saveAlias} />
            <OnboardingAction label="Cancel" onPress={() => setMode('view')} secondary />
          </View>
        </>
      ) : (
        <>
          {feedback ? <Text accessibilityRole="alert" style={styles.feedback}>{feedback}</Text> : null}
          <View style={styles.section}>
            <OnboardingAction label="Edit alias" onPress={editAlias} secondary />
          </View>
          <View style={styles.account}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>Account</Text>
            <Text style={styles.detail}>Member since {memberSince} · Mock account</Text>
            {mode === 'signout' ? (
              <View style={styles.confirmation}>
                <Text accessibilityRole="alert" style={styles.sectionTitle}>Sign out of the preview?</Text>
                <Text style={styles.detail}>Signing out clears your changes for this preview and returns you to Welcome.</Text>
                <OnboardingAction label="Confirm sign out" onPress={confirmSignOut} />
                <OnboardingAction label="Stay signed in" onPress={() => setMode('view')} secondary />
              </View>
            ) : (
              <View style={styles.signOutAction}>
                <OnboardingAction label="Sign out" onPress={() => setMode('signout')} secondary />
              </View>
            )}
          </View>
        </>
      )}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  profile: {
    marginTop: 22,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    backgroundColor: '#EAF0EB',
  },
  avatar: {
    width: 44,
    minHeight: 44,
    borderRadius: 22,
    backgroundColor: '#D4E4D8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    color: '#003D32',
    fontSize: 19,
    fontWeight: '700',
  },
  profileCopy: {
    flex: 1,
    gap: 3,
  },
  caption: {
    color: '#43574D',
    fontSize: 13,
    lineHeight: 18,
  },
  alias: {
    color: '#101820',
    fontSize: 20,
    lineHeight: 27,
    fontWeight: '700',
  },
  feedback: {
    marginTop: 10,
    color: '#003D32',
    fontSize: 14,
    lineHeight: 20,
  },
  section: {
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  account: {
    marginTop: 14,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#CDD7CF',
    gap: 5,
  },
  sectionTitle: {
    color: '#101820',
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 23,
  },
  detail: {
    color: '#4B5563',
    fontSize: 14,
    lineHeight: 20,
  },
  confirmation: {
    marginTop: 12,
    padding: 14,
    gap: 8,
    borderRadius: 12,
    backgroundColor: '#EAF0EB',
  },
  signOutAction: {
    alignSelf: 'flex-start',
  },
});
