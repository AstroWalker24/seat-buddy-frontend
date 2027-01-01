import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { OnboardingAction, OnboardingScreen, onboardingStyles } from '../components/onboarding-screen';
import { mockBerthCapabilities } from '../mocks/fixtures';
import { findPreviewJourney } from '../preview/matches';
import { usePreviewSession } from '../preview/session';
import { berthLabel, berthLabels } from '../utils/journey-display';

export default function BerthPreferencesRoute() {
  const { journeyId, from } = useLocalSearchParams();
  const fromDetails = from === 'journey-details';
  const { journeys } = usePreviewSession();
  const journey = findPreviewJourney(journeys, journeyId);
  const classCode = /** @type {keyof typeof mockBerthCapabilities | undefined} */ (journey?.mock_display.class_code);
  const supported = classCode && mockBerthCapabilities[classCode];

  if (!journey || !supported?.includes(journey.current_berth_type)) {
    return (
      <OnboardingScreen
        backLabel={fromDetails ? 'My Journeys' : 'Journey verification'}
        backHref={fromDetails ? '/my-journeys' : '/verify-journey'}
        title="Verify a journey first"
        description="Your verified ticket determines which berth types are available."
      />
    );
  }

  return <BerthPreferences key={journey.journey_id} journey={journey} supported={supported} fromDetails={fromDetails} />;
}

/** @param {{ journey: import('../preview/journeys').PreviewJourney, supported: string[], fromDetails: boolean }} props */
function BerthPreferences({ journey, supported, fromDetails }) {
  const { preferences, savePreference } = usePreviewSession();
  const existing = preferences[journey.membership_id];
  const [desired, setDesired] = useState(existing?.desired_types ?? []);
  const [discoverable, setDiscoverable] = useState(existing?.is_discoverable ?? false);
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState(Boolean(existing));

  const missingDesired = discoverable && desired.length === 0;
  const showError = submitted && missingDesired;
  const options = Object.entries(berthLabels).filter(([value]) => supported.includes(value));
  const current = berthLabel(journey.current_berth_type);
  const savedBerths = options.filter(([value]) => desired.includes(value)).map(([, label]) => label);

  /** @param {string} value */
  function toggleBerth(value) {
    setDesired((selection) => selection.includes(value)
      ? selection.filter((berth) => berth !== value)
      : [...selection, value]);
  }

  function savePreferences() {
    setSubmitted(true);
    if (missingDesired) return;
    savePreference(journey.membership_id, {
      desired_types: desired,
      is_discoverable: discoverable,
    });
    setSaved(true);
  }

  return (
    <OnboardingScreen
      backLabel={fromDetails ? 'Journey details' : 'Verified journey'}
      backHref={fromDetails
        ? { pathname: '/journey-details', params: { journeyId: journey.journey_id } }
        : '/verify-journey'}
      title={saved ? 'Preferences saved' : 'Berth preferences'}
      description={saved ? 'These choices are saved for this preview.' : 'Choose which berths you’d consider exchanging for.'}
    >
      <View style={styles.ticket}>
        <Text style={styles.ticketTrain}>
          {journey.mock_display.train_label} · {journey.mock_display.class_code}
        </Text>
        <Text style={styles.ticketMeta}>Current berth</Text>
        <Text style={styles.currentBerth}>{current}</Text>
      </View>

      {saved ? (
        <View style={styles.section}>
          <Text style={styles.label}>Desired berths</Text>
          <Text style={styles.detail}>{savedBerths.length ? savedBerths.join(', ') : 'None selected'}</Text>
          <View style={styles.divider} />
          <Text style={styles.label}>Discovery</Text>
          <Text style={styles.detail}>{discoverable ? 'On for this journey' : 'Off for this journey'}</Text>
        </View>
      ) : (
        <>
          <View style={styles.section}>
            <Text style={styles.label}>Desired berths</Text>
            <Text style={styles.hint}>Select all you’d consider.</Text>
            <View style={styles.options}>
              {options.map(([value, label]) => {
                const selected = desired.includes(value);
                return (
                  <Pressable
                    key={value}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selected }}
                    onPress={() => toggleBerth(value)}
                    style={({ pressed }) => [
                      styles.option,
                      selected && styles.optionSelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View aria-hidden style={[styles.checkBox, selected && styles.checkBoxSelected]}>
                      {selected && <Text style={styles.checkMark}>✓</Text>}
                    </View>
                    <Text style={styles.optionLabel}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
            {showError && (
              <Text accessibilityRole="alert" style={[styles.hint, styles.error]}>
                Select at least one desired berth to turn on discovery.
              </Text>
            )}
          </View>

          <View style={styles.discovery}>
            <View style={styles.discoveryCopy}>
              <Text style={styles.label}>Show me in matches</Text>
              <Text style={styles.hint}>
                Passengers with compatible preferences can find you on this journey.
              </Text>
            </View>
            <Switch
              accessibilityLabel="Show me in matches"
              value={discoverable}
              onValueChange={setDiscoverable}
              trackColor={{ false: '#ADB9B2', true: '#356B5B' }}
              ios_backgroundColor="#ADB9B2"
            />
          </View>
        </>
      )}

      <View style={styles.actions}>
        {saved ? (
          <>
            <OnboardingAction
              label="View matches"
              onPress={() => router.push({
                pathname: '/discover-matches',
                params: { journeyId: journey.journey_id },
              })}
            />
            <OnboardingAction label="Edit preferences" onPress={() => setSaved(false)} secondary />
          </>
        ) : (
          <OnboardingAction label="Save preferences" onPress={savePreferences} />
        )}
      </View>
    </OnboardingScreen>
  );
}

const styles = {
  ...onboardingStyles,
  ...StyleSheet.create({
    ticket: {
      marginTop: 22,
      padding: 16,
      gap: 4,
      borderRadius: 12,
      backgroundColor: '#EAF0EB',
    },
    ticketTrain: {
      color: '#003D32',
      fontSize: 15,
      lineHeight: 21,
      fontWeight: '700',
      marginBottom: 5,
    },
    ticketMeta: {
      color: '#43574D',
      fontSize: 13,
      lineHeight: 18,
    },
    currentBerth: {
      color: '#101820',
      fontSize: 19,
      lineHeight: 24,
      fontWeight: '700',
    },
    section: {
      marginTop: 22,
      gap: 5,
    },
    detail: {
      color: '#4B5563',
      fontSize: 15,
      lineHeight: 22,
    },
    options: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 6,
    },
    option: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: '#8A968F',
      borderRadius: 10,
      backgroundColor: '#FFFFFF',
    },
    optionSelected: {
      borderColor: '#003D32',
      backgroundColor: '#EAF0EB',
    },
    checkBox: {
      width: 16,
      height: 16,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: '#66736E',
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkBoxSelected: {
      borderColor: '#003D32',
      backgroundColor: '#003D32',
    },
    checkMark: {
      color: '#FFFFFF',
      fontSize: 11,
      lineHeight: 13,
      fontWeight: '700',
      includeFontPadding: false,
    },
    optionLabel: {
      color: '#101820',
      fontSize: 14,
      fontWeight: '600',
      flexShrink: 1,
    },
    discovery: {
      marginTop: 20,
      paddingTop: 18,
      borderTopWidth: 1,
      borderTopColor: '#CDD7CF',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    discoveryCopy: {
      flex: 1,
      gap: 4,
    },
    divider: {
      height: 1,
      backgroundColor: '#CDD7CF',
      marginVertical: 9,
    },
  }),
};
