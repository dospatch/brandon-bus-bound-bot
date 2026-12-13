require("dotenv").config();
const http = require("node:http");
const {
  Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder,
  EmbedBuilder, PermissionFlagsBits
} = require("discord.js");

const { BOT_TOKEN, CLIENT_ID, GUILD_ID, STAFF_ROLE_ID } = process.env;
if (!BOT_TOKEN || !CLIENT_ID) {
  console.error("Missing BOT_TOKEN or CLIENT_ID environment variable.");
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
// Lightweight HTTP health endpoint for Render Web Service hosting.
const port = Number(process.env.PORT || 10000);
http.createServer((req, res) => {
  if (req.url === "/health" || req.url === "/") {
    res.writeHead(200, { "content-type": "text/plain" });
    res.end("Brandon Bus Bound bot is running.");
  } else {
    res.writeHead(404);
    res.end("Not found");
  }
}).listen(port, "0.0.0.0", () => console.log(`Health server listening on ${port}`));
const BRAND = "Brandon's Bus Bound Community";
const COLOR = 0x2E8B57;

const commands = [
  new SlashCommandBuilder().setName("bus-setup").setDescription("Create the recommended Bus Bound community layout (admin only)").setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  new SlashCommandBuilder().setName("bus-audit").setDescription("Check the recommended community categories and channels (admin only)").setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  new SlashCommandBuilder().setName("busbound").setDescription("Welcome to Brandon's Bus Bound Community"),
  new SlashCommandBuilder().setName("bus-help").setDescription("Show the Bus Bound bot command guide"),
  new SlashCommandBuilder().setName("bus-info").setDescription("Learn about Bus Bound"),
  new SlashCommandBuilder().setName("bus-routes").setDescription("Get guidance for sharing routes and gameplay"),
  new SlashCommandBuilder().setName("bus-about").setDescription("About Brandon's Bus Bound Community"),
  new SlashCommandBuilder().setName("bus-stats").setDescription("Show live Discord community stats"),
  new SlashCommandBuilder().setName("bus-support").setDescription("Get community support guidance"),
  new SlashCommandBuilder().setName("bus-announce").setDescription("Post a staff announcement")
    .addStringOption(o => o.setName("message").setDescription("Announcement text").setRequired(true).setMaxLength(1800)),
  new SlashCommandBuilder().setName("bus-update").setDescription("Post a staff community update")
    .addStringOption(o => o.setName("title").setDescription("Update title").setRequired(true).setMaxLength(100))
    .addStringOption(o => o.setName("details").setDescription("Update details").setRequired(true).setMaxLength(1800)),
  new SlashCommandBuilder().setName("bus-welcome").setDescription("Post a welcome message for new community members")
    .addUserOption(o => o.setName("member").setDescription("Member to welcome").setRequired(true))
].map(c => c.toJSON());

async function registerCommands() {
  const rest = new REST({ version: "10" }).setToken(BOT_TOKEN);
  const route = GUILD_ID
    ? Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID)
    : Routes.applicationCommands(CLIENT_ID);
  await rest.put(route, { body: commands });
  console.log(`Registered ${commands.length} slash commands (${GUILD_ID ? "guild" : "global"} scope).`);
}

function panel(title, description) {
  return new EmbedBuilder().setColor(COLOR).setTitle(title).setDescription(description)
    .setFooter({ text: BRAND }).setTimestamp();
}

function isStaff(interaction) {
  if (interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) return true;
  if (STAFF_ROLE_ID && interaction.member?.roles?.cache?.has(STAFF_ROLE_ID)) return true;
  return false;
}

client.once("ready", () => console.log(`🚌 Online as ${client.user.tag}`));

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  const name = interaction.commandName;
  try {
    if (["bus-announce", "bus-update", "bus-welcome"].includes(name) && !isStaff(interaction)) {
      return interaction.reply({ content: "🔒 This command is for community staff only.", ephemeral: true });
    }

    switch (name) {

      case "bus-setup": {
        const guild = interaction.guild;
        if (!guild) return interaction.reply({ content: "Run this inside your Discord server.", ephemeral: true });
        await interaction.deferReply({ ephemeral: true });
        const botMember = guild.members.me ?? await guild.members.fetch(client.user.id).catch(() => null);
        if (!botMember || !botMember.permissions.has(PermissionFlagsBits.ManageChannels) || !botMember.permissions.has(PermissionFlagsBits.ViewChannels)) {
          return interaction.editReply({ content: "⛔ I need **Manage Channels** and **View Channels** server permissions before I can build the layout. In Server Settings → Roles, enable these permissions for my bot role, then run `/bus-setup` again." });
        }
        const layout = [
          { category: "📌・COMMUNITY INFO", channels: ["👋・welcome", "📜・rules", "📢・announcements", "📰・community-updates", "ℹ️・about-server"] },
          { category: "🚌・BUS BOUND", channels: ["💬・bus-bound-chat", "🗺️・routes-and-maps", "🚌・buses-and-builds", "🎮・gameplay", "📸・screenshots-and-clips"] },
          { category: "🌎・COMMUNITY", channels: ["💭・general-chat", "🤝・introductions", "🎉・community-events"] },
          { category: "🛟・HELP & SUPPORT", channels: ["❓・questions", "🆘・support"] }
        ];
        const created = { categories: 0, channels: 0, existing: 0 };
        for (const section of layout) {
          let category = guild.channels.cache.find(ch => ch.type === 4 && ch.name === section.category);
          if (!category) {
            category = await guild.channels.create({ name: section.category, type: 4, reason: "Bus Bound community setup command" });
            created.categories++;
          }
          for (const channelName of section.channels) {
            const existing = guild.channels.cache.find(ch => ch.type === 0 && ch.name === channelName && ch.parentId === category.id);
            if (existing) { created.existing++; continue; }
            await guild.channels.create({ name: channelName, type: 0, parent: category.id, reason: "Bus Bound community setup command" });
            created.channels++;
          }
        }
        return interaction.editReply({ embeds: [panel("🛠️ Bus Bound Server Setup", "Setup finished without deleting or renaming existing channels.\n\n**Categories created:** " + created.categories + "\n**Channels created:** " + created.channels + "\n**Already present:** " + created.existing + "\n\nReview the new layout and adjust channel permissions as needed.")] });
      }


      case "bus-audit": {
        const guild = interaction.guild;
        if (!guild) return interaction.reply({ content: "Run this inside your Discord server.", ephemeral: true });
        await interaction.deferReply({ ephemeral: true });
        const layout = [
          { category: "📌・COMMUNITY INFO", channels: ["👋・welcome", "📜・rules", "📢・announcements", "📰・community-updates", "ℹ️・about-server"] },
          { category: "🚌・BUS BOUND", channels: ["💬・bus-bound-chat", "🗺️・routes-and-maps", "🚌・buses-and-builds", "🎮・gameplay", "📸・screenshots-and-clips"] },
          { category: "🌎・COMMUNITY", channels: ["💭・general-chat", "🤝・introductions", "🎉・community-events"] },
          { category: "🛟・HELP & SUPPORT", channels: ["❓・questions", "🆘・support"] }
        ];
        const missing = [];
        let categoryCount = 0, channelCount = 0;
        for (const section of layout) {
          const category = guild.channels.cache.find(ch => ch.type === 4 && ch.name === section.category);
          if (!category) {
            missing.push("Missing category: " + section.category);
            continue;
          }
          categoryCount++;
          for (const channelName of section.channels) {
            const channel = guild.channels.cache.find(ch => ch.type === 0 && ch.name === channelName && ch.parentId === category.id);
            if (!channel) missing.push("Missing channel: " + channelName + " (under " + section.category + ")");
            else channelCount++;
          }
        }
        const expectedCategories = layout.length;
        const expectedChannels = layout.reduce((sum, section) => sum + section.channels.length, 0);
        const summary = missing.length === 0
          ? "✅ **Audit passed — no missing layout items found.**"
          : "⚠️ **Audit found " + missing.length + " issue(s).**\n\n" + missing.map((item, i) => (i + 1) + ". " + item).join("\n");
        return interaction.editReply({ embeds: [panel("🔎 Bus Bound Community Audit", summary + "\n\n**Expected:** " + expectedCategories + " categories · " + expectedChannels + " channels\\n**Found:** " + categoryCount + " categories · " + channelCount + " channels\\n\\nUse `/bus-setup` to safely add missing layout items; it does not delete or rename existing channels.")] });
      }

      case "busbound":
        return interaction.reply({ embeds: [panel("🚌 Welcome aboard!", "Welcome to **Brandon's Bus Bound Community**!\n\n🚍 Talk Bus Bound gameplay, routes, buses, and driving experiences.\n🗺️ Share your favorite routes and discoveries.\n🤝 Be respectful and help fellow drivers.\n\n**Real routes. Great rides. One community.**")] });
      case "bus-help":
        return interaction.reply({ embeds: [panel("🛠️ Bus Bound Bot Commands", "**Community**\n/busbound — welcome panel\n/bus-audit — check server layout (admin only)\n/bus-info — game overview\n/bus-routes — route sharing tips\n/bus-about — community details\n/bus-stats — server stats\n/bus-support — support guidance\n\n**Staff**\n/bus-announce — announcement\n/bus-update — community update\n/bus-welcome — welcome a member")] });
      case "bus-info":
        return interaction.reply({ embeds: [panel("🚍 About Bus Bound", "Bus Bound is a bus-driving simulation experience. Use this community to chat about gameplay, buses, routes, tips, and your experiences. Share game details and media in the appropriate channels.")] });
      case "bus-routes":
        return interaction.reply({ embeds: [panel("🗺️ Routes & Gameplay", "Share the route or map you're driving, your bus, favorite stops, and any useful tips. Keep discussions friendly and tag screenshots or clips where your server allows them.")] });
      case "bus-about":
        return interaction.reply({ embeds: [panel("🌿 About Our Community", "Brandon's Bus Bound Community is a place for Bus Bound players to connect, share their rides, discuss routes, and enjoy the game together.\n\n**Be kind. Drive safe in-game. Have fun!**")] });
      case "bus-stats": {
        const guild = interaction.guild;
        if (!guild) return interaction.reply({ content: "Use this command inside the community server.", ephemeral: true });
        return interaction.reply({ embeds: [panel("📊 Community Stats", `**Server:** ${guild.name}\n**Members:** ${guild.memberCount ?? "Unavailable"}\n**Channels:** ${guild.channels.cache.size}\n**Roles:** ${guild.roles.cache.size}`)] });
      }
      case "bus-support":
        return interaction.reply({ embeds: [panel("🎫 Community Support", "Need help? Please describe your issue in the server's support/help channel and include relevant details. For account, game, or technical issues, avoid sharing passwords or private information.")] });
      case "bus-announce": {
        const message = interaction.options.getString("message", true);
        return interaction.reply({ embeds: [panel("📣 Community Announcement", message)], allowedMentions: { parse: [] } });
      }
      case "bus-update": {
        const title = interaction.options.getString("title", true);
        const details = interaction.options.getString("details", true);
        return interaction.reply({ embeds: [panel(`🧰 Community Update: ${title}`, details)], allowedMentions: { parse: [] } });
      }
      case "bus-welcome": {
        const member = interaction.options.getUser("member", true);
        return interaction.reply({ embeds: [panel("👋 Welcome Aboard!", `Welcome ${member} to **Brandon's Bus Bound Community**! We're glad you're here. Jump into the chats, share your Bus Bound adventures, and enjoy the ride!`)], allowedMentions: { users: [member.id] } });
      }
    }
  } catch (error) {
    console.error("Command error:", error);
    const missingPermissions = error?.code === 50013 || error?.rawError?.code === 50013;
    const response = {
      content: missingPermissions
        ? "⛔ Discord denied this action (**Missing Permissions**). Check my role has the required server/channel permissions and is positioned appropriately. For `/bus-setup`, I specifically need **Manage Channels** and **View Channels**."
        : "⚠️ Something went wrong while running that command. Please check the Render logs for the command error.",
      ephemeral: true
    };
    if (interaction.replied || interaction.deferred) await interaction.followUp(response).catch(() => {});
    else await interaction.reply(response).catch(() => {});
  }
});

(async () => {
  try {
    await registerCommands();
    await client.login(BOT_TOKEN);
  } catch (error) {
    console.error("Startup failed:", error);
    process.exit(1);
  }
})();
