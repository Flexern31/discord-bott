const { EmbedBuilder, AuditLogEvent } = require('discord.js');

module.exports = {
    name: 'channelDelete',
    once: false,
    async execute(channel) {
        if (!channel.guild) return;

        const logChannelId = '1405257934786662572'; // Bu kısmı kendi log kanalınızın ID'si ile değiştirin
        const logChannel = channel.guild.channels.cache.get(logChannelId);
        if (!logChannel) return;
        
        const fetchedLogs = await channel.guild.fetchAuditLogs({
            limit: 1,
            type: AuditLogEvent.ChannelDelete,
        });

        const deletionLog = fetchedLogs.entries.first();
        const executor = deletionLog ? deletionLog.executor : null;

        const embed = new EmbedBuilder()
            .setColor('#ff0000')
            .setTitle('❌ Kanal Silindi')
            .setDescription(`
            **Kanal Adı:** \`${channel.name}\`
            **Kanal ID:** \`${channel.id}\`
            **Kanal Türü:** \`${channel.type}\`
            **Silen:** ${executor ? `<@${executor.id}>` : 'Bilinmiyor'}
            `)
            .setTimestamp();

        logChannel.send({ embeds: [embed] });
    },
};