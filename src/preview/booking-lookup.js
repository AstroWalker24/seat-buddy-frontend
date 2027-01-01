import { mockJourneys, mockVerification } from '../mocks/fixtures';
import { unavailableSamplePnr } from './journeys';

export const bookingSamplePnr = '0000000001';
export const partialBookingSamplePnr = '0000000005';

/**
 * @typedef {{
 *   train_number: string,
 *   train_name?: string,
 *   journey_date?: string,
 *   train_class?: string,
 *   boarding?: { code: string, name?: string },
 *   reservation_end?: { code: string, name?: string },
 *   chart_prepared?: boolean,
 *   passenger_count?: number,
 * }} BookingSummary
 */

/** @type {BookingSummary} */
const sampleBooking = {
  train_number: 'DEMO001',
  train_name: mockJourneys[0].mock_display.train_label,
  journey_date: mockJourneys[0].service_date,
  train_class: mockJourneys[0].mock_display.class_code,
  boarding: { code: mockJourneys[0].origin.station_code, name: mockJourneys[0].mock_display.origin_name },
  reservation_end: { code: mockJourneys[0].destination.station_code, name: mockJourneys[0].mock_display.destination_name },
  chart_prepared: false,
  passenger_count: mockVerification.candidates.length,
};

/**
 * @param {string} pnr
 * @returns {{ state: 'found', booking: BookingSummary, canDemo: boolean } | { state: 'unavailable' | 'notFound' }}
 */
export function lookupPreviewBooking(pnr) {
  if (pnr === bookingSamplePnr) return { state: 'found', booking: sampleBooking, canDemo: true };
  if (pnr === partialBookingSamplePnr) {
    return { state: 'found', booking: { train_number: 'DEMO005' }, canDemo: false };
  }
  if (pnr === unavailableSamplePnr) return { state: 'unavailable' };
  return { state: 'notFound' };
}
