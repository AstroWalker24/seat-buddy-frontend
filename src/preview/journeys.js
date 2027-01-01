/** @typedef {(typeof import('../mocks/fixtures').mockJourneys)[number]} PreviewJourney */

// These sample numbers are handled only by the frontend preview.
export const reverifySamplePnr = '0000000004';
export const unavailableSamplePnr = '0000000002';
const refreshedExpiry = '2027-01-20T23:59:00+05:30';

/** @param {string} value */
export function isPnr(value) {
  return /^[0-9]{10}$/.test(value);
}

/** @param {PreviewJourney | undefined} journey */
export function canReverify(journey) {
  return journey?.journey_status === 'current' && journey.membership_status === 'expired';
}

/** @param {PreviewJourney[]} journeys @param {string} membershipId */
export function refreshPreviewMembership(journeys, membershipId) {
  return journeys.map((journey) => {
    if (journey.membership_id !== membershipId || !canReverify(journey)) return journey;

    return {
      ...journey,
      membership_status: 'verified',
      verification_expires_at: refreshedExpiry,
      mock_display: { ...journey.mock_display, status_label: 'Verified' },
    };
  });
}
