// ticket_full_fixed.js
const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionsBitField,
  ChannelType,
} = require("discord.js");
require("./keepAlive");
const fs = require("fs");
const path = require("path");

const ticketCounterPath = path.join(__dirname, "ticketCounter.json");

function getNextTicketNumber() {
  let data = { last: 0 };

  if (fs.existsSync(ticketCounterPath)) {
    data = JSON.parse(fs.readFileSync(ticketCounterPath, "utf8"));
  }

  data.last += 1;
  fs.writeFileSync(ticketCounterPath, JSON.stringify(data, null, 2));

  return data.last;
}


// ---- CONFIG ----
const token = process.env.TOKEN;
const adminRoleId = "1467897124539858984";
const logChannelId = "1467916022219673716";

// ---- KATEGORİ ID'LERİ ----
const CATEGORY_SUPPORT = "1467897559224946759";
const CATEGORY_GAME = "1467897563469316218";
const CATEGORY_ANTICHEAT = "1467897587842678937";
const CATEGORY_OTHER = "1466457886187327529";
const CATEGORY_DONATE = "1466457886187327529";
// ---- KATEGORİLER (emoji + label) ----
const names = {
  support_ticket: {
    emoji: "<a:bui:1322512236148949013>",
    label: "Destek, Bug & Teknik Sorunlar",
  },
  game_ticket: {
    emoji: "<a:Controller:1431685047630565407>",
    label: "Oyun İçi Sorunlar & Rol Hataları",
  },
  anticheat_ticket: {
    emoji: "<a:IUrp:1434925548278124726>",
    label: "Anticheat",
  },
  donate_ticket: {
    emoji: "<a:Cash:1431685033927901225>",
    label: "Donate",
  },
  other_ticket: {
    emoji: "<a:00i_Hello:1434921679435333792>",
    label: "Diğer",
  },
};

// ---- SELECT MENU VALUE -> CATEGORY MAP ----
const map = {
  support_ticket: CATEGORY_SUPPORT,
  game_ticket: CATEGORY_GAME,
  anticheat_ticket: CATEGORY_ANTICHEAT,
  other_ticket: CATEGORY_OTHER,
  donate_ticket: CATEGORY_DONATE,
};

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember],
});

// === HELPERS ===
function buildTicketEmbed(
  user,
  categoryKey,
  createdAtUnix = Math.floor(Date.now() / 1000),
  status = "<a:loading_please_wait:1434925320477081752>  Yetkili Bekliyor"
) {
  const embed = new EmbedBuilder()
    .setColor("#d41f1f")
    .setTitle(`${names[categoryKey]?.label || "Diğer"} Kategorili Destek!`)
    .setDescription(
      `**<@${user.id}>** kullanıcısı <t:${createdAtUnix}:R> tarihinde destek talebi oluşturdu.`
    )
    .addFields(
      { name: "Oluşturan Kullanıcı:", value: `${user.tag}` },
      { name: "Kategori:", value: `${names[categoryKey]?.label || "Diğer"}` },
      { name: "Durum:", value: status }
    )
    .setThumbnail(user.displayAvatarURL({ dynamic: true }))
    .setFooter({ text: "RedLine Ticket | Powered By Flexer" })
    .setTimestamp();

  return embed;
}

function buildTicketButtons(disabledClaim = false) {
  const claim = new ButtonBuilder()
    .setCustomId("claim_ticket")
    .setLabel("Yetkili - Sahiplen")
    .setStyle(ButtonStyle.Primary)
    .setEmoji("<a:thekings:1434925556612333568>")
    .setDisabled(disabledClaim);

  const adminClose = new ButtonBuilder()
    .setCustomId("admin_close_ticket")
    .setLabel("Yetkili - Kapat")
    .setStyle(ButtonStyle.Secondary)
    .setEmoji("<a:asa:1434927407516745921>");

  const userClose = new ButtonBuilder()
    .setCustomId("user_close_ticket")
    .setLabel("Oyuncu - Kapat")
    .setStyle(ButtonStyle.Danger)
    .setEmoji("<a:staticheartred:1434925554464981083>");

  return new ActionRowBuilder().addComponents(claim, adminClose, userClose);
}

// === READY ===
client.once("ready", () => {
  console.log(`✅ ${client.user.tag} olarak giriş yapıldı!`);
  client.user.setActivity("REDLİNE #SIFIRDAN", { type: 0 });
});

// === PANEL KOMUTU ===
client.on("messageCreate", async (msg) => {
  if (msg.author.bot) return;
  if (msg.content === "!sendticketpanel") {
    if (
      !msg.member.roles.cache.has(adminRoleId) &&
      !msg.member.permissions.has(PermissionsBitField.Flags.Administrator)
    )
      return msg.reply("❌ Yetkin yok.");

    const embed = new EmbedBuilder()
      .setTitle("Destek Sistemi")
      .setDescription("🎫 Aşağıdan kategori seçerek ticket oluşturabilirsiniz.")
      .setColor("#d41f1f");

    const menu = new StringSelectMenuBuilder()
      .setCustomId("ticket_category_select")
      .setPlaceholder("🎫 Ticket Açmak İçin Kategori Seçiniz")
      .addOptions([
        {
          label: "Destek, Bug & Teknik Sorunlar",
          value: "support_ticket",
          emoji: { id: "1434925550497169541", animated: true, name: "Levs" },
        },
        {
          label: "Oyun İçi Sorunlar & Rol Hataları",
          value: "game_ticket",
          emoji: { id: "1431685047630565407", animated: true, name: "Controller" },
        },
        {
          label: "Anticheat",
          value: "anticheat_ticket",
          emoji: { id: "1434925548278124726", animated: true, name: "IUrp" },
        },
        {
          label: "Diğer Kategoriler",
          value: "other_ticket",
          emoji: { id: "1434921679435333792", animated: true, name: "00i_Hello" },
        },
        {
          label: "Donate",
          value: "donate_ticket",
          emoji: { id: "1431685033927901225", animated: true, name: "Cash" },
        },
        {
          label: "Seçimi Sıfırla",
          value: "reset_selection",
          emoji: "🔄",
        },
      ]);

    const row = new ActionRowBuilder().addComponents(menu);
    await msg.channel.send({ embeds: [embed], components: [row] });
  }
});
// === TICKET COOLDOWN ===
const ticketCooldown = new Map();
const TICKET_COOLDOWN_MS = 3 * 60 * 1000; // 3 dakika

// === INTERACTIONS ===
client.on("interactionCreate", async (interaction) => {
  try {
    // === MENU SEÇİMİ ===
    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === "ticket_category_select"
    ) {
      await interaction.deferReply({ ephemeral: true }).catch(() => {});
      const choice = interaction.values[0];
      const userId = interaction.user.id;
const now = Date.now();

if (ticketCooldown.has(userId)) {
  const lastTime = ticketCooldown.get(userId);
  const remaining = TICKET_COOLDOWN_MS - (now - lastTime);

  if (remaining > 0) {
    const seconds = Math.ceil(remaining / 1000);
    return interaction.editReply({
      content: `⏳ Ticket açmadan önce **${seconds} saniye** beklemelisin.`,
      ephemeral: true,
    });
  }
}

if (choice === "reset_selection") {
  await interaction.editReply({
    content: "🔄 Seçiminiz sıfırlandı, yeni kategori seçebilirsiniz.",
    ephemeral: true,
  });
  return;
}

const parentId = map[choice]; // ✅ HATA BURADAYDI

const member = interaction.member;
const displayName = member.nickname || interaction.user.username;

const ticketNumber = getNextTicketNumber();


const safeName = `${displayName} - ${ticketNumber}`
  .toLowerCase()
  .replace(/[^a-z0-9 -]/g, "")
  .replace(/\s+/g, " ")
  .trim()
  .slice(0, 90);

const channel = await interaction.guild.channels.create({
  name: safeName,
  type: ChannelType.GuildText,
  parent: parentId || null,
  topic: interaction.user.id,
  permissionOverwrites: [
    {
      id: interaction.guild.roles.everyone,
      deny: [PermissionsBitField.Flags.ViewChannel],
    },
    {
      id: interaction.user.id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
      ],
    },
    {
      id: adminRoleId,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
      ],
    },
  ],
});


      const createdAtUnix = Math.floor(Date.now() / 1000);
      const embed = buildTicketEmbed(interaction.user, choice, createdAtUnix);
      const buttons = buildTicketButtons(false);

      await channel.send({
        content: `${names[choice]?.emoji || "<a:craft_fragment_rainbow32:1434935911954645144>"}  **<@${interaction.user.id}>**`,
        embeds: [embed],
        components: [buttons],
      });

      await interaction.editReply({
        content: `<a:craft_fragment_rainbow32:1434935911954645144> Ticket oluşturuldu: <#${channel.id}>`,
      });
      return;
    }
    client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "ticket") return;

  if (
    !interaction.member.roles.cache.has(adminRoleId) &&
    !interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)
  ) {
    return interaction.reply({
      content: "❌ Yetkin yok.",
      ephemeral: true,
    });
  }

  // 👇 BURADA AYNEN message command'daki kodu KULLANIYORUZ
  const embed = new EmbedBuilder()
    .setTitle("Destek Sistemi")
    .setDescription("🎫 Aşağıdan kategori seçerek ticket oluşturabilirsiniz.")
    .setColor("#d41f1f");

  const menu = new StringSelectMenuBuilder()
    .setCustomId("ticket_category_select")
    .setPlaceholder("🎫 Ticket Açmak İçin Kategori Seçiniz")
    .addOptions([
      {
        label: "Destek, Bug & Teknik Sorunlar",
        value: "support_ticket",
        emoji: { id: "1434925550497169541", animated: true, name: "Levs" },
      },
      {
        label: "Oyun İçi Sorunlar & Rol Hataları",
        value: "game_ticket",
        emoji: { id: "1431685047630565407", animated: true, name: "Controller" },
      },
      {
        label: "Anticheat",
        value: "anticheat_ticket",
        emoji: { id: "1434925548278124726", animated: true, name: "IUrp" },
      },
      {
        label: "Diğer Kategoriler",
        value: "other_ticket",
        emoji: { id: "1434921679435333792", animated: true, name: "00i_Hello" },
      },
      {
        label: "Donate",
        value: "donate_ticket",
        emoji: { id: "1431685033927901225", animated: true, name: "Cash" },
      },
      {
        label: "Seçimi Sıfırla",
        value: "reset_selection",
        emoji: "🔄",
      },
    ]);

  await interaction.channel.send({
    embeds: [embed],
    components: [new ActionRowBuilder().addComponents(menu)],
  });

  await interaction.reply({
    content: "✅ Ticket paneli gönderildi.",
    ephemeral: true,
  });
});


    // === BUTTONLAR ===
    if (interaction.isButton()) {
      const { customId, channel, member } = interaction;
      const isAdmin =
        member.roles.cache.has(adminRoleId) ||
        member.permissions.has(PermissionsBitField.Flags.Administrator);

      // ✅ SAHİPLEN
      if (customId === "claim_ticket") {
        if (!isAdmin)
          return interaction.reply({
            content: "❌ Bu butona sadece yetkililer tıklayabilir.",
            ephemeral: true,
          });
        await interaction.deferReply({ ephemeral: true }).catch(() => {});

        const fetched = await channel.messages.fetch({ limit: 50 });
        const ticketMsg =
          fetched.find((m) => m.pinned && m.embeds.length) ||
          fetched.find((m) => m.embeds.length);
        if (ticketMsg && ticketMsg.embeds.length) {
          const oldEmbed = EmbedBuilder.from(ticketMsg.embeds[0]);
          const fields = oldEmbed.data.fields || [];
          const createdAtUnix = Math.floor(
            new Date(oldEmbed.data.timestamp).getTime() / 1000
          );
          const elapsed = Math.floor(Date.now() / 1000) - createdAtUnix;
          const minutes = Math.floor(elapsed / 60);
          const seconds = elapsed % 60;

          const newFields = fields.map((f) => {
            if (f.name === "Durum:" || f.name === "Durum") {
              return {
                name: "Durum",
                value: `<a:yes:1434925506087882984> Yetkili Sahiplendi — <@${member.id}>\n⏱<a:P_clock68:1434934795766333470> ${minutes} dakika ${seconds} saniyede sahiplendi.`,
              };
            }
            return f;
          });

          const updatedEmbed = new EmbedBuilder()
            .setColor("#00ff88")
            .setTitle(oldEmbed.data.title)
            .setDescription(oldEmbed.data.description)
            .addFields(newFields)
            .setThumbnail(
              member.user.displayAvatarURL({ dynamic: true }) ||
                oldEmbed.data.thumbnail?.url
            )
            .setFooter({
              text: "RedLine Ticket | Powered By Flexer",
            })
            .setTimestamp();

          await ticketMsg.edit({ embeds: [updatedEmbed] });
        }

        const webhook = await channel.createWebhook({
          name: "REDLİNE SYSTEM'S",
          avatar: member.user.displayAvatarURL({ extension: "png", size: 1024 }),
        });
        await webhook.send({
          content: ` <a:00i_Hello:1434921679435333792> Merhaba, ben <@${interaction.user.id}>. Size nasıl yardımcı olabilirim?`,
        });

        await interaction.editReply({
          content: "✅ Ticket başarıyla sahiplendi.",
        });
        return;
      }

 // 🔒 ADMIN CLOSE
if (customId === "admin_close_ticket") {

  if (!isAdmin)
    return interaction.reply({
      content: "❌ Bu işlemi sadece yetkililer yapabilir.",
      ephemeral: true,
    });

  const logChannel = interaction.guild.channels.cache.get(logChannelId);
  if (logChannel) {
    await sendReadableTranscript(channel, logChannel);
  }

  await interaction.reply({
    content: "🔒 Ticket 5 saniye içinde kapatılıyor...",
    ephemeral: true,
  });

  setTimeout(() => channel.delete().catch(() => {}), 5000);
  return;
}
// 🔒 USER CLOSE
if (customId === "user_close_ticket") {

  const ownerId = channel.topic;
  if (interaction.user.id !== ownerId && !isAdmin)
    return interaction.reply({
      content: "❌ Bu ticketı kapatmaya yetkiniz yok.",
      ephemeral: true,
    });

  const logChannel = interaction.guild.channels.cache.get(logChannelId);
  if (logChannel) {
    await sendReadableTranscript(channel, logChannel);
  }

  await interaction.reply({
    content: "🔒 Ticket 5 saniye içinde kapatılıyor...",
    ephemeral: true,
  });

  setTimeout(() => channel.delete().catch(() => {}), 5000);
  return;
}

    }
  } catch (err) {
    console.error("Interaction error:", err);
  }
});


const { Collection } = require("discord.js");

client.commands = new Collection();

// komutlar klasörünü oku
const commandsPath = path.join(__dirname, "komutlar");
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith(".js"));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  client.commands.set(command.data.name, command);
}

// slash command handler
client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(err);
    if (!interaction.replied) {
      await interaction.reply({ content: "Hata oluştu.", ephemeral: true });
    }
  }
});

// ===== OKUNABİLİR + GÜVENLİ TRANSCRIPT =====
async function sendReadableTranscript(channel, logChannel) {
  const messages = await channel.messages.fetch({ limit: 100 });
  const sorted = messages.sort((a, b) => a.createdTimestamp - b.createdTimestamp);

  let logText = "";

  for (const m of sorted.values()) {
    const time = new Date(m.createdTimestamp).toLocaleString("tr-TR");
    const authorTag = m.author.tag;
    const authorId = m.author.id;
    const content = m.content || "[Embed / Dosya]";

    logText += `[${time}] ${authorTag} (ID: ${authorId}): ${content}\n`;
  }

  const chunks = logText.match(/[\s\S]{1,1900}/g) || [];

  for (const chunk of chunks) {
    await logChannel.send({
      content: "```" + chunk + "```",
    });
  }
}



client.login(process.env.TOKEN);

