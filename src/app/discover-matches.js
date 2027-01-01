import { Link, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { OnboardingScreen, onboardingStyles } from '../components/onboarding-screen';
import { MatchCard } from '../components/match-card';
import { NotificationsLink } from '../components/notifications-link';
import { mockUiStates } from '../mocks/fixtures';
import { findPreviewJourney, getPreviewMatches } from '../preview/matches';
import { getRequestStatus } from '../preview/requests';
import { usePreviewSession } from '../preview/session';
import { berthLabel, formatJourneyDate } from '../utils/journey-display';

export default function DiscoverMatchesScreen() {
  const { journeyId } = useLocalSearchParams();
  const { journeys, preferences, requests } = usePreviewSession();
  const journey = findPreviewJourney(journeys, journeyId);
  const preference = journey && preferences[journey.membership_id];
  const backHref = journey
    ? { pathname: '/berth-preferences', params: { journeyId: journey.journey_id } }
    : '/verify-journey';

  if (!journey || !preference) {
    return (
      <OnboardingScreen
        backLabel={journey ? 'Berth preferences' : 'Journey verification'}
        backHref={backHref}
        title="Save your berth preferences first"
        description="Verify a journey and save your choices to preview matches."
      />
    );
  }

  const matches = getPreviewMatches(journey, preference);

  return (
    <OnboardingScreen
      backLabel="Berth preferences"
      backHref={backHref}
      title="Find matches"
      description="See passengers whose berth preferences work both ways."
    >
      <View style={styles.journey}>
        <Text style={styles.train}>{journey.mock_display.train_label} · {formatJourneyDate(journey.service_date)}</Text>
        <Text style={styles.route}>{journey.mock_display.origin_name} → {journey.mock_display.destination_name}</Text>
        <Text style={styles.route}>
          Your berth: {berthLabel(journey.current_berth_type)}
        </Text>
      </View>
      <View style={styles.utilityLinks}>
        <Link
          href={{ pathname: '/exchange-requests', params: { journeyId: journey.journey_id } }}
          style={styles.cardAction}
        >
          View requests
        </Link>
        <NotificationsLink journeyId={journey.journey_id} />
        <Link href="/profile" style={styles.cardAction}>
          Profile & settings
        </Link>
      </View>

      {!preference.is_discoverable ? (
        <EmptyState
          title="Discovery is off"
          message="Turn on Show me in matches in your berth preferences to see compatible passengers."
        />
      ) : matches.length === 0 ? (
        <EmptyState title={mockUiStates.no_match.title} message={mockUiStates.no_match.message} />
      ) : (
        <View style={styles.results}>
          <Text accessibilityRole="header" style={styles.resultsLabel}>
            {matches.length} {matches.length === 1 ? 'match' : 'matches'}
          </Text>
          {matches.map((match) => {
            const status = getRequestStatus(requests.find((request) => request.matchId === match.match_id));
            return (
              <MatchCard key={match.match_id} match={match}>
                {status && <Text style={styles.requestStatus}>{status.title}</Text>}
                <Link
                  href={{
                    pathname: '/exchange-request',
                    params: { journeyId: journey.journey_id, matchId: match.match_id },
                  }}
                  accessibilityLabel={`Review match with ${match.profile_alias}`}
                  style={styles.cardAction}
                >
                  Review match
                </Link>
              </MatchCard>
            );
          })}
        </View>
      )}
    </OnboardingScreen>
  );
}

/** @param {{ title: string, message: string }} props */
function EmptyState({ title, message }) {
  return (
    <View style={styles.empty}>
      <Text accessibilityRole="header" style={styles.resultsLabel}>{title}</Text>
      <Text style={styles.detail}>{message}</Text>
    </View>
  );
}

const styles = {
  ...onboardingStyles,
  ...StyleSheet.create({
    journey: {
      marginTop: 22,
      padding: 16,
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
    route: {
      color: '#43574D',
      fontSize: 14,
      lineHeight: 20,
    },
    results: {
      marginTop: 8,
      gap: 12,
    },
    resultsLabel: {
      color: '#101820',
      fontSize: 16,
      lineHeight: 22,
      fontWeight: '700',
    },
    empty: {
      marginTop: 8,
      paddingVertical: 14,
      gap: 6,
      borderTopWidth: 1,
      borderTopColor: '#CDD7CF',
    },
    detail: {
      color: '#4B5563',
      fontSize: 15,
      lineHeight: 22,
    },
    cardAction: {
      alignSelf: 'flex-start',
      paddingRight: 12,
      paddingVertical: 12,
      color: '#003D32',
      fontSize: 15,
      lineHeight: 20,
      fontWeight: '600',
      textDecorationLine: 'underline',
    },
    utilityLinks: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 10,
      marginTop: 6,
    },
    requestStatus: {
      color: '#43574D',
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 18,
    },
  }),
};
