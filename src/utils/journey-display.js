export const berthLabels = {
  LOWER: 'Lower',
  MIDDLE: 'Middle',
  UPPER: 'Upper',
  SIDE_LOWER: 'Side lower',
  SIDE_UPPER: 'Side upper',
};

/** @param {string} type */
export function berthLabel(type) {
  return berthLabels[/** @type {keyof typeof berthLabels} */ (type)] ?? type;
}

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** @param {string} serviceDate */
export function formatJourneyDate(serviceDate) {
  return dateFormatter.format(new Date(serviceDate));
}

const timestampFormatter = new Intl.DateTimeFormat('en-IN', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'Asia/Kolkata',
});

/** @param {string} value */
export function formatPreviewTimestamp(value) {
  return timestampFormatter.format(new Date(value));
}
