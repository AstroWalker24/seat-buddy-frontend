export const aliasHint = '3–24 characters. Use letters A–Z, numbers, or underscores.';

/** @param {string} input */
export function normalizeAlias(input) {
  return input.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, '');
}

/** @param {string} alias */
export function validateAlias(alias) {
  if (!alias) return 'Enter an alias to continue.';
  if (alias.length < 3 || alias.length > 24) return 'Use 3–24 characters.';
  if (!/^[a-zA-Z0-9_]+$/.test(alias)) return 'Use letters A–Z, numbers, or underscores.';
  return '';
}
