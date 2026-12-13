# Sheet fixes
1. useSheet: shared `closed` flag set in the close `done` callback (closing stays true until next open). close() no-op when closing/closed. open() when closed => fresh mount (new key). finishClose skips unmount if reopened meanwhile.
2. close() with height 0 (before onLayout): pendingOpen cleared, unmount directly.
3. progress = open fraction * fade, so reduced-motion close drops it to 0.
4. behindSheetProps(sheet) exported from BottomSheet.tsx; spread on the content behind (Android no-hide-descendants). Applied in app/dev-sheet.tsx. PartSheet host must spread it too.
5. WearGauge `celebrateOnDraw` prop (default false); PartSheet must pass it. haptics: subscriber errors caught.
Extra: backdrop navy (brandSecondary), close button in its own 44px header row, chart.gaugeTrackVisible token, tick at 12 o'clock for ratio > 1.
Test: src/lib/haptics/__tests__/haptics.test.ts (mutation: removing try/catch -> red).
Live check: emulator was on the launcher when I looked (shared), not verified.
