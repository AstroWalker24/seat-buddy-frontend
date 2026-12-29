import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OnboardingScreen, onboardingStyles } from '../components/onboarding-screen';
import { mockNotifications } from '../mocks/fixtures';
import { notificationTarget, unreadNotifications } from '../preview/notifications';
import { usePreviewSession } from '../preview/session';
import { formatPreviewTimestamp } from '../utils/journey-display';

export default function NotificationsScreen() {
  const { journeyId } = useLocalSearchParams();
  const { requests, readNotificationIds, markNotificationsRead } = usePreviewSession();
  const unread = unreadNotifications(readNotificationIds);
  const backHref = typeof journeyId === 'string'
    ? { pathname: '/discover-matches', params: { journeyId } }
    : '/verify-journey';

  return (
    <OnboardingScreen backLabel="Back" backHref={backHref} title="Notifications" description="Updates about your requests and conversations.">
      <View style={styles.summary}>
        <Text accessibilityLiveRegion="polite" style={styles.count}>
          {unread.length ? `${unread.length} unread` : 'All caught up'}
        </Text>
        {unread.length > 0 && (
          <Pressable
            accessibilityRole="button"
            onPress={() => markNotificationsRead(unread.map((notification) => notification.id))}
            style={({ pressed }) => [styles.action, pressed && onboardingStyles.pressed]}
          >
            <Text style={styles.actionText}>Mark all as read</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.list}>
        {mockNotifications.map((notification) => {
          const read = readNotificationIds.has(notification.id);
          const target = notificationTarget(notification, requests);

          return (
            <View key={notification.id} style={[styles.card, !read && styles.unreadCard]}>
              <View style={styles.cardHeader}>
                <Text accessibilityRole="header" style={styles.title}>{notification.ui_title}</Text>
                <Text style={[styles.status, !read && styles.unreadStatus]}>{read ? 'Read' : 'Unread'}</Text>
              </View>
              <Text style={styles.body}>{notification.ui_body}</Text>
              <Text style={styles.time}>{formatPreviewTimestamp(notification.created_at)}</Text>
              <View style={styles.actions}>
                {target && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${target.label} · ${notification.ui_title}`}
                    onPress={() => {
                      markNotificationsRead([notification.id]);
                      router.push(target.href);
                    }}
                    style={({ pressed }) => [styles.action, pressed && onboardingStyles.pressed]}
                  >
                    <Text style={styles.actionText}>{target.label}</Text>
                  </Pressable>
                )}
                {!read && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Mark as read · ${notification.ui_title}`}
                    onPress={() => markNotificationsRead([notification.id])}
                    style={({ pressed }) => [styles.action, pressed && onboardingStyles.pressed]}
                  >
                    <Text style={styles.actionText}>Mark as read</Text>
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  summary: {
    marginTop: 16,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    columnGap: 12,
  },
  count: {
    color: '#003D32',
    fontSize: 15,
    fontWeight: '700',
  },
  list: {
    marginTop: 8,
    gap: 10,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#CDD7CF',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingTop: 14,
    gap: 5,
  },
  unreadCard: {
    backgroundColor: '#EAF0EB',
    borderColor: '#ADC3B5',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
  },
  title: {
    flex: 1,
    color: '#101820',
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '700',
  },
  status: {
    color: '#4B5563',
    fontSize: 13,
    fontWeight: '600',
  },
  unreadStatus: {
    color: '#003D32',
  },
  body: {
    color: '#101820',
    fontSize: 15,
    lineHeight: 21,
  },
  time: {
    color: '#4B5563',
    fontSize: 13,
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 16,
  },
  action: {
    minHeight: 44,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  actionText: {
    color: '#003D32',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
