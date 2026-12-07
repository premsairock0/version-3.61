# IPL Mock Auction — Version 3.61 (v3.61.0)

**New:** See [V3.61-REVIEW.md](V3.61-REVIEW.md) for performance, milestone voice calls, new auction graphics, player/lot counters and portrait updates. Earlier review files describe previous phases.

Unofficial, free-to-play multiplayer fan game using virtual INR. Built on our verified Phase 2 source. React/Vite, Node/Express, Socket.IO. Four human teams (SRH, RCB, CSK, MI); two simultaneous active rooms. Original 282-player dataset and provisional retained squads unchanged. No RTM.

## 1. Run locally on Windows

1. Extract the ZIP into a NEW folder, keeping your working v1 as backup. Open the folder containing package.json in VS Code.
2. Install Node.js 22+ LTS, if needed.
3. In the VS Code terminal run:
   ```powershell
   npm ci
   npm run dev
   ```
   If PowerShell blocks npm.ps1, use Command Prompt or npm.cmd.
4. Visit http://localhost:5173 (or the Vite port printed in terminal).
5. Health endpoint: http://localhost:4000/api/health. Expected storage: local.
6. Open four fresh tabs, create a room and join using the room code; each person selects a separate team and clicks Ready. Host starts. Use Quick Test (12 players) first; full mode uses all 282.

No database credentials needed. Local persistence is ON by default, using runtime/rooms.json. Do not manually edit that file while the server runs; it contains private session tokens. Do not commit runtime/ or .env.

## 2. Test restart recovery
1. Start a room with all four teams, place an accepted bid.
2. Stop the server with Ctrl+C (you can also simulate a crash).
3. Run npm run dev again. Keep browser tabs open, or refresh them in the same tabs.
4. Reconnecting users recover their original team and auction state. The current lot is PAUSED after restart, with its last persisted bid and time remaining as of the last successful save. This deliberately does not charge anyone during downtime.
5. Wait until all four participants are connected, then the host clicks Resume. If the restart happened after a sale, result stays visible until host clicks Next player.
6. A completed room frees an active-room slot while its results remain available to original participants. Close Room explicitly deletes its saved data. Export before closing.
7. Inactive lobby rooms are removed after 10 minutes with everyone offline during a running server. Recovered rooms remain available for reconnecting.

Browser session tokens are stored per tab. Do not duplicate a tab for a new player if doing so copies sessionStorage; use a fresh tab or a private/browser-profile window. Clearing a session discards the token, so don't clear while playing. If the server is restarted with a different storage file or mode, old sessions won't exist there.

## 3. Supabase setup (optional; recommended before deployment)

The backend supports a Supabase PostgreSQL snapshot store via the PostgREST API. No frontend Supabase client or extra npm dependency is needed.
1. Create a Supabase project in your own account.
2. In its SQL Editor, run the entire file supabase/schema.sql.
3. Obtain the project URL and the legacy service_role key from your project API settings. This implementation uses the JWT service_role credential for Authorization.
4. Create a file called .env in the project root (copy .env.example):
   ```dotenv
   PORT=4000
   STATE_MODE=supabase
   SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SERVICE_ROLE_KEY
   ```
   Never paste the service role key into frontend code, VITE_ variables, GitHub, chat, or screenshots.
5. Stop and restart npm run dev. Visit /api/health and confirm storage is supabase.
6. Create a new test room. In the SQL Editor you can verify writes without exposing tokens:
   ```sql
   select id, updated_at, jsonb_array_length(rooms) as room_count
   from public.auction_state;
   ```
7. Repeat the restart-recovery test from section 2. Local and Supabase modes are separate stores; there is no automatic migration.
8. To switch back, set STATE_MODE=local and restart.

The SQL design intentionally uses one private JSONB snapshot row rather than the eight normalized tables initially discussed. With two rooms and one writer, this gives one atomic database write for sessions, purses, lots, accepted bids, purchases and results. It avoids partial writes/double settlements. Normalized analytics tables can be added in a later phase. RLS enabled, public/anon/authenticated grants revoked. Only the backend service_role can access it.

The adapter was tested with a mocked HTTP endpoint, not a live Supabase project; the local persistence path was tested with a real backend restart. A live credential-based integration test is still required on your project.

## 4. New auction rules and controls

- Original base price opens the bid.
- Each accepted bid resets server-controlled timer to 15 seconds. Sold/unsold at expiry. six-second result display; host cannot advance early.
- Revised increments (integer lakh): current <100: +5; 100 to <500: +20; 500 to <1000: +25; >=1000: +50.
- Minimum squad 20 including retained, maximum 25, max 8 overseas; no RTM. Reserve 30 lakh for each mandatory remaining slot. Final incomplete squads are explicitly flagged (quick mode may not allow complete squads).
- After main pool, unsold players enter nomination stage; each team can nominate/toggle. Host starts one accelerated round, deduplicating nominations, using original base prices. Never reoffer sold players. No further reoffer after this round.
- Host may pause/resume, advance following results, remove participants in lobby only, transfer host to another connected participant, end auction with confirmation, or close room. End is blocked if there is a pending winning bid. Close is destructive and deletes saved room.
- On all users disconnecting, live auction pauses; result waits for host. Individual disconnected players retain their seats. Host may pause while waiting.
- Squad details include retained/purchased lists, totals, overseas/Indian counts, spending, slots, minimum remaining requirements, budget ceiling (subject to player eligibility) and most expensive purchase. Purchased players include roles; original retained seed has no role data, so retained roles are not invented.
- Final JSON export includes squads, sold/unsold results and all accepted bids. CSV exports squad membership and purchase prices.

## 5. Commands and testing
- npm run dev: both frontend/backend
- npm run server: backend only
- npm run client: frontend only
- npm run build: production frontend
- npm start: production frontend + backend from one origin
- npm test: automated engine, real Socket.IO clients, actual backend restart, local and mocked Supabase storage tests

LAN testing: npm run build then npm start; friends on same Wi-Fi can open http://YOUR-PC-LAN-IP:4000 (use ipconfig). Allow Node on private Windows Firewall networks if necessary. No public port forwarding.
Production build and npm start serve the app from one origin, so no separate frontend config is necessary. Vite dev proxy assumes port 4000.

## 6. Code map and events
- backend/server.js: Express, Socket.IO, serialized state mutations, save-before-ack/broadcast.
- backend/engine.js: rules, timers, room state, recovery, nominations, host controls.
- backend/store.js: local atomic rename / Supabase JSONB snapshot / test memory store.
- backend/data/players.json: original 282 player dataset.
- backend/data/teams.js: four provisional seed squads and purses (MI 32.60 Cr pending verification).
- supabase/schema.sql: database initialization.
- frontend/src/main.jsx: functional React interface and export.
- tests/: engine, socket, phase 2, restart.

REST: GET /api/health (storage, active room count, player count); GET /api/players (without DOB).
Socket.IO: create {name,mode}, join {code,name,token?}, select {team}, ready, start, bid {round,amount}, pause, resume, next, nominate {id}, accelerated, transfer {id}, remove {id}, end, close. Commands use acknowledgement callbacks; state broadcasts only within room. All game rules enforced on backend; no public mutation REST APIs.
A serialized mutation queue prevents simultaneous bid races and persists before acknowledgement. Timers validate phase/round/deadline to prevent stale callbacks. If persistence fails, backend stops rather than advertising unsaved bids; restart to recover last persisted snapshot. Many DB requests may add latency; production trial required.

## 7. Remaining before public release (Phase 3/4)
Professional UI, verified player/team data, branding rights, live Supabase test, deployment, stronger anti-abuse/rate limits, monitoring, archiving policy, and eight-device trial. This build is single-process only; don't run multiple backends against the same state row. Finished history is retained until host closes; long-term retention/cleanup is future work. Keep the backend service key server-only. No live hosting or public deployment has been done.

## Phase 3 — Auction Arena UI and custom bids
The 2027 dataset still contains 282 players, not 286. Original player list and provisional team seed are untouched.
- New original broadcast-inspired dark navy/gold design, responsive layout, team-colored lobby, invite links, room availability, arena, live bid feed, upcoming lots, squad and history tabs, searchable/filterable nominations, sale banners and optional browser speech announcements.
- Player arch sits above the three-part horizontal capsule: base price / current bid / leading team. Stats show actual IPL, Test, ODI, T20 caps, age, batting/bowling style; missing values show a dash. Generic portrait SVG is a safe local fallback for every player. No real images are bundled because attempted downloads did not succeed; add verified licensed local files via public/players/README.txt and src/playerImages.json.
- Standard and custom bids use the same canonical bid ladder, in whole lakhs. Opening reserve price is always legal, even off the ladder; afterwards use the next valid absolute ladder rung (e.g. 125L -> 140L, 150L -> 160L). Custom jumps must be above the current bid, at least the next valid bid, and match an allowed rung. Rs 9.75 Cr -> 10 Cr -> 10.50 Cr -> 11 Cr; 10.25 Cr is invalid. 1–5 Cr: 1.00, 1.20, 1.40 etc; 5–10 Cr: 5.00, 5.25 etc.
- Socket event customBid {round, amount, expectedAmount}, integer lakh. Reject stale current amount, invalid rung, same leading team, expired round, overspend, overseas/full squad. The regular bid event still requires the exact next bid. Custom bid confirmation is client-side only; server validation is authoritative.
- Browser speech is opt-in and depends on available voices; visual timer is always authoritative. Sale animation respects reduced-motion setting.
- Security: exact Socket.IO 4.8.4, ws override 8.23.0, socket.io-parser override 4.2.7. Avoid npm audit fix --force. Use npm install, npm audit, npm test.
- For local testing extract into a new folder; existing phase 2 runtime is not included. To migrate saved rooms, stop old backend, back up runtime/rooms.json, then copy it into the new project's runtime directory, or use the same configured Supabase store (only one backend may run). Start with fresh rooms for UI testing.
- All backend regression tests remain; additional custom-bid tests and network custom bids verify rules and synchronization.
- Phase 3 headless Chromium testing passed four independent browser sessions: create/join, four teams ready, custom 10 Cr, invalid 10.25 Cr, valid 10.50 Cr, all clients synchronized, mobile no horizontal overflow. Twelve automated tests and full npm audit passed at the time of packaging.

## Phase 3.1 — product UI refinement
Original nighttime exterior stadium background based on the supplied Uppal image, generated as an illustration rather than a documentary photograph. The hero heading, tagline and actions overlay the image. Create and Join have their own split layouts, with original franchise monograms (not official logos), starting purses and retained counts. Lobby has compact team rows and synchronized red/green status, copy confirmation and invite links.
Live room has a seated animated vector auctioneer. Sold triggers gavel strike and winning-team-only confetti. Unsold throws the lot card (not a player) into a wastebasket. Player portrait, statistics and bid capsule are compact; franchise balances are simple rows; live feed remains and upcoming players appear only on the set-break screen.

Timing: valid bids reset 15 seconds. On expiry the result displays for six seconds; no early skip during that display. Between different consecutive auction sets a server-authoritative 45 second break shows the next set roster. No bidding during break, no extra break after the last set in a round. The break recovers paused after restart and resumes once all four rejoin and host selects Resume break. Returning to live automatically switches squad view to arena following a break. A recovered settled result can be continued by host.

Room recovery: offline lobbies expire after ten minutes, including lobbies restored after restart. In-progress auctions are kept so a valid game is not erased merely because a laptop shuts down. To manually release a stuck room, STOP THE BACKEND first, then:
  npm run rooms:list
  npm run rooms:close -- ABC123 --confirm
This uses the configured storage mode and permanently deletes only the selected room (export or back up first). Never use the admin script while a backend process is running. Restart npm run dev after closing rooms. No public admin endpoint is exposed.

All prior data, round validation, custom bids, persistent state and secure dependency overrides are preserved. For real portraits see frontend/public/players/README.txt. The original team monograms in Phase 3.1 have been superseded by the user-supplied logo assets in Phase 3.2.

## Phase 3.2 — table-floor layout and auction audio
The live auction follows the supplied floor sketch: auctioneer and desk at the top, compact player portrait and price capsule immediately below, then four illustrated franchise tables. Each table shows the team logo, remaining purse and squad counts. A server-confirmed leader raises a logo-bearing paddle carrying the exact accepted amount; the previous leader's paddle lowers. Every participant sees the same accepted value in the paddle, bid capsule and feed. The winning paddle stays raised during the result, and only the winning client sees confetti. No bid rules, data, room capacity or break timing have changed. A 10.25 crore jump remains invalid; 10.50 crore is the next valid rung after 10 crore.

Use the **Audio off** button to enable sound in each browser (browser autoplay restrictions require a click). Voice uses the device's browser speech synthesis, preferring English (India), then English (UK), then another English voice. The opening call says the player name and reserve price once, followed by “Anyone up?”; accepted bids are called once. At six seconds, “Going once”; at three seconds, “Going twice”. Each accepted bid resets the timer and cue sequence. On sold, the animated gavel impact triggers the bundled original wooden-gavel effect and a single sold call. Unsuccessful lots get one unsold call. Calls are deduplicated by room, lot, and bid; paused/late sessions do not replay obsolete cues. Actual voice timbre depends on the installed browser/OS voices. The gavel WAV is local and needs no service or API key.

The four team marks now use the logo assets supplied or referenced by the user's attachments, stored locally under frontend/public/teams. See frontend/public/teams/SOURCES.md. These are franchise trademarks; the project is an unofficial fan prototype. Verify permissions before public distribution. Player portrait fallback, landing page, and room administration are unchanged.

Tests: 19 automated tests, including three dedicated voice cue tests, eight Socket.IO clients across two separate rooms, persistence and set breaks. Run npm test and npm run build.

## Phase 3.3 — immersive auction layout
The live view removes the large site header, room title and tab bar. The auctioneer is at the top of the screen, with a speaker icon and compact options menu for squad/history navigation, invitation, room management and photo credits. Player card has a centered portrait and two segments before a bid (base price and player name), expanding to three on an accepted bid (base price, player name, current bid and leader). The four colored table tops display their abbreviated team names, not logos; only the accepted leading bidder has a raised logo-bearing paddle with its amount, persistent until outbid or the next lot. No personal 'YOU' label is displayed on tables. Lobby selected colors and red/green ready buttons have been strengthened.

Thirteen player photographs are bundled from individually identified Wikimedia Commons files with published CC BY/CC BY-SA or public-domain status. Source and attribution appear in frontend/public/players/CREDITS.md and credits.json. The remainder use an original generic placeholder; no synthetic celebrity portraits or invented likenesses. Photo copyrights and personality/trademark rights are distinct; before publicly redistributing this fan prototype, review logo and image permissions.
No changes to auction engine, bid ladder, timers, voice code, roster or player dataset.
