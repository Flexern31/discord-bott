const { EmbedBuilder, AuditLogEvent } = require('discord.js');

module.exports = {
    name: 'channelCreate',
    once: false,
    async execute(channel) {
        if (!channel.guild) return;

        const logChannelId = '1405257927216070768'; // Bu kısmı kendi log kanalınızın ID'si ile değiştirin
        const logChannel = channel.guild.channels.cache.get(logChannelId);
        if (!logChannel) return;
        
        const fetchedLogs = await channel.guild.fetchAuditLogs({
            limit: 1,
            type: AuditLogEvent.ChannelCreate,
        });

        const creationLog = fetchedLogs.entries.first();
        const executor = creationLog ? creationLog.executor : null;
        
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('✅ Kanal Oluşturuldu')
            .setDescription(`
            **Kanal Adı:** \`${channel.name}\`
            **Kanal ID:** \`${channel.id}\`
            **Kanal Türü:** \`${channel.type}\`
            **Oluşturan:** ${executor ? `<@${executor.id}>` : 'Bilinmiyor'}
            `)
            .setTimestamp();

        logChannel.send({ embeds: [embed] });
    },
};