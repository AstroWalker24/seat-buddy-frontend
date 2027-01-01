import { createContext, useContext, useState } from 'react';

import { mockJourneys, mockNotifications } from '../mocks/fixtures';
import { findMockConversation, messageError } from './chat';
import { refreshPreviewMembership } from './journeys';
import { requestDecisions, seedPreviewRequests } from './requests';

/** @typedef {{ desired_types: string[], is_discoverable: boolean }} PreviewPreference */
/** @typedef {Record<string, PreviewPreference | undefined>} PreviewPreferences */

/** @typedef {{
 *   alias: string | null,
 *   setAlias: (alias: string) => void,
 *   signOut: () => void,
 *   journeys: import('./journeys').PreviewJourney[],
 *   reverifyMembership: (membershipId: string) => void,
 *   preferences: PreviewPreferences,
 *   requests: import('./requests').PreviewRequest[],
 *   readNotificationIds: Set<string>,
 *   markNotificationsRead: (ids: string[]) => void,
 *   sentMessages: Record<string, import('./chat').PreviewMessage[] | undefined>,
 *   sendMessage: (requestId: string, draft: string) => boolean,
 *   sendRequest: (match: import('./matches').PreviewMatch) => void,
 *   updateRequest: (id: string, decision: import('./requests').RequestDecision) => void,
 *   savePreference: (membershipId: string, preference: PreviewPreference) => void,
 * }} PreviewSessionContextValue */
const PreviewSessionContext = createContext(/** @type {PreviewSessionContextValue | null} */ (null));

function seedReadNotificationIds() {
  return new Set(mockNotifications.filter((notification) => notification.read_at).map((notification) => notification.id));
}

/** @param {{ children: import('react').ReactNode }} props */
export function PreviewSessionProvider({ children }) {
  const [alias, setAlias] = useState(/** @type {string | null} */ (null));
  const [journeys, setJourneys] = useState(mockJourneys);
  const [preferences, setPreferences] = useState(/** @type {PreviewPreferences} */ ({}));

  const [requests, setRequests] = useState(seedPreviewRequests);
  const [readNotificationIds, setReadNotificationIds] = useState(seedReadNotificationIds);

  const [sentMessages, setSentMessages] = useState(
    /** @type {PreviewSessionContextValue['sentMessages']} */ ({})
  );

  function signOut() {
    setAlias(null);
    setJourneys(mockJourneys);
    setPreferences({});
    setRequests(seedPreviewRequests());
    setReadNotificationIds(seedReadNotificationIds());
    setSentMessages({});
  }

  /** @param {string} membershipId */
  function reverifyMembership(membershipId) {
    setJourneys((previous) => refreshPreviewMembership(previous, membershipId));
  }

  /** @param {string[]} ids */
  function markNotificationsRead(ids) {
    setReadNotificationIds((previous) =>
      ids.every((id) => previous.has(id)) ? previous : new Set([...previous, ...ids])
    );
  }

  /** @param {string} requestId @param {string} draft */
  function sendMessage(requestId, draft) {
    const request = requests.find((item) => item.id === requestId);
    const text = draft.trim();
    if (request?.state !== 'accepted' || findMockConversation(requestId)?.state === 'closed' || messageError(text)) {
      return false;
    }

    const sentAt = new Date().toISOString();
    setSentMessages((previous) => {
      const messages = previous[requestId] ?? [];
      return {
        ...previous,
        [requestId]: [...messages, { id: `local-${messages.length + 1}`, text, own: true, sentAt }],
      };
    });
    return true;
  }

  /** @param {import('./matches').PreviewMatch} match */
  function sendRequest(match) {
    setRequests((previous) => {
      if (previous.some((request) => request.matchId === match.match_id)) return previous;

      return [{
        id: `preview-${match.match_id}`,
        state: 'pending',
        direction: 'outbox',
        otherUserId: match.ui_other_user_id,
        membershipId: match.ui_membership_id,
        matchId: match.match_id,
        sentInPreview: true,
      }, ...previous];
    });
  }

  /** @param {string} id @param {import('./requests').RequestDecision} decision */
  function updateRequest(id, decision) {
    setRequests((previous) => previous.map((request) =>
      request.id === id && requestDecisions(request).includes(decision)
        ? { ...request, state: decision }
        : request
    ));
  }

  /** @param {string} membershipId @param {PreviewPreference} preference */
  function savePreference(membershipId, preference) {
    setPreferences((previous) => ({ ...previous, [membershipId]: preference }));
  }

  return (
    <PreviewSessionContext.Provider value={{
      alias,
      setAlias,
      signOut,
      journeys,
      reverifyMembership,
      preferences,
      savePreference,
      requests,
      sendRequest,
      updateRequest,
      sentMessages,
      sendMessage,
      readNotificationIds,
      markNotificationsRead,
    }}>
      {children}
    </PreviewSessionContext.Provider>
  );
}

export function usePreviewSession() {
  const context = useContext(PreviewSessionContext);
  if (!context) throw new Error('Preview session requires PreviewSessionProvider');
  return context;
}
