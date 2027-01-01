/**
 * Fixed, synthetic UI fixtures for the first design pass.
 *
 * API-shaped fields follow the backend OpenAPI contract where practical.
 * `mock_display` and `ui_*` fields only make static screens readable and must
 * not be treated as backend guarantees. All tokens and IDs here are fake.
 * No PNR, passenger name, exact coach/berth assignment, or contact detail is
 * included.
 */

export const mockReferenceTime = '2026-12-21T09:00:00+05:30';

export const mockProfile = {
  id: '11111111-1111-4111-8111-111111111111',
  alias: 'MayaR',
  created_at: '2026-10-01T10:00:00+05:30',
  updated_at: '2026-12-18T12:00:00+05:30',
};

// Public match information is intentionally limited to an alias and berth
// preference summary, matching the backend's discovery projection.
export const mockPeople = {
  '22222222-2222-4222-8222-222222222222': { alias: 'NishaK' },
  '33333333-3333-4333-8333-333333333333': { alias: 'IraS' },
  '44444444-4444-4444-8444-444444444444': { alias: 'KiranD' },
  '55555555-5555-4555-8555-555555555555': { alias: 'AyanM' },
  '66666666-6666-4666-8666-666666666666': { alias: 'TaraN' },
  '77777777-7777-4777-8777-777777777777': { alias: 'DevS' },
  '88888888-8888-4888-8888-888888888888': { alias: 'LeenaP' },
};

export const mockVerification = {
  id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
  state: 'awaiting_selection',
  // The backend returns ordinal-only candidates. Do not add passenger names.
  candidates: [{ position: 1 }, { position: 2 }],
  expires_at: '2026-12-21T09:15:00+05:30',
  ui_message: 'Choose the passenger you are representing.',
};

export const mockVerificationStates = [
  { state: 'verifying', ui_message: 'Checking ticket details…' },
  { state: 'awaiting_selection', candidate_positions: [1, 2] },
  { state: 'retryable_failure', failure_category: 'unavailable' },
  { state: 'rejected', failure_category: 'not_found' },
];

export const mockJourneys = [
  {
    journey_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
    membership_id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1',
    train_key: 'demo-train-001',
    service_date: '2027-01-14',
    time_zone: 'Asia/Kolkata',
    journey_status: 'current',
    membership_status: 'verified',
    origin: { sequence: 1, station_code: 'DEMO-A' },
    destination: { sequence: 5, station_code: 'DEMO-E' },
    current_berth_type: 'LOWER',
    verification_expires_at: '2027-01-15T23:59:00+05:30',
    mock_display: {
      train_label: 'Demo Express 001',
      origin_name: 'Demo Central',
      destination_name: 'Demo Coast',
      class_code: '3A',
      status_label: 'Verified',
    },
  },
  {
    journey_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',
    membership_id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc2',
    train_key: 'demo-train-002',
    service_date: '2027-02-02',
    time_zone: 'Asia/Kolkata',
    journey_status: 'current',
    membership_status: 'verified',
    origin: { sequence: 2, station_code: 'DEMO-B' },
    destination: { sequence: 6, station_code: 'DEMO-F' },
    current_berth_type: 'SIDE_LOWER',
    verification_expires_at: '2027-02-03T23:59:00+05:30',
    mock_display: {
      train_label: 'Demo Valley 002',
      origin_name: 'Demo Junction',
      destination_name: 'Demo Valley',
      class_code: '2A',
      status_label: 'Verified',
    },
  },
  {
    journey_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3',
    membership_id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc3',
    train_key: 'demo-train-003',
    service_date: '2027-01-20',
    time_zone: 'Asia/Kolkata',
    journey_status: 'current',
    membership_status: 'expired',
    origin: { sequence: 1, station_code: 'DEMO-C' },
    destination: { sequence: 4, station_code: 'DEMO-G' },
    current_berth_type: 'UPPER',
    verification_expires_at: '2026-12-20T23:59:00+05:30',
    mock_display: {
      train_label: 'Demo Night 003',
      origin_name: 'Demo City',
      destination_name: 'Demo Garden',
      class_code: 'SL',
      status_label: 'Verification expired',
    },
  },
];

export const mockPreferences = [
  {
    id: 'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
    membership_id: mockJourneys[0].membership_id,
    current_type: 'LOWER',
    desired_types: ['UPPER', 'SIDE_UPPER'],
    is_discoverable: true,
    version: 2,
    created_at: '2026-12-18T12:05:00+05:30',
    updated_at: '2026-12-19T08:30:00+05:30',
  },
  {
    id: 'dddddddd-dddd-4ddd-8ddd-ddddddddddd2',
    membership_id: mockJourneys[1].membership_id,
    current_type: 'SIDE_LOWER',
    desired_types: ['UPPER'],
    is_discoverable: true,
    version: 1,
    created_at: '2026-12-18T12:20:00+05:30',
    updated_at: '2026-12-18T12:20:00+05:30',
  },
];

export const mockBerthCapabilities = {
  SL: ['LOWER', 'UPPER', 'MIDDLE', 'SIDE_UPPER', 'SIDE_LOWER'],
  '3A': ['LOWER', 'UPPER', 'MIDDLE', 'SIDE_UPPER', 'SIDE_LOWER'],
  '2A': ['SIDE_UPPER', 'SIDE_LOWER', 'UPPER', 'LOWER'],
};

// Match tokens are deliberately non-secret mock strings. Real match tokens
// are short-lived evidence and should only exist for the create-request flow.
export const mockMatches = [
  {
    match_id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1',
    token: 'mock-match-token-nisha-001',
    profile_alias: 'NishaK',
    current_berth_type: 'UPPER',
    desired_berth_types: ['LOWER'],
    overlap_origin: { sequence: 2, station_code: 'DEMO-B' },
    overlap_destination: { sequence: 4, station_code: 'DEMO-D' },
    ui_other_user_id: '22222222-2222-4222-8222-222222222222',
    ui_membership_id: mockJourneys[0].membership_id,
    ui_request_state: 'pending_incoming',
  },
  {
    match_id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2',
    token: 'mock-match-token-ira-002',
    profile_alias: 'IraS',
    current_berth_type: 'SIDE_UPPER',
    desired_berth_types: ['LOWER'],
    overlap_origin: { sequence: 1, station_code: 'DEMO-A' },
    overlap_destination: { sequence: 3, station_code: 'DEMO-C' },
    ui_other_user_id: '33333333-3333-4333-8333-333333333333',
    ui_membership_id: mockJourneys[0].membership_id,
    ui_request_state: 'pending_outgoing',
  },
  {
    match_id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee3',
    token: 'mock-match-token-kiran-003',
    profile_alias: 'KiranD',
    current_berth_type: 'UPPER',
    desired_berth_types: ['LOWER', 'SIDE_LOWER'],
    overlap_origin: { sequence: 2, station_code: 'DEMO-B' },
    overlap_destination: { sequence: 5, station_code: 'DEMO-E' },
    ui_other_user_id: '44444444-4444-4444-8444-444444444444',
    ui_membership_id: mockJourneys[0].membership_id,
    ui_request_state: 'available',
  },
  {
    match_id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee4',
    token: 'mock-match-token-ayan-004',
    profile_alias: 'AyanM',
    current_berth_type: 'SIDE_UPPER',
    desired_berth_types: ['LOWER'],
    overlap_origin: { sequence: 1, station_code: 'DEMO-A' },
    overlap_destination: { sequence: 4, station_code: 'DEMO-D' },
    ui_other_user_id: '55555555-5555-4555-8555-555555555555',
    ui_membership_id: mockJourneys[0].membership_id,
    ui_request_state: 'accepted',
  },
];

export const mockExchangeRequests = [
  {
    id: 'ffffffff-ffff-4fff-8fff-fffffffffff8',
    state: 'pending',
    is_sender: false,
    is_recipient: true,
    expires_at: '2027-01-13T12:00:00+05:30',
    version: 1,
    created_at: '2026-12-20T12:30:00+05:30',
    updated_at: '2026-12-20T12:30:00+05:30',
    ui_other_user_id: '88888888-8888-4888-8888-888888888888',
    ui_membership_id: mockJourneys[0].membership_id,
  },
  {
    id: 'ffffffff-ffff-4fff-8fff-fffffffffff1',
    state: 'pending',
    is_sender: false,
    is_recipient: true,
    expires_at: '2027-01-13T10:00:00+05:30',
    version: 1,
    created_at: '2026-12-20T10:00:00+05:30',
    updated_at: '2026-12-20T10:00:00+05:30',
    ui_other_user_id: '22222222-2222-4222-8222-222222222222',
    ui_membership_id: mockJourneys[0].membership_id,
  },
  {
    id: 'ffffffff-ffff-4fff-8fff-fffffffffff2',
    state: 'pending',
    is_sender: true,
    is_recipient: false,
    expires_at: '2027-01-13T11:30:00+05:30',
    version: 1,
    created_at: '2026-12-20T11:30:00+05:30',
    updated_at: '2026-12-20T11:30:00+05:30',
    ui_other_user_id: '33333333-3333-4333-8333-333333333333',
    ui_membership_id: mockJourneys[0].membership_id,
  },
  {
    id: 'ffffffff-ffff-4fff-8fff-fffffffffff3',
    state: 'accepted',
    is_sender: true,
    is_recipient: false,
    expires_at: '2027-01-12T09:00:00+05:30',
    version: 2,
    created_at: '2026-12-19T09:00:00+05:30',
    updated_at: '2026-12-19T14:10:00+05:30',
    ui_other_user_id: '55555555-5555-4555-8555-555555555555',
    ui_membership_id: mockJourneys[0].membership_id,
    ui_conversation_id: '12121212-1212-4121-8121-121212121212',
  },
  {
    id: 'ffffffff-ffff-4fff-8fff-fffffffffff4',
    state: 'declined',
    is_sender: false,
    is_recipient: true,
    expires_at: '2027-01-12T12:00:00+05:30',
    version: 2,
    created_at: '2026-12-18T12:00:00+05:30',
    updated_at: '2026-12-18T17:00:00+05:30',
    ui_other_user_id: '77777777-7777-4777-8777-777777777777',
    ui_membership_id: mockJourneys[0].membership_id,
  },
  {
    id: 'ffffffff-ffff-4fff-8fff-fffffffffff5',
    state: 'expired',
    is_sender: true,
    is_recipient: false,
    expires_at: '2026-12-17T08:00:00+05:30',
    version: 2,
    created_at: '2026-12-16T08:00:00+05:30',
    updated_at: '2026-12-17T08:00:00+05:30',
    ui_other_user_id: '66666666-6666-4666-8666-666666666666',
    ui_membership_id: mockJourneys[0].membership_id,
  },
  {
    id: 'ffffffff-ffff-4fff-8fff-fffffffffff6',
    state: 'accepted',
    is_sender: false,
    is_recipient: true,
    expires_at: '2026-12-10T13:00:00+05:30',
    version: 2,
    created_at: '2026-12-10T12:30:00+05:30',
    updated_at: '2026-12-10T13:00:00+05:30',
    ui_other_user_id: '66666666-6666-4666-8666-666666666666',
    ui_membership_id: mockJourneys[0].membership_id,
    ui_conversation_id: '13131313-1313-4131-8131-131313131313',
  },
  {
    id: 'ffffffff-ffff-4fff-8fff-fffffffffff7',
    state: 'cancelled',
    is_sender: false,
    is_recipient: true,
    expires_at: '2027-01-11T08:00:00+05:30',
    version: 2,
    created_at: '2026-12-17T08:00:00+05:30',
    updated_at: '2026-12-17T08:30:00+05:30',
    ui_other_user_id: '44444444-4444-4444-8444-444444444444',
    ui_membership_id: mockJourneys[0].membership_id,
  },
];

export const mockConversations = [
  {
    id: '12121212-1212-4121-8121-121212121212',
    exchange_request_id: 'ffffffff-ffff-4fff-8fff-fffffffffff3',
    state: 'active',
    other_user_id: '55555555-5555-4555-8555-555555555555',
    last_read_sequence: 3,
    last_message_sequence: 4,
    unread_count: 1,
    created_at: '2026-12-19T14:10:00+05:30',
    updated_at: '2026-12-20T18:45:00+05:30',
    ui_last_message_preview: 'That works for me. Thanks for checking!',
  },
  {
    id: '13131313-1313-4131-8131-131313131313',
    exchange_request_id: 'ffffffff-ffff-4fff-8fff-fffffffffff6',
    state: 'closed',
    other_user_id: '66666666-6666-4666-8666-666666666666',
    last_read_sequence: 2,
    last_message_sequence: 2,
    unread_count: 0,
    created_at: '2026-12-10T13:00:00+05:30',
    updated_at: '2026-12-11T09:20:00+05:30',
    ui_last_message_preview: 'Understood. Take care and travel safely.',
  },
];

export const mockMessages = {
  '12121212-1212-4121-8121-121212121212': [
    {
      id: '14141414-1414-4141-8141-141414141411',
      conversation_id: '12121212-1212-4121-8121-121212121212',
      sender_id: '11111111-1111-4111-8111-111111111111',
      client_message_id: '15151515-1515-4151-8151-151515151511',
      sequence: 1,
      text: 'Hi Ayan, thanks for accepting. Would you be open to discussing a possible berth exchange?',
      created_at: '2026-12-19T14:12:00+05:30',
    },
    {
      id: '14141414-1414-4141-8141-141414141412',
      conversation_id: '12121212-1212-4121-8121-121212121212',
      sender_id: '55555555-5555-4555-8555-555555555555',
      client_message_id: '15151515-1515-4151-8151-151515151512',
      sequence: 2,
      text: 'Sure. We can coordinate here and check what is possible onboard.',
      created_at: '2026-12-19T14:18:00+05:30',
    },
    {
      id: '14141414-1414-4141-8141-141414141413',
      conversation_id: '12121212-1212-4121-8121-121212121212',
      sender_id: '11111111-1111-4111-8111-111111111111',
      client_message_id: '15151515-1515-4151-8151-151515151513',
      sequence: 3,
      text: 'That sounds good. No worries if it does not work out.',
      created_at: '2026-12-20T18:30:00+05:30',
    },
    {
      id: '14141414-1414-4141-8141-141414141414',
      conversation_id: '12121212-1212-4121-8121-121212121212',
      sender_id: '55555555-5555-4555-8555-555555555555',
      client_message_id: '15151515-1515-4151-8151-151515151514',
      sequence: 4,
      text: 'That works for me. Thanks for checking!',
      created_at: '2026-12-20T18:45:00+05:30',
    },
  ],
  '13131313-1313-4131-8131-131313131313': [
    {
      id: '14141414-1414-4141-8141-141414141421',
      conversation_id: '13131313-1313-4131-8131-131313131313',
      sender_id: '11111111-1111-4111-8111-111111111111',
      client_message_id: '15151515-1515-4151-8151-151515151521',
      sequence: 1,
      text: 'I do not think I can coordinate this trip. Thanks for understanding.',
      created_at: '2026-12-10T13:05:00+05:30',
    },
    {
      id: '14141414-1414-4141-8141-141414141422',
      conversation_id: '13131313-1313-4131-8131-131313131313',
      sender_id: '66666666-6666-4666-8666-666666666666',
      client_message_id: '15151515-1515-4151-8151-151515151522',
      sequence: 2,
      text: 'Understood. Take care and travel safely.',
      created_at: '2026-12-11T09:20:00+05:30',
    },
  ],
};

export const mockNotifications = [
  {
    id: '16161616-1616-4161-8161-161616161611',
    event_type: 'message.created',
    resource_type: 'conversation',
    resource_id: '12121212-1212-4121-8121-121212121212',
    created_at: '2026-12-20T18:45:00+05:30',
    ui_title: 'New message',
    ui_body: 'AyanM sent you a message.',
  },
  {
    id: '16161616-1616-4161-8161-161616161612',
    event_type: 'exchange.requested',
    resource_type: 'exchange_request',
    resource_id: 'ffffffff-ffff-4fff-8fff-fffffffffff1',
    created_at: '2026-12-20T10:00:00+05:30',
    ui_title: 'Exchange request',
    ui_body: 'NishaK would like to connect.',
  },
  {
    id: '16161616-1616-4161-8161-161616161613',
    event_type: 'exchange.accepted',
    resource_type: 'exchange_request',
    resource_id: 'ffffffff-ffff-4fff-8fff-fffffffffff3',
    created_at: '2026-12-19T14:10:00+05:30',
    read_at: '2026-12-19T14:20:00+05:30',
    ui_title: 'Request accepted',
    ui_body: 'Your conversation with AyanM is open.',
  },
];

export const mockHomeSummary = {
  active_journey_id: mockJourneys[0].journey_id,
  active_membership_id: mockJourneys[0].membership_id,
  unread_notifications: 2,
  pending_incoming_requests: 2,
  pending_outgoing_requests: 1,
  active_conversations: 1,
  // Use this for the second journey's designed no-match state.
  no_match_journey_id: mockJourneys[1].journey_id,
};

export const mockEmptyStates = {
  new_account_profile: {
    id: '17171717-1717-4171-8171-171717171717',
    alias: null,
    created_at: '2026-12-21T08:00:00+05:30',
    updated_at: '2026-12-21T08:00:00+05:30',
  },
  journeys: [],
  matches: [],
  exchange_requests: [],
  conversations: [],
  notifications: [],
};

export const mockEntryOptions = {
  sign_in_methods: ['google', 'phone'],
  alias_setup_profile: mockEmptyStates.new_account_profile,
  // Credentials and Firebase tokens are intentionally absent.
};

export const mockUiStates = {
  verification_unavailable: {
    kind: 'retryable_failure',
    title: 'Verification is temporarily unavailable',
    message: 'Your ticket details were not saved. You can try again shortly.',
    action_label: 'Try again',
  },
  verification_expired: {
    kind: 'expired',
    title: 'Selection window expired',
    message: 'Start verification again to choose a passenger.',
    action_label: 'Start again',
  },
  request_expired: {
    kind: 'expired',
    title: 'This request expired',
    message: 'Exchange requests are only a way to express interest in connecting.',
  },
  offline_message: {
    kind: 'offline',
    title: 'You are offline',
    message: 'Messages will appear after the connection returns.',
    action_label: 'Retry',
  },
  no_match: {
    kind: 'empty',
    title: 'No reciprocal matches yet',
    message: 'You can keep discovery on and check again later.',
  },
};

export const mockModeration = {
  report_target_types: ['user', 'exchange_request', 'conversation', 'message'],
  report_categories: [
    'harassment_or_abuse',
    'coercion_or_threats',
    'spam_or_scam',
    'safety_concern',
    'impersonation',
  ],
  max_report_comment_characters: 1024,
  block_confirmation: {
    title: 'Block this person?',
    message: 'They will no longer appear in discovery or contact you here.',
  },
};

export const mockAccountDeletion = {
  confirmation_text: 'DELETE',
  requires_recent_reauthentication: true,
  notice: 'Access is revoked immediately. Final identity cleanup is scheduled within 30 days.',
  success_receipt: {
    id: '18181818-1818-4181-8181-181818181818',
    status: 'pending',
    requested_at: '2026-12-21T09:00:00+05:30',
    delete_after: '2027-01-20T09:00:00+05:30',
  },
  // Never put a Firebase step-up token or sign-in credential in this fixture.
};

export const mockSeed = {
  reference_time: mockReferenceTime,
  profile: mockProfile,
  people: mockPeople,
  verification: mockVerification,
  verification_states: mockVerificationStates,
  journeys: mockJourneys,
  preferences: mockPreferences,
  berth_capabilities: mockBerthCapabilities,
  matches: mockMatches,
  exchange_requests: mockExchangeRequests,
  conversations: mockConversations,
  messages: mockMessages,
  notifications: mockNotifications,
  home: mockHomeSummary,
  empty_states: mockEmptyStates,
  entry_options: mockEntryOptions,
  ui_states: mockUiStates,
  moderation: mockModeration,
  account_deletion: mockAccountDeletion,
};
