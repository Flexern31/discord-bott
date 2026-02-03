const { EmbedBuilder, AuditLogEvent } = require('discord.js');

module.exports = {
    name: 'channelUpdate',
    once: false,
    async execute(oldChannel, newChannel) {
        // Eğer kanal bir sunucuda değilse veya aynı kanalsa durdur.
        if (!newChannel.guild || oldChannel.id !== newChannel.id) return;

        // Log kanalınızın ID'sini buraya yazın
        const logChannelId = '1415063280103325756'; 
        const logChannel = newChannel.guild.channels.cache.get(logChannelId);
        if (!logChannel) return;

        // Değişiklikleri bulmak için Denetim Kayıtlarını kontrol et.
        const fetchedLogs = await newChannel.guild.fetchAuditLogs({
            limit: 1,
            type: AuditLogEvent.ChannelUpdate,
        }).catch(() => null);

        // Denetim kaydı bulunamazsa veya ilgili değilse durdur.
        const updateLog = fetchedLogs?.entries.first();
        if (!updateLog) return;
        
        // Hangi kullanıcının düzenleme yaptığını bul.
        const executor = updateLog.executor;

        // Eğer kanal ismi veya konusu değişmediyse loglama yapma.
        if (oldChannel.name === newChannel.name && oldChannel.topic === newChannel.topic) return;

        const embed = new EmbedBuilder()
            .setColor('#ffcc00')
            .setTitle('📝 Kanal Düzenlendi')
            .setDescription(`**Kanal:** <#${newChannel.id}>\n**Düzenleyen:** ${executor ? `<@${executor.id}>` : 'Bilinmiyor'}`)
            .setTimestamp();

        if (oldChannel.name !== newChannel.name) {
            embed.addFields(
                { name: 'Eski Ad', value: `\`\`\`${oldChannel.name}\`\`\``, inline: false },
                { name: 'Yeni Ad', value: `\`\`\`${newChannel.name}\`\`\``, inline: false }
            );
        }
        
        if (oldChannel.topic !== newChannel.topic) {
            embed.addFields(
                { name: 'Eski Konu', value: `\`\`\`${oldChannel.topic || 'Yok'}\`\`\``, inline: false },
                { name: 'Yeni Konu', value: `\`\`\`${newChannel.topic || 'Yok'}\`\`\``, inline: false }
            );
        }

        logChannel.send({ embeds: [embed] }).catch(err => {
            console.error('Log kanalı mesajı gönderilemedi:', err);
        });
    },
};