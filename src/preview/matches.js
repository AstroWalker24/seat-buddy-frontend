import { mockJourneys, mockMatches } from '../mocks/fixtures';

/** @typedef {(typeof mockJourneys)[number]} PreviewJourney */
/** @typedef {(typeof mockMatches)[number]} PreviewMatch */

/** @param {string | string[] | undefined} journeyId */
export function findPreviewJourney(journeyId) {
  return mockJourneys.find((journey) =>
    journey.journey_id === journeyId && journey.membership_status === 'verified'
  );
}

/** @param {PreviewJourney} journey @param {import('./session').PreviewPreference | undefined} preference */
export function getPreviewMatches(journey, preference) {
  if (!preference?.is_discoverable) return [];

  return mockMatches.filter((match) =>
    match.ui_membership_id === journey.membership_id
    && preference.desired_types.includes(match.current_berth_type)
    && match.desired_berth_types.includes(journey.current_berth_type)
  );
}
