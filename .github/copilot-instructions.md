# react-scroll-anchor
Library that restores scroll position by ANCHOR ITEM (stable key + offset),
not by pixels, so it survives async loading and changing item heights.

## Rules
- TypeScript strict. No `any`. No runtime dependencies in core.
- src/core is pure: no DOM access, no React, no Date.now() without a parameter.
- Every exported function gets a Vitest test in test/.
- SSR-safe: never touch window/document at import time.
- Small functions, explicit names, a short comment for non-obvious math.
- Do not add dependencies without asking.