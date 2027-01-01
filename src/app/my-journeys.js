import { Link, router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { NotificationsLink } from '../components/notifications-link';
import { OnboardingAction, OnboardingScreen, onboardingStyles } from '../components/onboarding-screen';
import { usePreviewSession } from '../preview/session';
import { berthLabel, formatJourneyDate } from '../utils/journey-display';

export default function MyJourneysScreen() {
  const { journeys } = usePreviewSession();
  const verifiedJourneys = journeys
    .filter((journey) => journey.membership_status === 'verified')
    .sort((a, b) => a.service_date.localeCompare(b.service_date));
  const expiredJourneys = journeys
    .filter((journey) => journey.membership_status === 'expired')
    .sort((a, b) => b.service_date.localeCompare(a.service_date));
  const nextJourney = verifiedJourneys[0];

  return (
    <OnboardingScreen
      backLabel="Back"
      backHref="/choose-alias"
      title="My Journeys"
      description="Review your verified journeys and past verifications."
    >
      <View style={styles.topActions}>
        <OnboardingAction
          label="Look up a booking"
          onPress={() => router.push({ pathname: '/verify-journey', params: { from: 'journeys' } })}
        />
        <View style={styles.utilityLinks}>
          {nextJourney && <NotificationsLink journeyId={nextJourney.journey_id} />}
          <Link href="/profile" style={styles.link}>Profile & settings</Link>
        </View>
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Verified</Text>
        {verifiedJourneys.length ? (
          verifiedJourneys.map((journey) => <JourneyCard key={journey.membership_id} journey={journey} />)
        ) : (
          <Text style={styles.meta}>No verified journeys yet.</Text>
        )}
      </View>

      {expiredJourneys.length > 0 && (
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Expired</Text>
          {expiredJourneys.map((journey) => <JourneyCard key={journey.membership_id} journey={journey} />)}
        </View>
      )}
    </OnboardingScreen>
  );
}

/** @param {{ journey: import('../preview/journeys').PreviewJourney }} props */
function JourneyCard({ journey }) {
  const { train_label, origin_name, destination_name, class_code, status_label } = journey.mock_display;
  const verified = journey.membership_status === 'verified';
  const date = formatJourneyDate(journey.service_date);
  const berth = berthLabel(journey.current_berth_type);

  return (
    <Link href={{ pathname: '/journey-details', params: { journeyId: journey.journey_id } }} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${train_label}, ${origin_name} to ${destination_name}, ${date}, class ${class_code}, ${berth} berth, ${status_label}`}
        accessibilityHint="Opens journey details"
        style={({ pressed }) => [
          styles.card,
          verified && styles.verifiedCard,
          pressed && onboardingStyles.pressed,
        ]}
      >
        <Text style={styles.train}>{train_label}</Text>
        <Text style={styles.route}>{origin_name} → {destination_name}</Text>
        <Text style={styles.meta}>
          {date} · {class_code} · {berth} berth
        </Text>
        {!verified && <Text style={styles.expired}>{status_label}</Text>}
        <Text style={styles.detailsLink}>View details <Text aria-hidden>›</Text></Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  topActions: {
    marginTop: 22,
    gap: 4,
  },
  utilityLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 10,
  },
  section: {
    marginTop: 18,
    gap: 10,
  },
  sectionTitle: {
    ...onboardingStyles.label,
    fontSize: 17,
    lineHeight: 23,
  },
  card: {
    borderWidth: 1,
    borderColor: '#CDD7CF',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    padding: 14,
    gap: 5,
  },
  verifiedCard: {
    backgroundColor: '#EAF0EB',
  },
  train: {
    color: '#003D32',
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '700',
  },
  route: {
    color: '#101820',
    fontSize: 15,
    lineHeight: 21,
  },
  meta: {
    color: '#4B5563',
    fontSize: 14,
    lineHeight: 20,
  },
  expired: {
    color: '#7A4C10',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  detailsLink: {
    marginTop: 7,
    color: '#003D32',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  link: {
    alignSelf: 'flex-start',
    paddingRight: 12,
    paddingVertical: 12,
    color: '#003D32',
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
    textDecorationLine: 'underline',
  },
});
