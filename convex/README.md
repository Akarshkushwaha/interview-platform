# Database and server functions

| File | What it does |
|---|---|
| `schema.ts` | Tables and indexes |
| `lib/auth.ts` | Every access rule |
| `users.ts` | Accounts and the one-time role choice |
| `interviews.ts` | Booking, invites, status and call access |
| `rooms.ts` | The live room: stage, timer, presence, runs and private notes |
| `workspace.ts` | Shared code files and boards |
| `assignments.ts` | Take-home tasks, submissions and reviews |
| `comments.ts` | Interviewer feedback |
| `http.ts` | Clerk webhook, verified by signature |

## Adding a function

1. Start with a check from `lib/auth.ts`: `requireUser`, `requireInterviewer`, `requireParticipant`, `requireAssignment` or `requireWorkspace`.
2. Take the caller's identity from that check, never from an argument.
3. Use `internalQuery` or `internalMutation` for anything a browser should not call.
4. Add the function to `tests/unit/access.test.ts` and try it signed out, as a stranger, as the candidate and as the interviewer.
