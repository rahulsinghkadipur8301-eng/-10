REFERENCE MODULES — for Google AI Studio to integrate
jap-core.mjs: deterministic count math, manual entry validation, undo.
jap-offline-store.mjs: separate local profile, atomic IDB save, duplicate event IDs and exact resume. No backend, OTP, cross-device synchronization or actual UI integrated here. The full prompt defines those requirements and tests. Use stable event IDs per intended tap. Extend migrations, profile isolation, schema, history, and backup handling to production needs. The reference uses a digital undo stack; for large production histories implement an indexed event lookup/checkpoint strategy.
test-jap-core.mjs: run "node reference/test-jap-core.mjs" from extracted root. Tests pure counting/serialized resume, not browser IndexedDB or actual offline service worker.
