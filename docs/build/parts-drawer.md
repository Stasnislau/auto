# Parts drawer (right edge)
- useSheet/BottomSheet/sheetPhysics: edge 'right' added (isSideEdge helper); left drawers unchanged.
- src/features/parts-drawer: PartsDrawerProvider (mounted in app/_layout), PartsList. Edit: src/features/car-edit/PartEditForm + draft.ts (toPartDraft/toPartEdit, OTHER_MODEL).
- Data: InstalledPart.model?, PartEdit.model (undefined keeps, '' clears, trimmed), partEditRequest in garageEdit, src/data/part-models-catalog.json + partModelCatalog.ts.
- CarEditForm: per-part section removed; request sent with parts: [].
- PartSheet shows "Model: ..." line.
- Not done on device: no emulator screenshots.
