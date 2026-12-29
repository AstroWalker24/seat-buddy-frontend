import { mockConversations, mockMessages, mockProfile } from '../mocks/fixtures';

/** @typedef {{ id: string, text: string, own: boolean, sentAt: string }} PreviewMessage */

const maximumMessageBytes = 4096;

/** @param {string} requestId */
export function findMockConversation(requestId) {
  return mockConversations.find((conversation) => conversation.exchange_request_id === requestId);
}

/** @param {(typeof mockConversations)[number] | undefined} conversation @returns {PreviewMessage[]} */
export function getMockMessages(conversation) {
  if (!conversation) return [];
  const id = /** @type {keyof typeof mockMessages} */ (conversation.id);
  return (mockMessages[id] ?? []).map((message) => ({
    id: message.id,
    text: message.text,
    own: message.sender_id === mockProfile.id,
    sentAt: message.created_at,
  }));
}

/** @param {string} text */
export function messageError(text) {
  if (!text) return 'Enter a message.';
  if (text.includes('\0')) return 'Remove unsupported characters.';
  try {
    // Each percent escape represents one UTF-8 byte.
    if (encodeURIComponent(text).replace(/%[0-9A-F]{2}/g, '_').length > maximumMessageBytes) {
      return 'This message is too long. Shorten it and try again.';
    }
  } catch {
    return 'Remove unsupported characters.';
  }
  return '';
}
