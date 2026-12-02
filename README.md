<div align="center">

<img src="assets/readme-header.svg" alt="Ultron — security that never blinks" width="100%" />

<br />
<br />

<a href="https://discord.gg/QnWNz2dKCE"><img alt="Support" src="https://img.shields.io/badge/support-discord-141518?style=flat-square&labelColor=0a0b0d&logo=discord&logoColor=c9ccd1" /></a>
<img alt="discord.js" src="https://img.shields.io/badge/discord.js-v14-141518?style=flat-square&labelColor=0a0b0d&logo=discord&logoColor=c9ccd1" />
<img alt="Node" src="https://img.shields.io/badge/node-%E2%89%A5%2020.10-141518?style=flat-square&labelColor=0a0b0d&logo=nodedotjs&logoColor=c9ccd1" />
<img alt="PostgreSQL" src="https://img.shields.io/badge/postgres-optional-141518?style=flat-square&labelColor=0a0b0d&logo=postgresql&logoColor=c9ccd1" />
<img alt="License" src="https://img.shields.io/badge/license-custom-141518?style=flat-square&labelColor=0a0b0d" />

<br />

<sub>
palette&nbsp;&nbsp;
<img alt="" src="https://img.shields.io/badge/-0A0B0D-0a0b0d?style=flat-square" height="10" />
<img alt="" src="https://img.shields.io/badge/-1A1B1F-1a1b1f?style=flat-square" height="10" />
<img alt="" src="https://img.shields.io/badge/-4C4F56-4c4f56?style=flat-square" height="10" />
<img alt="" src="https://img.shields.io/badge/-8F959D-8f959d?style=flat-square" height="10" />
<img alt="" src="https://img.shields.io/badge/-C9CCD1-c9ccd1?style=flat-square" height="10" />
&nbsp;&nbsp;graphite &middot; titanium silver
</sub>

</div>

---

```console
ultron ~ $ whoami
> a self-hostable security and community core for Discord.
> antinuke, automod, moderation, tickets, logging — one process, no brokers.
```

---

## `// overview`

**Ultron** is an open source, self-hosted Discord bot for servers that would rather be
hard to knock over than busy cleaning up afterwards. It runs as a single Node.js process,
speaks **slash commands** and **prefix commands** (`!`) through one hybrid command layer,
and keeps every feature configurable per guild.

State is written to `data/` as JSON by default. Point it at **PostgreSQL** (via Sequelize)
when you outgrow a flat file — no rewrite, no migration heroics.

## `// at a glance`

| | |
|:---|:---|
| **runtime** | Node.js `>= 20.10`, discord.js v14 |
| **interface** | hybrid slash + prefix, per-guild prefix |
| **storage** | JSON by default · PostgreSQL optional |
| **surface** | 140 commands · 19 categories · 28 security modules |
| **deploy** | bare `node`, Docker, or any container host |

---

## `// feature set`

<table>
<tr><td valign="top" width="33%">

**Security & antinuke**

- Mass channel, role and webhook deletion guards
- Unauthorized bot-join blocking
- Configurable thresholds and punishments
- Per-guild whitelists for users and bots

**Automod**

- Invite and URL filtering with allowlists
- Anti-spam and mass-mention detection
- Channel and role exemptions

**Logging**

- Message edits and deletes with content snapshots
- Channel, role and emoji change history
- Joins, leaves, user updates, voice state
- Per-event channel routing

</td><td valign="top" width="33%">

**Moderation**

- Ban, kick, mute, softban, tempban
- Slowmode, lock/unlock, nickname control
- Bulk purge with filters
- Voice moderation — mute, deafen, move, kick
- Reason tracking on every action

**Tickets**

- Category-based support queues
- Claim, transfer, rename, close, reopen
- Full transcripts
- Self-service panel embeds

**Welcome & farewell**

- Rich embeds with images and backgrounds
- Test preview before going live
- Per-guild channel routing

</td><td valign="top" width="33%">

**Automation**

- Join to Create temporary voice channels
- Scheduled autoposts
- Automated bump reminders
- Auto-react bindings
- Vanity and reaction roles

**Community**

- Canvas profile cards and biographies
- Message and invite leaderboards
- AFK, reminders, todo lists
- Giveaways with reroll
- Roleplay, animals, memes, ship

**Utility**

- Unit, base and text conversions
- Server, user, role and invite inspection
- Server data export (bans, roles, members, messages)
- Wikipedia, calculator, hashing

</td></tr>
</table>

---

## `// quick start`

**Requirements:** Node.js `>= 20.10` · a Discord bot token

```bash
# 1 — clone
git clone https://github.com/Onyx-dev07/Ultron.git
cd Ultron

# 2 — install
npm install

# 3 — configure
cp .env.example .env
$EDITOR .env

# 4 — boot
npm start
```

On boot Ultron binds a health endpoint on `$PORT` (`/health`), syncs application
emojis, loads commands, and connects to Discord. Slash commands register on first
boot and are skipped afterwards unless the command payload changes.

### Docker

```bash
docker compose up -d --build
docker compose logs -f bot
```

---

## `// configuration`

All runtime configuration comes from `.env` (see `.env.example`).

| key | description |
|:---|:---|
| `DISCORD_TOKEN` | bot token from the Developer Portal |
| `CLIENT_ID` | application / client ID |
| `GUILD_ID` | optional test guild for command registration |
| `OWNER_IDS` | comma-separated owner IDs (owner-only commands) |
| `PREFIX` | default text prefix — `!` unless changed |
| `PORT` / `WEB_HOST` | health server bind address |
| `USE_POSTGRES` | `true` to switch from JSON to PostgreSQL |
| `POSTGRES_URL` | connection string (or discrete `POSTGRES_*` keys) |
| `AUTO_MIGRATE` | apply schema migrations on startup |
| `LOG_LEVEL` / `LOG_TO_FILE` | log verbosity and file sink |
| `SENTRY_DSN` | optional error reporting |
| `GROQ_API_KEY` | AI chat provider |
| `SERPAPI_API_KEY` | live web search for AI replies |

Guild-level settings are changed in Discord — `!setprefix` changes a prefix,
`!deleteprefix` resets it, and each feature ships its own `setup` subcommand.

---

## `// operations`

| command | what it does |
|:---|:---|
| `npm start` | boot the bot |
| `npm run build` | build checks |
| `npm run verify:services` | smoke-test Discord, database and APIs |
| `npm run sync:emojis` | upload app emojis and rewrite `src/emojis.json` |
| `npm run format` | prettier over `src/**/*.js` |
| `npm run migrate` | apply schema migrations |
| `npm run migrate:status` | show migration state |
| `npm run backup:db` | dump the database |
| `npm run restore:db` | restore a dump |
| `npm run backup:drill` | verify a backup actually restores |

---

## `// architecture`

```text
src/
├── client.js              entry — client, DB, loaders, health server
├── config.js              runtime configuration
├── emojis.json            application emoji mapping
├── commands/
│   ├── slash/             slash-only commands
│   └── prefix/            prefix-only commands
├── hybrid/                slash + prefix in one file
│   ├── ai/  antinuke/  automod/  autobump/  autopost/
│   ├── autoreact/  farewell/  giveaway/  j2c/  leaderboard/
│   ├── logging/  profile/  reactionroles/  remind/  ticket/
│   └── todo/  vanityroles/  voice/  welcome/
├── gateway/               event handlers
│   ├── antinuke/  automod/  logging/  interactions/
│   └── messageCreate.js  interactionCreate.js  voiceStateUpdate.js
├── data/
│   ├── models/            Sequelize models
│   └── *.js               per-feature persistence
├── lib/                   cards, pagination, helpers, timers
└── static/                fonts, badges, pfps
```

---

## `// notes`

- **Emoji sync is manual** so the health server is never interrupted mid-upload:
  `npm run sync:emojis`. It never deletes `tempassets/` and never restarts the bot.
- **Database schema** is created automatically on first boot; migrations are opt-in
  through `npm run migrate` when `USE_POSTGRES=true`.
- **Backups** are only real once restored — `npm run backup:drill` proves it.

---

## `// credits`

**Developer** — [Onyx-dev07](https://github.com/Onyx-dev07)
**Organisation** — [OnyxDevs](https://github.com/OnyxDevs)
**Support** — [discord.gg/QnWNz2dKCE](https://discord.gg/QnWNz2dKCE)

---

<div align="center">

<sub>© 2026 Ultron &middot; all rights reserved &middot; see <a href="./LICENSE">LICENSE</a> for usage terms</sub>

</div>
