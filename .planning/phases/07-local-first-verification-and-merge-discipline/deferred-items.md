# Phase 07 Deferred Items

## Plan 07-01

- **Out-of-scope secret-shaped fixture cleanup:** Task 2's broad negative grep over existing focused source tests matched pre-existing dummy credential strings such as hosted-provider `Bearer ...` assertions and `sk-...` placeholder keys in source tests. Plan 07-01 intentionally owns only the verification matrix and does not edit source tests when focused verification passes. Follow-up should replace those fixture strings with non-secret-shaped placeholders or narrow the verification scan to planned modified files.
