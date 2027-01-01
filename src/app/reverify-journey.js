import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, View } from 'react-native';

import { OnboardingAction, OnboardingScreen, onboardingStyles } from '../components/onboarding-screen';
import { PnrField } from '../components/pnr-field';
import { mockUiStates } from '../mocks/fixtures';
import { canReverify, isPnr, reverifySamplePnr, unavailableSamplePnr } from '../preview/journeys';
import { usePreviewSession } from '../preview/session';

const steps = {
  entry: {
    title: 'Re-verify journey',
    description: 'Re-enter the PNR for your existing ticket to refresh verification.',
  },
  checking: {
    title: 'Checking your ticket',
    description: 'Comparing the sample booking with your saved journey.',
  },
  success: {
    title: 'Journey re-verified',
    description: 'Verification has been refreshed for this preview.',
  },
  notFound: {
    title: 'Booking did not match',
    description: 'Check the number for this journey or use the sample PNR to try again.',
  },
  unavailable: {
    title: mockUiStates.verification_unavailable.title,
    description: mockUiStates.verification_unavailable.message,
  },
};

export default function ReverifyJourneyRoute() {
  const { journeyId, membershipId } = useLocalSearchParams();
  const { journeys } = usePreviewSession();
  const journey = journeys.find((item) => item.journey_id === journeyId && item.membership_id === membershipId);

  if (!journey) {
    return (
      <OnboardingScreen
        backLabel="My Journeys"
        backHref="/my-journeys"
        title="Journey unavailable"
        description="Open an expired journey from My Journeys to re-verify it."
      />
    );
  }

  return <ReverifyJourney key={journey.membership_id} journey={journey} />;
}

/** @param {{ journey: import('../preview/journeys').PreviewJourney }} props */
function ReverifyJourney({ journey }) {
  const { reverifyMembership } = usePreviewSession();
  const [step, setStep] = useState(/** @type {keyof typeof steps} */ ('entry'));
  const [pnr, setPnr] = useState('');
  const [error, setError] = useState('');
  const timer = useRef(/** @type {ReturnType<typeof setTimeout> | null} */ (null));
  const detailsHref = { pathname: '/journey-details', params: { journeyId: journey.journey_id } };
  const eligible = canReverify(journey);
  const screen = eligible || step === 'success' ? steps[step] : {
    title: 'Re-verification unavailable',
    description: 'Re-verification is available for current journeys with expired verification.',
  };

  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current);
  }, []);

  /** @param {string} value */
  function checkTicket(value) {
    if (!eligible || timer.current !== null) return;
    if (!isPnr(value)) {
      setError('Enter a 10-digit PNR.');
      return;
    }

    const result = value === reverifySamplePnr ? 'success' : value === unavailableSamplePnr ? 'unavailable' : 'notFound';
    Keyboard.dismiss();
    setPnr('');
    setError('');
    setStep('checking');
    timer.current = setTimeout(() => {
      timer.current = null;
      if (result === 'success') reverifyMembership(journey.membership_id);
      setStep(result);
    }, 650);
  }

  return (
    <OnboardingScreen backLabel="Journey details" backHref={detailsHref} {...screen}>
      {eligible && step === 'entry' && (
        <>
          <PnrField
            value={pnr}
            error={error}
            onChangeText={(value) => {
              setPnr(value);
              setError('');
            }}
            onSubmit={() => checkTicket(pnr)}
          />
          <View style={onboardingStyles.actions}>
            <OnboardingAction label="Check PNR" onPress={() => checkTicket(pnr)} />
            <OnboardingAction label="Use sample PNR" onPress={() => checkTicket(reverifySamplePnr)} secondary />
          </View>
        </>
      )}
      {eligible && step === 'checking' && (
        <View style={onboardingStyles.actions}>
          <ActivityIndicator accessibilityLabel="Checking ticket" color="#003D32" />
        </View>
      )}
      {eligible && (step === 'notFound' || step === 'unavailable') && (
        <View style={onboardingStyles.actions}>
          <OnboardingAction label="Try again" onPress={() => setStep('entry')} />
          <OnboardingAction label="Use sample PNR" onPress={() => checkTicket(reverifySamplePnr)} secondary />
        </View>
      )}
      {step === 'success' && (
        <View style={onboardingStyles.actions}>
          <OnboardingAction label="View journey details" onPress={() => router.dismissTo(detailsHref)} />
        </View>
      )}
    </OnboardingScreen>
  );
}
