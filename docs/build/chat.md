# Support chat

- Entry: chat IconButton in `DashboardHeader` (left of the gear) pushes `app/chat.tsx` -> `features/chat/ChatScreen`.
- `src/domain/chat.ts` (pure): `buildChatHistory(car, parts)` returns the seeded conversation as structured entries (kind, severity, numbers), not text. Parts are ranked with `sortByUrgency`; the most urgent comes first, the second one is the "kolejna część". Lifespan answer uses the spec lifespan (new part), status uses computed wear. `customerMessage`, `autoReply`, `normalizeDraft` for sending.
- `features/chat/chatText.ts` turns entries into Polish text through `pl.chat` and the formatters.
- `useChat`: history memoised on `car` and `parts` (so a mileage edit changes the numbers), sent messages in `useState`, auto reply after 900 ms, timers cleared on unmount. Memory only: leaving the screen drops sent messages.
- UI: inverted FlatList, `MessageBubble` (advisor left grey, customer right orange tint, time inside), sent messages and replies play `Appear`, which respects reduced motion. `ChatComposer`: multiline input + `IconButton variant="primary"` (new option, plus `disabled`). `KeyboardAvoidingView behavior="padding"`.
- Verified on emulator-5556: dashboard icon, opened chat, history for Octavia (and for a user-added car in another builder's session), advisor numbers.
- Not verified on emulator: typing, send, auto reply, keyboard avoidance. The emulator showed the Android stylus-handwriting toolbar instead of a soft keyboard and was shared with other builders (Metro reloads and route changes mid-run).
- Tests: `src/domain/__tests__/chat.test.ts`. Mutations: no sort, fixed severity, lifespan from kmLeft, only first part, no trim all red; renaming an entry id stayed green.
- `npm test`: 2 failures in `src/state/__tests__/garageEdit.test.ts` (another builder's files, in flux).
