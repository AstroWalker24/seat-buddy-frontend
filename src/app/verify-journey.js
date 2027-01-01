import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { liveBookingLookupEnabled, lookupLiveBooking } from '../api/booking-lookup';
import { NotificationsLink } from '../components/notifications-link';
import { OnboardingAction, OnboardingScreen, onboardingStyles } from '../components/onboarding-screen';
import { PnrField } from '../components/pnr-field';
import { mockJourneys, mockVerification } from '../mocks/fixtures';
import { bookingSamplePnr, lookupPreviewBooking } from '../preview/booking-lookup';
import { isPnr } from '../preview/journeys';
import { formatJourneyDate } from '../utils/journey-display';

const journey = mockJourneys[0];
const journeyDate = formatJourneyDate(journey.service_date);

const screens = {
  entry: {
    title: 'Look up a booking',
    description: 'Use a sample 10-digit PNR to preview the booking details.',
  },
  checking: {
    title: 'Checking your ticket',
    description: 'Looking up the booking.',
  },
  found: {
    title: 'Booking found',
    description: 'Review the reported trip details. Passenger verification is a separate step.',
  },
  choose: {
    title: 'Choose a demo passenger',
    description: 'Select a position on the sample ticket to try the mock exchange flow.',
  },
  verified: {
    title: 'Demo journey verified',
    description: 'Review your sample journey below.',
  },
  notFound: {
    title: 'Booking not found',
    description: 'Check the number or use the sample PNR to try the preview.',
  },
  unavailable: {
    title: 'Booking lookup is temporarily unavailable',
    description: 'Try again shortly.',
  },
};

export default function VerifyJourneyScreen() {
  const { from } = useLocalSearchParams();
  const fromJourneys = from === 'journeys';
  const [step, setStep] = useState(/** @type {keyof typeof screens} */ ('entry'));
  const [accessToken, setAccessToken] = useState('');
  const [pnr, setPnr] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(
    /** @type {ReturnType<typeof lookupPreviewBooking> | null} */ (null)
  );
  const [position, setPosition] = useState(/** @type {number | null} */ (null));
  const activeLookup = useRef(/** @type {AbortController | null} */ (null));

  useEffect(() => () => {
    activeLookup.current?.abort();
    activeLookup.current = null;
  }, []);

  /** @param {string} value */
  function checkTicket(value, useSample = false) {
    if (activeLookup.current) return;
    if (!isPnr(value)) {
      setError('Enter a 10-digit PNR.');
      return;
    }

    const live = liveBookingLookupEnabled && !useSample;
    const token = accessToken.trim();
    if (live && !token) {
      setError('Enter your Seat Buddy access token first.');
      return;
    }

    Keyboard.dismiss();
    setError('');
    setPosition(null);
    setResult(null);
    if (!live) {
      const lookup = lookupPreviewBooking(value);
      if (!useSample) setPnr('');
      setResult(lookup);
      setStep(lookup.state);
      return;
    }

    const controller = new AbortController();
    activeLookup.current = controller;
    setStep('checking');
    void (async () => {
      const lookup = await lookupLiveBooking(value, token, controller);
      if (activeLookup.current !== controller) return;
      activeLookup.current = null;
      if ('error' in lookup) {
        setError(lookup.error);
        setStep('entry');
        return;
      }
      if (lookup.state === 'found') setPnr('');
      setResult(lookup);
      setStep(lookup.state);
    })();
  }

  const screen = step === 'entry' && liveBookingLookupEnabled
    ? { ...screens.entry, description: 'Enter the PNR from a booking you are authorized to check.' }
    : screens[step];

  return (
    <OnboardingScreen
      backLabel={fromJourneys ? 'My Journeys' : 'Alias setup'}
      backHref={fromJourneys ? '/my-journeys' : '/choose-alias'}
      {...screen}
    >
      {step === 'entry' && (
        <>
          {liveBookingLookupEnabled && (
            <View style={styles.field}>
              <Text style={styles.label}>Seat Buddy access token</Text>
              <TextInput
                accessibilityLabel="Seat Buddy access token"
                placeholder="Development session token"
                placeholderTextColor="#66736E"
                autoCapitalize="none"
                autoComplete="off"
                autoCorrect={false}
                secureTextEntry
                value={accessToken}
                onChangeText={setAccessToken}
                style={styles.input}
              />
            </View>
          )}
          <PnrField
            value={pnr}
            error={error}
            onChangeText={(value) => {
              setPnr(value);
              setError('');
            }}
            onSubmit={() => checkTicket(pnr)}
          />
          <View style={styles.actions}>
            <OnboardingAction label="Check PNR" onPress={() => checkTicket(pnr)} />
            <OnboardingAction label="Use sample PNR" onPress={() => checkTicket(bookingSamplePnr, true)} secondary />
          </View>
        </>
      )}

      {step === 'checking' && (
        <ActivityIndicator accessibilityLabel="Checking ticket" color="#003D32" style={styles.spinner} />
      )}

      {step === 'found' && result?.state === 'found' && (
        <>
          <BookingDetails booking={result.booking} />
          <View style={styles.actions}>
            {result.canDemo && (
              <OnboardingAction label="Try mock passenger selection" onPress={() => setStep('choose')} />
            )}
            <OnboardingAction label="Check another PNR" onPress={() => setStep('entry')} secondary={result.canDemo} />
          </View>
        </>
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
            {!fromJourneys && (
              <OnboardingAction label="My Journeys" onPress={() => router.push('/my-journeys')} secondary />
            )}
            <View style={styles.notifications}>
              <NotificationsLink journeyId={journey.journey_id} />
            </View>
          </View>
        </>
      )}

      {(step === 'notFound' || step === 'unavailable') && (
        <View style={styles.actions}>
          <OnboardingAction label={step === 'unavailable' ? 'Try again' : 'Edit PNR'} onPress={() => setStep('entry')} />
          <OnboardingAction label="Use sample PNR" onPress={() => checkTicket(bookingSamplePnr, true)} secondary />
        </View>
      )}
    </OnboardingScreen>
  );
}

/** @param {{ booking: import('../preview/booking-lookup').BookingSummary }} props */
function BookingDetails({ booking }) {
  const { train_name, train_number, journey_date, train_class, boarding, reservation_end, chart_prepared, passenger_count } = booking;

  return (
    <View style={styles.summary}>
      <Text style={styles.trainName}>{train_name || train_number}</Text>
      {train_name && <Text style={styles.summaryMeta}>Train number · {train_number}</Text>}
      {journey_date && <Text style={styles.summaryMeta}>Journey date · {formatJourneyDate(journey_date)}</Text>}
      {train_class && <Text style={styles.summaryMeta}>Class · {train_class}</Text>}
      <View style={styles.route}>
        <Text style={styles.station}>Boarding · {boarding?.name || boarding?.code || 'Unavailable'}</Text>
        <Text style={styles.station}>Reserved to · {reservation_end?.name || reservation_end?.code || 'Unavailable'}</Text>
      </View>
      {typeof passenger_count === 'number' && (
        <Text style={styles.summaryMeta}>{passenger_count} {passenger_count === 1 ? 'passenger' : 'passengers'} on booking</Text>
      )}
      <Text style={styles.summaryMeta}>
        {typeof chart_prepared !== 'boolean' ? 'Chart status unavailable' : chart_prepared ? 'Chart prepared' : 'Chart not yet prepared'}
      </Text>
    </View>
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
