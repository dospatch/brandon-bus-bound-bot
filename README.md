# Brandon's Bus Bound Community Bot 🚌

A Discord.js bot for Brandon's Bus Bound community. It provides community information, route/map discussions, server stats, announcements, updates, and support guidance.

## Commands
- `/bus-setup` — create recommended Discord categories/channels (Administrator; creates missing only)
- `/bus-audit` — audit expected categories/channels (Administrator)
- `/busbound` — community welcome panel
- `/bus-help` — command guide
- `/bus-info` — Bus Bound game overview
- `/bus-routes` — route and gameplay discussion guidance
- `/bus-about` — about the community
- `/bus-stats` — live Discord server stats
- `/bus-support` — support guidance
- `/bus-announce` — staff announcement
- `/bus-update` — staff community update
- `/bus-welcome` — staff welcome message

## Deploy to Render
1. Create a **Web Service** from this repository.
2. Runtime: Node. Build command: `npm install`. Start command: `npm start`.
3. Add environment variables:
   - `BOT_TOKEN` — bot token from Discord Developer Portal (keep private)
   - `CLIENT_ID` — Discord application ID: `1581733041682915358`
   - `GUILD_ID` — optional; set to your server ID for instant guild command registration. Omit for global registration (may take time to appear).
   - `STAFF_ROLE_ID` — optional staff role ID to authorize announcement/update/welcome commands. If omitted, commands require Discord Administrator permission.
4. Invite the bot with scopes `bot` and `applications.commands`; give it View Channels, Send Messages, Embed Links.

Render auto-deploys when commits reach the connected branch.

## Safety
Never commit your bot token or put it in chat. Store it only in Render environment variables.


## Website (Vercel)
The static community website lives in `website/`.
1. Import this GitHub repository into Vercel.
2. Set **Root Directory** to `website`.
3. Framework preset: **Other**; build command: leave blank; output directory: `.`.
4. Deploy. Vercel Git integration can auto-deploy on commits.
5. Public website: https://bus-bound-community-website.vercel.app
6. Discord invite: https://discord.gg/BdTPDuaVv2
7. Vercel is connected to GitHub and automatically deploys commits to `main` from the `website/` directory.
