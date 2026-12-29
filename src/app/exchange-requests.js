import { Link, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OnboardingAction, OnboardingScreen, onboardingStyles } from '../components/onboarding-screen';
import { mockJourneys } from '../mocks/fixtures';
import { requestAlias, requestDecisions, requestLabels } from '../preview/requests';
import { usePreviewSession } from '../preview/session';
import { formatJourneyDate } from '../utils/journey-display';

/** @typedef {import('../preview/requests').RequestDecision} RequestDecision */
const decisionCopy = {
  accepted: {
    label: 'Accept',
    question: 'Accept this request?',
    detail: 'You’re agreeing to discuss a possible exchange.',
    confirmLabel: 'Confirm acceptance',
  },
  declined: {
    label: 'Decline',
    question: 'Decline this request?',
    detail: 'This closes the incoming invitation.',
    confirmLabel: 'Confirm decline',
  },
  cancelled: {
    label: 'Cancel request',
    question: 'Cancel this request?',
    detail: 'This withdraws your invitation.',
    confirmLabel: 'Confirm cancellation',
  },
};

const directions = /** @type {const} */ (['inbox', 'outbox']);

export default function ExchangeRequestsScreen() {
  const params = useLocalSearchParams();
  const { requests, updateRequest } = usePreviewSession();
  const [direction, setDirection] = useState(/** @type {import('../preview/requests').RequestDirection} */ (
    params.direction === 'outbox' ? 'outbox' : 'inbox'
  ));
  const [confirmation, setConfirmation] = useState(/** @type {{ id: string, decision: RequestDecision } | null} */ (null));
  const [feedback, setFeedback] = useState('');
  const journeyId = typeof params.journeyId === 'string' ? params.journeyId : undefined;
  const backHref = journeyId
    ? { pathname: '/discover-matches', params: { journeyId } }
    : '/verify-journey';
  const requestId = typeof params.requestId === 'string' ? params.requestId : undefined;
  const visible = requests.filter((request) =>
    requestId ? request.id === requestId : request.direction === direction
  );
  const ordered = [
    ...visible.filter((request) => request.state === 'pending'),
    ...visible.filter((request) => request.state !== 'pending'),
  ];

  return (
    <OnboardingScreen
      backLabel="Back"
      backHref={backHref}
      title={requestId ? 'Exchange request' : 'Exchange requests'}
      description="Review invitations to discuss a berth exchange."
    >
      {!requestId && (
        <View style={styles.segments}>
          {directions.map((value) => {
            const selected = direction === value;
            return (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  setDirection(value);
                  setConfirmation(null);
                  setFeedback('');
                }}
                style={({ pressed }) => [styles.segment, selected && styles.segmentSelected, pressed && styles.pressed]}
              >
                <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>
                  {value === 'inbox' ? 'Inbox' : 'Outbox'}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
      {feedback ? <Text accessibilityRole="alert" style={styles.feedback}>{feedback}</Text> : null}
      <View style={styles.list}>
        {ordered.length === 0 && (
          <Text style={styles.detail}>
            {requestId ? 'This request is unavailable.' : `No ${direction === 'inbox' ? 'incoming' : 'sent'} requests yet.`}
          </Text>
        )}
        {ordered.map((request) => {
          const alias = requestAlias(request);
          const journey = mockJourneys.find((item) => item.membership_id === request.membershipId);
          const status = requestLabels[/** @type {keyof typeof requestLabels} */ (request.state)] ?? request.state;
          const pendingDecision = confirmation?.id === request.id ? confirmation.decision : null;
          const copy = pendingDecision && decisionCopy[pendingDecision];
          const decisions = requestDecisions(request);

          return (
            <View key={request.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text accessibilityRole="header" style={styles.alias}>{alias}</Text>
                <Text style={[styles.status, request.state === 'pending' && styles.statusPending]}>{status}</Text>
              </View>
              {journey && (
                <Text style={styles.detail}>
                  {journey.mock_display.train_label} · {formatJourneyDate(journey.service_date)}
                </Text>
              )}
              {request.state === 'accepted' && (
                <Link
                  href={{ pathname: '/chat', params: { requestId: request.id } }}
                  accessibilityLabel={`Open chat with ${alias}`}
                  style={styles.chatLink}
                >
                  Open chat
                </Link>
              )}
              {copy && pendingDecision ? (
                <View style={styles.confirmation}>
                  <Text accessibilityRole="alert" style={styles.label}>{copy.question}</Text>
                  <Text style={styles.detail}>{copy.detail}</Text>
                  <OnboardingAction
                    label={copy.confirmLabel}
                    onPress={() => {
                      updateRequest(request.id, pendingDecision);
                      setConfirmation(null);
                      setFeedback(`Request with ${alias} ${pendingDecision}.`);
                    }}
                  />
                  <OnboardingAction label="Go back" onPress={() => setConfirmation(null)} secondary />
                </View>
              ) : decisions.length > 0 && (
                <View style={styles.cardActions}>
                  {decisions.map((decision) => (
                    <Pressable
                      key={decision}
                      accessibilityRole="button"
                      accessibilityLabel={`${decisionCopy[decision].label} · ${alias}`}
                      onPress={() => {
                        setFeedback('');
                        setConfirmation({ id: request.id, decision });
                      }}
                      style={({ pressed }) => [
                        styles.cardAction,
                        decision === 'accepted' && styles.acceptAction,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={[styles.actionText, decision === 'accepted' && styles.acceptText]}>
                        {decisionCopy[decision].label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </View>
    </OnboardingScreen>
  );
}

const styles = {
  ...onboardingStyles,
  ...StyleSheet.create({
    segments: {
      flexDirection: 'row',
      marginTop: 22,
      padding: 4,
      gap: 4,
      backgroundColor: '#EAF0EB',
      borderRadius: 12,
    },
    segment: {
      minHeight: 44,
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 8,
      borderRadius: 9,
    },
    segmentSelected: {
      backgroundColor: '#003D32',
    },
    segmentText: {
      color: '#003D32',
      fontWeight: '700',
      fontSize: 15,
    },
    segmentTextSelected: {
      color: '#FFFFFF',
    },
    list: {
      marginTop: 16,
      gap: 10,
    },
    feedback: {
      marginTop: 12,
      color: '#003D32',
      fontSize: 14,
      lineHeight: 20,
    },
    card: {
      backgroundColor: '#FFFFFF',
      borderColor: '#CDD7CF',
      borderWidth: 1,
      borderRadius: 12,
      padding: 14,
      gap: 6,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 10,
    },
    alias: {
      flex: 1,
      color: '#101820',
      fontSize: 17,
      lineHeight: 23,
      fontWeight: '700',
    },
    status: {
      color: '#4B5563',
      fontSize: 13,
      lineHeight: 19,
      fontWeight: '600',
    },
    statusPending: {
      color: '#7A4C10',
    },
    detail: {
      color: '#4B5563',
      fontSize: 14,
      lineHeight: 20,
    },
    chatLink: {
      alignSelf: 'flex-start',
      paddingVertical: 12,
      paddingRight: 12,
      color: '#003D32',
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '700',
      textDecorationLine: 'underline',
    },
    cardActions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 6,
    },
    cardAction: {
      minHeight: 44,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: '#CDD7CF',
    },
    acceptAction: {
      backgroundColor: '#EAF0EB',
    },
    actionText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#4B5563',
    },
    acceptText: {
      color: '#003D32',
    },
    confirmation: {
      borderTopWidth: 1,
      borderTopColor: '#CDD7CF',
      marginTop: 6,
      paddingTop: 10,
      gap: 8,
    },
  }),
};
