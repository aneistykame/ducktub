# How to start

A chat app in two parts:

| Part | Folder | Stack | URL |
|---|---|---|---|
| Frontend | `/` (repo root) | Quasar 2, Vue 3, Pinia | http://localhost:9000 (SPA) or http://localhost:9200 (PWA) |
| Backend | `slek-server/` | AdonisJS 7, Lucid ORM, SQLite | http://localhost:3333 |

Both must be running at the same time. The frontend can run as a normal web page (SPA, step 3) or as an installable progressive web app (PWA, step 4).

## Requirements

- Node.js 24 or newer (`node -v`)
- npm (ships with Node)

You don't need a database server: SQLite stores everything in `slek-server/tmp/db.sqlite3`.

## 1. Backend (first time)

```bash
cd slek-server
npm install
```

Create `slek-server/.env`. It is gitignored, so every machine needs its own:

```env
TZ=UTC
PORT=3333
HOST=localhost
LOG_LEVEL=info
APP_KEY=<paste a generated key here>
APP_URL=http://localhost:3333
NODE_ENV=development
SESSION_DRIVER=cookie
```

Generate a value for `APP_KEY`. It encrypts the session cookie:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Create the database tables and fill them with demo data:

```bash
node ace migration:fresh --seed
```

## 2. Backend (every time)

```bash
cd slek-server
npm run dev
```

You should see the server listening on `http://localhost:3333`. Opening that URL returns `{"hello":"world"}`.

## 3. Frontend as a web page (SPA)

In a second terminal, from the repo root:

```bash
npm install      # first time only
npm run dev
```

The browser opens at http://localhost:9000. The frontend calls the backend at `http://localhost:3333`. To use a different address, set `API_URL` before `npm run dev`.

## 4. Frontend as a PWA

The PWA is the same app plus a web app manifest and a service worker (configured in `src-pwa/` and in the `pwa` section of `quasar.config.js`). That lets you install it as its own window.

### Development

From the repo root, with the backend running:

```bash
npx quasar dev -m pwa
```

The browser opens at **http://localhost:9200**. PWA mode uses a different port from the SPA (9000), so the two can run side by side.

### Production build

```bash
npx quasar build -m pwa
npx @quasar/cli serve dist/pwa
```

The first command writes the finished app to `dist/pwa`. The second serves it at **http://localhost:4000**. The first time, `npx` asks to download `@quasar/cli`; answer yes. The backend must still be running in development mode (`npm run dev` in `slek-server`), because only then does it accept requests from other ports.

### Install it

1. Open the PWA address (`localhost:9200` or `localhost:4000`) in Chrome or Edge.
2. Click the install icon at the right end of the address bar, or use the browser menu → **Cast, save and share → Install page as app** (in Edge: **Apps → Install this site as an app**). The app's name comes from `productName` in `package.json`.
3. The app opens in its own window and gets a Start menu and desktop entry. Uninstall it from that window's "…" menu.

### Things to know about the PWA

- **Open it at `localhost`.** Service workers, installation and notifications only work on `https://` or on `localhost`. A LAN address like `192.168.x.x` loads the app but without PWA features.
- **Notification permission is separate for each address.** `localhost:9000`, `localhost:9200`, `localhost:4000` and the installed app all ask again. The app asks after your first click in the chat. In Edge the prompt may hide behind a bell icon in the address bar.
- **Notifications only show when the app isn't visible.** Minimise the window or switch tabs to test them. A window that's just behind another window still counts as visible, so you get the in-app toast instead.
- **The service worker caches the built app.** After a new `quasar build -m pwa`, reload twice or close and reopen the installed app to get the new version. If an old version sticks, open DevTools → Application → Service workers → **Unregister**, then reload.

## Demo accounts

The seeder creates 16 users, 5 channels, messages and one invitation. All seeded accounts use the password `quack123`. Log in with either the nickname or the email:

| Nickname | Email | Note |
|---|---|---|
| `pip` | pip@example.com | Member of most channels, invited to `secret-lake` |
| `ed` | ed@example.com | |
| `tom` | tom@example.com | Admin of `secret-lake` |

You can also register a new account on the login page.

## Resetting the database

This drops every table, re-runs the migrations and re-seeds the data:

```bash
cd slek-server
node ace migration:fresh --seed
```

Don't run `node ace db:seed` on its own against a database that already has data. The seeder uses fixed IDs and will fail on duplicates.

Channels with no activity for 30 days are deleted automatically the next time someone loads or creates channels. If the seeded channels vanish after a long break, reset the database.

## Troubleshooting

| Problem | Fix |
|---|---|
| Backend exits with `Missing environment variable` | `slek-server/.env` is missing a key. Compare it with the block in step 1. |
| Login succeeds but you're immediately sent back to the login page | Open the frontend at `localhost:9000`, not `127.0.0.1:9000`. The session cookie only reaches the backend when both use the same hostname. |
| `no such table` errors | Run `node ace migration:fresh --seed` in `slek-server`. |
| Network errors in the browser console | The backend isn't running. Start it with `npm run dev` in `slek-server`. |
| Port 3333 or 9000 already in use | Stop the other process, or change `PORT` in `.env` and set `API_URL` to match. |
| No install icon in the address bar | Open the PWA address (`localhost:9200` or `localhost:4000`), not the SPA on `localhost:9000`. Wait for the page to finish loading; if the app is already installed, the browser offers to open it instead. |
| The PWA shows an old version after a rebuild | DevTools → Application → Service workers → **Unregister**, then reload. |
| No notifications in the PWA or in Edge | Click once in the chat so the app can ask for permission, and allow it. If you blocked it earlier, reset it from the lock icon next to the address → Site permissions → Notifications. Windows must also allow notifications for the browser (Settings → System → Notifications). |
| Messages take about 2 seconds to send in Firefox (the browser dev tools show a long `Connecting` time, usually on Windows) | In `slek-server/.env` set `HOST=::` and write `APP_URL=http://localhost:${PORT}`, then restart the backend. This makes the backend reachable from other devices on your network, so use it only on a network you trust. |

## Other commands

| Where | Command | What it does |
|---|---|---|
| root | `npm run lint` | Formats and lints the frontend |
| root | `npm run build` | Builds the frontend for production into `dist/spa` |
| root | `npx quasar dev -m pwa` | Runs the frontend as a PWA at `localhost:9200` |
| root | `npx quasar build -m pwa` | Builds the PWA for production into `dist/pwa` |
| root | `npx @quasar/cli serve dist/pwa` | Serves the built PWA at `localhost:4000` |
| `slek-server` | `npm run typecheck` | Type-checks the backend |
| `slek-server` | `npm run lint` | Lints the backend |
| `slek-server` | `npm test` | Runs the backend tests |
