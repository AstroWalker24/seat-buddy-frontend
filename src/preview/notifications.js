import { mockConversations, mockJourneys, mockNotifications } from '../mocks/fixtures';

/** @typedef {(typeof mockNotifications)[number]} PreviewNotification */

/** @param {Set<string>} readIds */
export function unreadNotifications(readIds) {
  return mockNotifications.filter((notification) => !readIds.has(notification.id));
}

/**
 * @param {PreviewNotification} notification
 * @param {import('./requests').PreviewRequest[]} requests
 * @returns {{ label: string, href: import('expo-router').Href } | null}
 */
export function notificationTarget(notification, requests) {
  if (notification.resource_type === 'conversation') {
    const conversation = mockConversations.find((item) => item.id === notification.resource_id);
    const request = requests.find((item) => item.id === conversation?.exchange_request_id);
    if (request?.state !== 'accepted') return null;

    return { label: 'Open chat', href: { pathname: '/chat', params: { requestId: request.id } } };
  }

  if (notification.resource_type === 'exchange_request') {
    const request = requests.find((item) => item.id === notification.resource_id);
    if (!request) return null;
    const journey = mockJourneys.find((item) => item.membership_id === request.membershipId);

    return {
      label: 'Open request',
      href: { pathname: '/exchange-requests', params: { requestId: request.id, journeyId: journey?.journey_id } },
    };
  }

  return null;
}
