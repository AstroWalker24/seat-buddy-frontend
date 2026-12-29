import { mockExchangeRequests, mockMatches, mockPeople } from '../mocks/fixtures';

/** @typedef {'inbox' | 'outbox'} RequestDirection */
/** @typedef {'accepted' | 'declined' | 'cancelled'} RequestDecision */
/** @typedef {{
 *   id: string,
 *   state: string,
 *   direction: RequestDirection,
 *   otherUserId: string,
 *   membershipId: string,
 *   matchId?: string,
 *   sentInPreview?: boolean,
 * }} PreviewRequest */

/** @param {PreviewRequest} request */
export function requestAlias(request) {
  return mockPeople[/** @type {keyof typeof mockPeople} */ (request.otherUserId)]?.alias ?? 'Passenger';
}

/** @returns {PreviewRequest[]} */
export function seedPreviewRequests() {
  return mockExchangeRequests.map((request) => {
    // Link current requests to discovery cards. Older closed requests stay in history.
    const match = (request.state === 'pending' || request.state === 'accepted')
      ? mockMatches.find((candidate) =>
        candidate.ui_other_user_id === request.ui_other_user_id
        && candidate.ui_membership_id === request.ui_membership_id
      )
      : undefined;

    return {
      id: request.id,
      state: request.state,
      direction: request.is_sender ? 'outbox' : 'inbox',
      otherUserId: request.ui_other_user_id,
      membershipId: request.ui_membership_id,
      matchId: match?.match_id,
    };
  });
}

/** @param {PreviewRequest} request */
export function requestDecisions(request) {
  /** @type {RequestDecision[]} */
  const decisions = request.direction === 'inbox' ? ['accepted', 'declined'] : ['cancelled'];
  return request.state === 'pending' ? decisions : [];
}

export const requestLabels = {
  pending: 'Pending',
  accepted: 'Accepted',
  declined: 'Declined',
  cancelled: 'Cancelled',
  expired: 'Expired',
};

/** @param {PreviewRequest | undefined} request */
export function getRequestStatus(request) {
  if (!request) return null;
  switch (request.state) {
    case 'pending':
      if (request.direction === 'inbox') {
        return { title: 'Incoming request', description: 'This passenger invited you to discuss a berth exchange.' };
      }
      return {
        title: request.sentInPreview ? 'Request sent' : 'Request pending',
        description: 'This request is waiting for a response.',
      };
    case 'accepted':
      return { title: 'Request accepted', description: 'Both passengers have agreed to discuss a possible exchange.' };
    case 'declined':
      return { title: 'Request declined', description: 'This invitation to discuss an exchange was declined.' };
    case 'cancelled':
      return { title: 'Request cancelled', description: 'This invitation to discuss an exchange was cancelled.' };
    default:
      return { title: 'Request expired', description: 'The time to respond to this request has passed.' };
  }
}
