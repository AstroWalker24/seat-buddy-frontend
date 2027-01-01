import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { MatchCard } from '../components/match-card';
import { OnboardingAction, OnboardingScreen, onboardingStyles } from '../components/onboarding-screen';
import { findPreviewJourney, getPreviewMatches } from '../preview/matches';
import { getRequestStatus } from '../preview/requests';
import { usePreviewSession } from '../preview/session';
import { berthLabel, formatJourneyDate } from '../utils/journey-display';

export default function ExchangeRequestScreen() {
  const { journeyId, matchId } = useLocalSearchParams();
  const { journeys, preferences, requests, sendRequest } = usePreviewSession();
  const journey = findPreviewJourney(journeys, journeyId);
  const match = journey && getPreviewMatches(journey, preferences[journey.membership_id])
    .find((candidate) => candidate.match_id === matchId);
  const backHref = journey
    ? { pathname: '/discover-matches', params: { journeyId: journey.journey_id } }
    : '/verify-journey';

  if (!journey || !match) {
    return (
      <OnboardingScreen
        backLabel={journey ? 'Matches' : 'Journey verification'}
        backHref={backHref}
        title="Match unavailable"
        description="Open a match from your current journey to review an exchange request."
      />
    );
  }

  const request = requests.find((item) => item.matchId === match.match_id);
  const status = getRequestStatus(request);

  return (
    <OnboardingScreen
      backLabel="Matches"
      backHref={backHref}
      title={status?.title ?? 'Request a berth exchange'}
      description={status?.description ?? `Ask ${match.profile_alias} if they’d like to discuss a berth exchange.`}
    >
      <View style={styles.journey}>
        <Text style={styles.train}>{journey.mock_display.train_label} · {formatJourneyDate(journey.service_date)}</Text>
        <Text style={styles.detail}>Your berth: {berthLabel(journey.current_berth_type)}</Text>
      </View>
      <MatchCard match={match} />

      <View style={styles.actions}>
        {status ? (
          <>
            {request?.state === 'accepted' && (
              <OnboardingAction
                label="Open chat"
                onPress={() => router.push({ pathname: '/chat', params: { requestId: request.id } })}
              />
            )}
            <OnboardingAction
              label="View requests"
              secondary={request?.state === 'accepted'}
              onPress={() => router.push({
                pathname: '/exchange-requests',
                params: { journeyId: journey.journey_id, direction: request?.direction },
              })}
            />
            <OnboardingAction label="Back to matches" onPress={() => router.dismissTo(backHref)} secondary />
          </>
        ) : (
          <>
            <Text style={styles.note}>
              An exchange is voluntary. Your railway reservation stays the same.
            </Text>
            <OnboardingAction label="Send mock request" onPress={() => sendRequest(match)} />
          </>
        )}
      </View>
    </OnboardingScreen>
  );
}

const styles = {
  ...onboardingStyles,
  ...StyleSheet.create({
    journey: {
      marginTop: 22,
      marginBottom: 12,
      padding: 14,
      gap: 4,
      borderRadius: 12,
      backgroundColor: '#EAF0EB',
    },
    train: {
      color: '#003D32',
      fontSize: 15,
      lineHeight: 21,
      fontWeight: '700',
    },
    detail: {
      color: '#43574D',
      fontSize: 14,
      lineHeight: 20,
    },
    note: {
      color: '#4B5563',
      fontSize: 14,
      lineHeight: 20,
    },
  }),
};
