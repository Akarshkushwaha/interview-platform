# CodeSync

One room for technical interviews. You and the candidate write code in the same editor, sketch the system on the same board, and talk over video. You can also set a take-home task and open the interview on the work they hand in.

**Live demo:** [interview-platform on Vercel](https://interview-platform-bitv.vercel.app/)

![The CodeSync front page](docs/images/landing.png)

## What it does

**In the room**

- **Shared code editor.** Both people type in one file and see each other's cursor. Work is saved as you type, so a refresh loses nothing. Each question and language keeps its own file.
- **Run code.** JavaScript, TypeScript and Python run in the browser against test cases, and everyone sees the result. Java and C++ can be edited but not run.
- **Notepad.** A plain page next to the languages, for writing down an approach in words. It is saved and shared like the code.
- **369 coding questions, 20 design questions.** Coding questions cover 14 topics from arrays to dynamic programming, including linked lists, trees and graphs. Search by name, topic or the name a problem is widely known by, or filter by difficulty.
- **Ask your own question.** Write or paste a question that is not in the list. The candidate reads it as you type and solves it in the shared editor. Only the interviewer can change the wording.
- **System design board.** A shared Excalidraw board with about 60 parts, from DNS and API gateways to shards, event streams and circuit breakers. Search them, drop in ready-made blocks such as a database with replicas, or add a part under your own name.
- **Video.** Camera, microphone, screen sharing and recording. The candidate sees a notice while a recording is running.
- **Interviewer controls.** Choose the question, move everyone between code and design, run a shared timer, and keep private notes.

![The shared editor with test results](docs/images/room-code.png)

![The system design board](docs/images/room-design.png)

**Around it**

- **Practice on your own.** Anyone signed in can pick a question and solve it without an interviewer. Your code is kept, solved questions get a tick, each topic has a progress bar, and solving something every day builds a streak. Nobody else can see any of it. System design problems can be practised too: functional and non-functional requirements beside your own board and notes.
- **Profile.** A headline, bio and LinkedIn, GitHub and portfolio links, above a heat map of the year. Each square is a day, darker for more questions, and picking one lists what you solved. Only you can see it.
- **Scheduling.** Book by email, reschedule, cancel, or start a room straight away. The interview appears for the candidate once they sign in with that address, or you can send them a single-use invite link.
- **Take-home assignments.** Set a task with a deadline. The candidate works in the editor and board or links a repository. After they submit, you score it privately and book an interview that opens with a copy of their work.
- **Review.** Afterwards, both people can reopen the final code and board. Interviewers can also add feedback and record a decision.

## Architecture

![Hand-drawn picture of the full CodeSync architecture](docs/images/architecture.png)

- **Code and board** go straight from the browser to Convex over a WebSocket. Convex checks who is asking, saves the change and pushes it to everyone else in the room. Yjs merges typing, so two people can edit the same line without losing anything.
- **Video** goes through Stream. The Next.js server first asks Convex whether you are in the interview, and only then adds you to the call. After that, audio and video travel between your browser and Stream.
- **Running code** happens in the browser of the person who presses Run, inside a locked frame. It never runs on a server, so treat a passed test as a help for the interviewer and not as proof.
- **Rules** live in one file, next to the data. Hiding a button is never the only protection.

## Who can see what

Every database function checks the signed-in user on the server. The rules are in [`convex/lib/auth.ts`](convex/lib/auth.ts).

| | Candidate | Interviewers on it | Anyone else |
|---|---|---|---|
| The interview, code, board and recording | Yes | Yes | No |
| Feedback and the decision | No | Yes | No |
| Private notes | No | Only their own | No |
| Take-home work before it is submitted | Yes | No | No |
| Take-home work after it is submitted | Yes | The person who set it, and interviewers in the follow-up | No |

Practice code, progress and the profile are private to the person practising, whichever role they have. "Solved" is reported by their own browser, so it is a personal tick and not proof.

- People choose interviewer or candidate once, when they sign up. It cannot be changed in the app afterwards.
- Video calls use a members-only Stream call type. The server adds you to a call only if you are on that interview.
- Code runs in a sandboxed frame with no access to the page, your session or the network, apart from downloading the Python runtime.

## Built with

Next.js 16, React 19, Convex, Clerk, Stream Video, Monaco with Yjs, Excalidraw, Pyodide, three.js, Tailwind CSS and Radix UI.

## Set it up

You need Node.js 20.9 or newer, and free accounts with [Convex](https://www.convex.dev/), [Clerk](https://clerk.com/) and [Stream](https://getstream.io/).

1. **Install**

   ```bash
   git clone https://github.com/Akarshkushwaha/interview-platform.git
   cd interview-platform
   npm install
   cp .env.example .env.local
   ```

2. **Clerk.** Copy the publishable key and secret key into `.env.local`. Then create a JWT template named `convex` that includes these claims:

   ```json
   {
     "aud": "convex",
     "name": "{{user.full_name}}",
     "email": "{{user.primary_email_address}}",
     "email_verified": "{{user.email_verified}}",
     "picture": "{{user.image_url}}"
   }
   ```

   Without the two email claims, interviews booked by email will not reach the candidate. Set `domain` in [`convex/auth.config.ts`](convex/auth.config.ts) to your Clerk Frontend API URL.

3. **Convex.** Run `npx convex dev` and leave it running. It fills in the Convex values in `.env.local`.

4. **Stream.** Copy the API key and secret into `.env.local`, then create the members-only call type:

   ```bash
   npm run setup:stream
   ```

5. **Start the app** in a second terminal:

   ```bash
   npm run dev
   ```

**Optional: Clerk webhook.** It keeps names and photos current and handles deleted accounts. In Clerk, add an endpoint at `https://<your-deployment>.convex.site/clerk-webhook` for `user.created`, `user.updated` and `user.deleted`. Then store its signing secret in Convex:

```bash
npx convex env set CLERK_WEBHOOK_SECRET <signing secret>
```

## Test it

```bash
npm test             # who can see and change what
npm run typecheck
npm run test:e2e     # real browsers: a full interview, an assignment, practice, every page
```

The browser tests need Google Chrome, `npx convex dev` running, and Clerk **development** keys. They create three test users in your Clerk instance and real calls in your Stream app. Stream limits how many requests you can make a minute, so avoid running them many times in a row.

## Deploy

1. Set `domain` in `convex/auth.config.ts` to your production Clerk Frontend API URL, then deploy the database functions with `npx convex deploy`.
2. Add the values from `.env.example` to your host, using production keys, and deploy the site. On Vercel the default build command works.
3. Run `npm run setup:stream` if the production Stream app is a different one.

### Upgrading from the first version

The first version let any signed-in user read all interviews and join any call. Do these in order:

1. Deploy the functions and the site together. The old site does not work with the new functions.
2. The first version let anyone name the interviewers of an interview. Look through the old rows with `npx convex data --prod interviews` and remove any you do not recognise. Then give the rest their interviewer records:

   ```bash
   npx convex run --prod interviews:backfillInterviewers
   ```

3. Once the new site is live, close old calls to people who were not in them. This breaks the first version, so do it last:

   ```bash
   npm run setup:stream -- --lock-default
   ```

Existing users are asked to choose their role the next time they sign in.

## Find your way around

| Path | What is there |
|---|---|
| `convex/` | Database schema, access rules and every server function |
| `src/components/room/` | The live room: editor, board, runner, video |
| `src/components/landing/` | Front page and the 3D model |
| `src/app/(app)/` | Signed-in pages |
| `src/app/practice/`, `convex/practice.ts` | Solving a question alone, and the progress it records |
| `src/app/(app)/profile/`, `convex/profile.ts` | The profile page and its heat map |
| `src/constants/questions/` | Coding questions, one file per topic. Each needs a working answer in `tests/unit/answers/` |
| `src/constants/index.ts` | Design prompts and assignment templates |
| `public/sandbox/` | The isolated page that runs candidate code |
| `tests/` | Access tests and browser tests |

## License

MIT
