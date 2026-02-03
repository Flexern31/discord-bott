const { EmbedBuilder, AuditLogEvent } = require('discord.js');

module.exports = {
    name: 'guildMemberUpdate',
    once: false,
    async execute(oldMember, newMember) {
        const logChannelId = '1414665177869320212'; // Bu kısmı kendi log kanalınızın ID'si ile değiştirin
        const logChannel = newMember.guild.channels.cache.get(logChannelId);
        if (!logChannel) return;

        const oldRoles = oldMember.roles.cache;
        const newRoles = newMember.roles.cache;

        // Rollerin eklenip eklenmediğini kontrol et
        const addedRoles = newRoles.filter(role => !oldRoles.has(role.id));
        // Rollerin kaldırılıp kaldırılmadığını kontrol et
        const removedRoles = oldRoles.filter(role => !newRoles.has(role.id));
        
        // Rol değişikliği yoksa durdur
        if (addedRoles.size === 0 && removedRoles.size === 0) return;

        // Denetim kayıtlarından işlemi yapan yetkiliyi bul
        const fetchedLogs = await newMember.guild.fetchAuditLogs({
            limit: 1,
            type: AuditLogEvent.MemberRoleUpdate,
        }).catch(() => null);

        const roleUpdateLog = fetchedLogs?.entries.first();
        const executor = roleUpdateLog ? roleUpdateLog.executor : null;
        
        const embed = new EmbedBuilder()
            .setAuthor({ name: newMember.user.tag, iconURL: newMember.user.displayAvatarURL() })
            .setTimestamp();
            
        if (addedRoles.size > 0) {
            embed.setColor('#00ff00')
                .setTitle('✅ Rol Verildi')
                .setDescription(`**Yetkili:** ${executor ? `<@${executor.id}>` : 'Bilinmiyor'}\n**Kullanıcı:** <@${newMember.id}>\n**Verilen Rol:** ${addedRoles.map(role => `<@&${role.id}>`).join(', ')}`);
        } else if (removedRoles.size > 0) {
            embed.setColor('#ff0000')
                .setTitle('❌ Rol Alındı')
                .setDescription(`**Yetkili:** ${executor ? `<@${executor.id}>` : 'Bilinmiyor'}\n**Kullanıcı:** <@${newMember.id}>\n**Alınan Rol:** ${removedRoles.map(role => `<@&${role.id}>`).join(', ')}`);
        } else {
            return;
        }

        logChannel.send({ embeds: [embed] }).catch(err => {
            console.error('Log kanalı mesajı gönderilemedi:', err);
        });
    },
};