import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OnboardingBack, OnboardingScreen, onboardingStyles } from '../components/onboarding-screen';
import { mockJourneys } from '../mocks/fixtures';
import { findMockConversation, getMockMessages, messageError } from '../preview/chat';
import { requestAlias } from '../preview/requests';
import { usePreviewSession } from '../preview/session';
import { formatJourneyDate, formatPreviewTimestamp } from '../utils/journey-display';

export default function ChatScreen() {
  const { requestId } = useLocalSearchParams();
  const { requests } = usePreviewSession();
  const request = requests.find((item) => item.id === requestId && item.state === 'accepted');

  if (!request) {
    return (
      <OnboardingScreen
        backLabel="Exchange requests"
        backHref="/exchange-requests"
        title="Chat unavailable"
        description="Open a chat from an accepted exchange request."
      />
    );
  }

  return <Conversation key={request.id} request={request} />;
}

/** @param {{ request: import('../preview/requests').PreviewRequest }} props */
function Conversation({ request }) {
  const { sentMessages, sendMessage } = usePreviewSession();
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const feed = useRef(/** @type {import('react').ComponentRef<typeof ScrollView> | null} */ (null));
  const keepAtBottom = useRef(true);
  const alias = requestAlias(request);
  const journey = mockJourneys.find((item) => item.membership_id === request.membershipId);
  const conversation = findMockConversation(request.id);
  const closed = conversation?.state === 'closed';
  const messages = [...getMockMessages(conversation), ...(sentMessages[request.id] ?? [])];
  const backHref = {
    pathname: '/exchange-requests',
    params: { journeyId: journey?.journey_id, direction: request.direction },
  };
  const canSend = Boolean(draft.trim());

  function scrollToLatest() {
    if (keepAtBottom.current) feed.current?.scrollToEnd({ animated: false });
  }

  function submit() {
    const validation = messageError(draft.trim());
    if (validation) {
      setError(validation);
      return;
    }

    keepAtBottom.current = true;
    if (sendMessage(request.id, draft)) {
      setDraft('');
      setError('');
    }
  }

  return (
    <SafeAreaView style={onboardingStyles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}
      >
        <View style={styles.header}>
          <OnboardingBack label="Back" href={backHref} />
          <Text accessibilityRole="header" style={styles.title}>{alias}</Text>
          {journey && (
            <Text style={styles.journey}>
              {journey.mock_display.train_label} · {formatJourneyDate(journey.service_date)}
            </Text>
          )}
        </View>

        <ScrollView
          ref={feed}
          style={styles.feed}
          contentContainerStyle={styles.feedContent}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={scrollToLatest}
          onLayout={scrollToLatest}
          onScroll={({ nativeEvent }) => {
            keepAtBottom.current = nativeEvent.contentSize.height
              - nativeEvent.contentOffset.y - nativeEvent.layoutMeasurement.height < 48;
          }}
          scrollEventThrottle={32}
        >
          <View style={styles.messageList}>
            {messages.length === 0 && (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>Start the conversation</Text>
                <Text style={styles.journey}>Say hello and ask if {alias} is still open to discussing a berth exchange.</Text>
              </View>
            )}
            {messages.map((message) => (
              <View key={message.id} style={[styles.message, message.own && styles.ownMessage]}>
                <Text style={styles.sender}>{message.own ? 'You' : alias}</Text>
                <Text style={styles.messageText}>{message.text}</Text>
                <Text style={styles.timestamp}>{formatPreviewTimestamp(message.sentAt)}</Text>
              </View>
            ))}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.composer}>
            {closed ? (
              <Text style={styles.journey}>This conversation is closed. You can still read its messages.</Text>
            ) : (
              <>
                {error ? <Text accessibilityRole="alert" style={onboardingStyles.error}>{error}</Text> : null}
                <View style={styles.inputRow}>
                  <TextInput
                    accessibilityLabel="Message"
                    placeholder="Write a message"
                    placeholderTextColor="#66736E"
                    multiline
                    value={draft}
                    onChangeText={(text) => {
                      setDraft(text);
                      setError('');
                    }}
                    style={styles.input}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: !canSend }}
                    disabled={!canSend}
                    onPress={submit}
                    style={({ pressed }) => [styles.send, (!canSend || pressed) && onboardingStyles.pressed]}
                  >
                    <Text style={onboardingStyles.primaryButtonText}>Send</Text>
                  </Pressable>
                </View>
                <Text style={onboardingStyles.hint}>Mock chat · messages stay in this preview</Text>
              </>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
  },
  header: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingTop: 8,
    paddingBottom: 14,
    paddingHorizontal: 24,
    gap: 4,
  },
  title: {
    color: '#003D32',
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '700',
  },
  journey: {
    color: '#4B5563',
    fontSize: 14,
    lineHeight: 20,
  },
  feed: {
    flex: 1,
    borderTopWidth: 1,
    borderTopColor: '#CDD7CF',
  },
  feedContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  messageList: {
    width: '100%',
    maxWidth: 432,
    alignSelf: 'center',
    gap: 10,
  },
  message: {
    alignSelf: 'flex-start',
    maxWidth: '88%',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CDD7CF',
    backgroundColor: '#FFFFFF',
    gap: 4,
  },
  ownMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#EAF0EB',
    borderColor: '#D5E1D7',
  },
  sender: {
    color: '#003D32',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  messageText: {
    color: '#101820',
    fontSize: 16,
    lineHeight: 22,
  },
  timestamp: {
    color: '#4B5563',
    fontSize: 12,
    lineHeight: 17,
  },
  empty: {
    marginTop: 6,
    padding: 16,
    gap: 6,
    borderRadius: 12,
    backgroundColor: '#EAF0EB',
  },
  emptyTitle: {
    color: '#003D32',
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#CDD7CF',
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  composer: {
    width: '100%',
    maxWidth: 432,
    alignSelf: 'center',
    gap: 6,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 108,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#8A968F',
    backgroundColor: '#FFFFFF',
    color: '#101820',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    lineHeight: 22,
  },
  send: {
    backgroundColor: '#003D32',
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
