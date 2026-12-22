# Seat Buddy UI design plan

This is the product and screen outline for the first UI design pass. The first implementation should use local fixtures from `src/mocks/fixtures.js`; it should not call the backend.

## Design philosophy

- **Calm and practical:** Make the app feel like a travel utility. Keep the visual hierarchy clear and avoid urgency, gamification, or social-feed patterns.
- **Trust through plain language:** Call a request an expression of interest. Acceptance opens a conversation; it does not complete, approve, or guarantee a railway berth exchange.
- **Privacy by default:** Show aliases and berth types in discovery. Do not display PNRs, passenger names, coach numbers, or berth numbers in matches. Only participants can choose to share exact coordination details inside an accepted conversation.
- **Context before action:** Keep train date and overlapping stations visible when someone considers a match or request, so users understand why they matched.
- **Accessible, low effort:** Use readable type, strong contrast, large touch targets, explicit labels and confirmation for consequential actions. Put one main action on each screen and disclose detail progressively.
- **No invented certainty:** Mark verification, preference and request states clearly. Explain empty and unavailable states without implying that a match or exchange is guaranteed.

## Starting visual direction

These are design starting points for review, not a locked brand system:

- Use a warm near-white canvas (`#F6F7F4`), dark ink text (`#17212B`) and a deep teal primary action (`#145C50`). Use muted slate for supporting text and a restrained amber for pending states. Reserve red for destructive actions and errors.
- Use platform system typography with a clear scale: compact labels, 16 pt body copy, and short, confident screen titles. Avoid decorative type that makes a travel utility feel like a social app.
- Prefer simple surfaces, thin dividers and rounded cards only where they group related information. A lightweight station-to-station line can show journey overlap; it should not resemble an official railway ticket or imply official affiliation.
- Use initials in a neutral avatar circle. Keep motion short and functional, and respect reduced-motion settings.

## Screen map

| Area | Screens and purpose | Fixture coverage |
| --- | --- | --- |
| Entry and profile | Welcome/sign-in entry; choose an alias; first-use explanation | Current profile plus a no-journey/new-profile state |
| Journey verification | Enter ticket details; show progress; choose an ordinal passenger candidate; show success, invalid-input, not-found and provider-unavailable states | `verification`, `verification_states`; never store a PNR or passenger identity in fixtures |
| Journeys | Home overview; journey list/detail; verified, expired and no-match states | `journeys`, `home` |
| Preferences | Current berth, desired berth types, discoverability consent; save confirmation | `preferences`; class capability examples are in design documentation, not asserted from arbitrary classes |
| Discovery | Match list; match summary; request confirmation; no-match state | `matches`, each with same-date journey context and overlap stations |
| Requests | Inbox/outbox; pending, accepted, declined, cancelled and expired state presentation; accept/decline/cancel confirmation | `exchange_requests` and related mock person aliases |
| Conversations | Conversation list; active chat; closed read-only chat; report/block action sheet | `conversations`, `messages` |
| Notifications | Notification list and read/unread presentation | `notifications` |
| Account and safety | Profile/alias; sign out; account deletion confirmation; contextual report/block flows | `profile`; no mock list of blocked users because the current backend contract has no block-list endpoint |
| Shared states | Loading, empty, retryable failure, expired verification, offline/reconnect, and destructive-action confirmation | `verification_states`, expired journey/request and closed conversation fixtures |

## Product flow

1. User signs in and chooses an alias.
2. User starts journey verification. Ticket input is transient. If verification returns multiple candidates, show ordinal choices only.
3. After selecting their passenger entry, user reviews the journey and sets a supported current berth, desired berth types and discovery consent.
4. User opens reciprocal matches for a journey. Match cards show alias, berth types and the overlapping segment only.
5. User sends an exchange-interest request. The recipient can accept, decline or ignore it. Acceptance opens a private conversation.
6. Users coordinate in chat. A conversation is not railway approval or a completed exchange. Blocking closes active communication; closed history is read-only.

## Data and contract notes

- `src/mocks/fixtures.js` uses backend OpenAPI-shaped snake_case fields where practical. Fields prefixed `ui_` or grouped under `mock_display` exist only to make screen prototypes understandable; they are not promises about API fields.
- All IDs, station names, train labels, timestamps and match tokens are synthetic. No PNR, passenger name, push token, Firebase credential, real train identifier, coach or berth number is included.
- Match tokens are mock strings only. Real match tokens are short-lived, authenticated evidence and should not be persisted in app state longer than needed to send the corresponding request.
- The backend match response intentionally omits the other passenger's identity and raw journey details. The UI should join only data it already owns or display fields explicitly allowed by the contract.
- The backend exposes a contextual block operation but no block-list endpoint. Avoid a settings screen that promises a manageable list until that contract changes.
- Some dates in the fixture are deliberately fixed for repeatable screenshots. Refresh them when creating a demo that must show future dates.
