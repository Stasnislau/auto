# Motion pass

- Left drawer: `useSheet(onClosed, 'left')` (edge lives on SheetApi, BottomSheet reads it). Travel/extent are along the closing axis, so rubber band, hysteresis, decideRelease are shared; `alongClose` and `edgeOffset` in sheetPhysics map the axis. Part drawer uses it.
- Hover/focus: Pressable has no `hovered` state in RN 0.88 (only `pressed`), so usePressScale tracks onPointerEnter/Leave and onFocus/onBlur. Ring is an outline (`focusRing`). No Android ripple: it would fight the orange scale feedback.
