import { Link } from 'expo-router';
import { StyleSheet } from 'react-native';

import { unreadNotifications } from '../preview/notifications';
import { usePreviewSession } from '../preview/session';

/** @param {{ journeyId: string }} props */
export function NotificationsLink({ journeyId }) {
  const { readNotificationIds } = usePreviewSession();
  const unread = unreadNotifications(readNotificationIds).length;

  return (
    <Link
      href={{ pathname: '/notifications', params: { journeyId } }}
      accessibilityLabel={unread ? `Notifications, ${unread} unread` : 'Notifications'}
      style={styles.link}
    >
      {unread ? `Notifications (${unread})` : 'Notifications'}
    </Link>
  );
}

const styles = StyleSheet.create({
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
