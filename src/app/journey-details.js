import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { OnboardingAction, OnboardingScreen, onboardingStyles } from '../components/onboarding-screen';
import { canReverify } from '../preview/journeys';
import { usePreviewSession } from '../preview/session';
import { berthLabel, formatJourneyDate } from '../utils/journey-display';

export default function JourneyDetailsScreen() {
  const { journeyId } = useLocalSearchParams();
  const { journeys } = usePreviewSession();
  const journey = journeys.find((item) => item.journey_id === journeyId);

  if (!journey) {
    return (
      <OnboardingScreen
        backLabel="My Journeys"
        backHref="/my-journeys"
        title="Journey unavailable"
        description="Choose a trip from My Journeys to view its details."
      />
    );
  }

  const { train_label, class_code, origin_name, destination_name, status_label } = journey.mock_display;
  const verified = journey.membership_status === 'verified';
  const expiry = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: journey.time_zone,
  }).format(new Date(journey.verification_expires_at));

  return (
    <OnboardingScreen
      backLabel="My Journeys"
      backHref="/my-journeys"
      title={train_label}
      description={`Service date · ${formatJourneyDate(journey.service_date)}`}
    >
      <View style={styles.routeCard}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Route</Text>
        <View style={styles.stations}>
          <View>
            <Text style={onboardingStyles.hint}>From</Text>
            <Text style={styles.station}>{origin_name} · {journey.origin.station_code}</Text>
          </View>
          <View>
            <Text style={onboardingStyles.hint}>To</Text>
            <Text style={styles.station}>{destination_name} · {journey.destination.station_code}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Ticket details</Text>
        <View style={styles.ticket}>
          <View style={styles.ticketField}>
            <Text style={onboardingStyles.hint}>Class</Text>
            <Text style={styles.value}>{class_code}</Text>
          </View>
          <View style={styles.ticketField}>
            <Text style={onboardingStyles.hint}>Current berth</Text>
            <Text style={styles.value}>{berthLabel(journey.current_berth_type)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Verification</Text>
        <Text style={[styles.status, !verified && styles.expired]}>{status_label}</Text>
        <Text style={styles.detail}>
          {verified ? 'Expires on' : 'Expired on'} {expiry}
        </Text>
      </View>

      {verified && (
        <View style={onboardingStyles.actions}>
          <OnboardingAction
            label="Berth preferences"
            onPress={() => router.push({
              pathname: '/berth-preferences',
              params: { journeyId: journey.journey_id, from: 'journey-details' },
            })}
          />
        </View>
      )}
      {canReverify(journey) && (
        <View style={onboardingStyles.actions}>
          <OnboardingAction
            label="Re-verify journey"
            onPress={() => router.push({
              pathname: '/reverify-journey',
              params: { journeyId: journey.journey_id, membershipId: journey.membership_id },
            })}
          />
        </View>
      )}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  routeCard: {
    marginTop: 22,
    padding: 16,
    gap: 10,
    borderRadius: 12,
    backgroundColor: '#EAF0EB',
  },
  sectionTitle: {
    color: '#101820',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
  },
  stations: {
    borderLeftWidth: 2,
    borderLeftColor: '#6B8C7C',
    paddingLeft: 12,
    gap: 12,
  },
  station: {
    color: '#003D32',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  section: {
    marginTop: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#CDD7CF',
    gap: 5,
  },
  ticket: {
    flexDirection: 'row',
    gap: 12,
  },
  ticketField: {
    flex: 1,
  },
  value: {
    color: '#101820',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  status: {
    color: '#003D32',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  expired: {
    color: '#7A4C10',
  },
  detail: {
    color: '#4B5563',
    fontSize: 14,
    lineHeight: 20,
  },
});
