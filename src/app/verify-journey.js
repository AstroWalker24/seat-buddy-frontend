import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { NotificationsLink } from '../components/notifications-link';
import { OnboardingAction, OnboardingScreen, onboardingStyles } from '../components/onboarding-screen';
import { mockJourneys, mockUiStates, mockVerification } from '../mocks/fixtures';
import { formatJourneyDate } from '../utils/journey-display';

// Reserved examples for this local preview. No ticket lookup is performed.
const samplePnr = '0000000001';
const unavailablePnr = '0000000002';
const journey = mockJourneys[0];
const journeyDate = formatJourneyDate(journey.service_date);

const screens = {
  entry: {
    title: 'Verify your journey',
    description: 'Enter the 10-digit PNR from your train ticket.',
  },
  checking: {
    title: 'Checking your ticket',
    description: 'Looking for passenger entries on the sample booking.',
  },
  choose: {
    title: 'Choose your passenger',
    description: 'Select your position on the ticket, counting from the top.',
  },
  verified: {
    title: 'Journey verified',
    description: 'Review your sample journey below.',
  },
  notFound: {
    title: 'No sample booking found',
    description: 'Check the number or use the sample PNR to try the preview.',
  },
  unavailable: {
    title: mockUiStates.verification_unavailable.title,
    description: mockUiStates.verification_unavailable.message,
  },
};

export default function VerifyJourneyScreen() {
  const [step, setStep] = useState(/** @type {keyof typeof screens} */ ('entry'));
  const [pnr, setPnr] = useState('');
  const [error, setError] = useState('');
  const [focused, setFocused] = useState(false);
  const [position, setPosition] = useState(/** @type {number | null} */ (null));
  const timer = useRef(/** @type {ReturnType<typeof setTimeout> | null} */ (null));

  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current);
  }, []);

  /** @param {string} value */
  function checkTicket(value) {
    if (timer.current !== null) return;
    if (!/^[0-9]{10}$/.test(value)) {
      setError('Enter a 10-digit PNR.');
      return;
    }

    let result = /** @type {keyof typeof screens} */ ('notFound');
    if (value === samplePnr) result = 'choose';
    if (value === unavailablePnr) result = 'unavailable';

    Keyboard.dismiss();
    setPnr('');
    setError('');
    setFocused(false);
    setPosition(null);
    setStep('checking');
    timer.current = setTimeout(() => {
      timer.current = null;
      setStep(result);
    }, 650);
  }

  return (
    <OnboardingScreen backLabel="Alias setup" backHref="/choose-alias" {...screens[step]}>
      {step === 'entry' && (
        <>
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
              value={pnr}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChangeText={(value) => {
                setPnr(value.trim());
                setError('');
              }}
              onSubmitEditing={() => checkTicket(pnr)}
              style={[styles.input, focused && styles.inputFocused, error ? styles.inputError : null]}
            />
            <Text accessibilityLiveRegion="polite" style={[styles.hint, error ? styles.error : null]}>
              {error || 'Use the sample PNR for this preview.'}
            </Text>
          </View>
          <View style={styles.actions}>
            <OnboardingAction label="Check PNR" onPress={() => checkTicket(pnr)} />
            <OnboardingAction label="Use sample PNR" onPress={() => checkTicket(samplePnr)} secondary />
          </View>
        </>
      )}

      {step === 'checking' && (
        <ActivityIndicator accessibilityLabel="Checking ticket" color="#003D32" style={styles.spinner} />
      )}

      {step === 'choose' && (
        <>
          <View accessibilityRole="radiogroup" accessibilityLabel="Passenger position" style={styles.field}>
            {mockVerification.candidates.map(({ position: candidate }) => {
              const selected = candidate === position;
              return (
                <Pressable
                  key={candidate}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  onPress={() => setPosition(candidate)}
                  style={({ pressed }) => [
                    styles.choice,
                    selected && styles.selectedChoice,
                    pressed && styles.pressed,
                  ]}
                >
                  <View aria-hidden style={[styles.radio, selected && styles.selectedRadio]}>
                    {selected && <View style={styles.radioDot} />}
                  </View>
                  <Text style={styles.choiceLabel}>Passenger {candidate}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.actions}>
            <OnboardingAction label="Confirm passenger" disabled={position === null} onPress={() => setStep('verified')} />
            <OnboardingAction label="Check another PNR" onPress={() => setStep('entry')} secondary />
          </View>
        </>
      )}

      {step === 'verified' && (
        <>
          <View style={styles.summary}>
            <Text style={styles.summaryMeta}>{journeyDate} · {journey.mock_display.class_code}</Text>
            <Text style={styles.trainName}>{journey.mock_display.train_label}</Text>
            <View style={styles.route}>
              <Text style={styles.station}>{journey.mock_display.origin_name}</Text>
              <Text style={styles.station}>{journey.mock_display.destination_name}</Text>
            </View>
            <Text style={styles.summaryMeta}>Passenger {position}</Text>
          </View>
          <View style={styles.actions}>
            <OnboardingAction
              label="Set berth preferences"
              onPress={() => router.push({
                pathname: '/berth-preferences',
                params: { journeyId: journey.journey_id },
              })}
            />
            <OnboardingAction label="Check another PNR" onPress={() => setStep('entry')} secondary />
            <View style={styles.notifications}>
              <NotificationsLink journeyId={journey.journey_id} />
            </View>
          </View>
        </>
      )}

      {(step === 'notFound' || step === 'unavailable') && (
        <View style={styles.actions}>
          <OnboardingAction label={step === 'unavailable' ? 'Try again' : 'Edit PNR'} onPress={() => setStep('entry')} />
          <OnboardingAction label="Use sample PNR" onPress={() => checkTicket(samplePnr)} secondary />
        </View>
      )}
    </OnboardingScreen>
  );
}

const styles = {
  ...onboardingStyles,
  ...StyleSheet.create({
    notifications: {
      alignSelf: 'center',
    },
    spinner: {
      alignSelf: 'flex-start',
      marginTop: 28,
    },
    choice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      minHeight: 54,
      borderWidth: 1,
      borderColor: '#8A968F',
      borderRadius: 12,
      backgroundColor: '#FFFFFF',
      padding: 14,
    },
    selectedChoice: {
      borderColor: '#003D32',
      backgroundColor: '#EAF0EB',
    },
    choiceLabel: {
      flex: 1,
      color: '#101820',
      fontSize: 16,
      fontWeight: '600',
    },
    radio: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: '#66736E',
      alignItems: 'center',
      justifyContent: 'center',
    },
    selectedRadio: {
      borderColor: '#003D32',
    },
    radioDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: '#003D32',
    },
    summary: {
      marginTop: 26,
      padding: 18,
      gap: 8,
      borderRadius: 12,
      backgroundColor: '#EAF0EB',
    },
    summaryMeta: {
      color: '#43574D',
      fontSize: 14,
      lineHeight: 20,
    },
    trainName: {
      color: '#003D32',
      fontSize: 21,
      lineHeight: 27,
      fontWeight: '700',
    },
    route: {
      borderLeftWidth: 2,
      borderLeftColor: '#6B8C7C',
      paddingLeft: 12,
      marginVertical: 6,
      gap: 10,
    },
    station: {
      color: '#101820',
      fontSize: 16,
      lineHeight: 22,
      fontWeight: '600',
    },
  }),
};
