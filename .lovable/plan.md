## The bug

`src/components/RepIQModal.tsx` builds the modal JSX into a `const node = (...)` block (lines 181–453) but the component function never returns it. Clicking a politician/member card correctly fires `openRepIQ(...)` → `setActiveRep(rep)`, so the state updates, but `<RepIQModal>` itself renders `undefined`. That's why nothing appears.

`createPortal` is already imported at the top of the file but never used.

## Fix

One small edit — add a `return` at the end of the component, using `createPortal` so the modal mounts on `document.body` and isn't affected by the phone frame's `overflow-hidden` clipping ancestor.

```diff
    </>
  );
+
+  return createPortal(node, document.body);
};
```

No changes needed to `MyRepsPanel`, `MembersPanel`, `DemoContext`, or `DemoApp` — their click handlers and state plumbing are already correct.

## Verification

- Demo → Track tab → enter ZIP → click a rep card → RepIQ modal appears.
- Demo → Discover → Members → click any member → modal appears with their photo/party/state/district.
- /politicians → click any politician → modal appears (already mounted in `Politicians.tsx`).
- Close (X / backdrop / Esc) still works.
