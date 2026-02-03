const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    PermissionsBitField,
    AttachmentBuilder,
} = require('discord.js');


const logoFile = new AttachmentBuilder('./redline.jpg', { name: 'redline.jpg' });
const bannerFile = new AttachmentBuilder('./redline.jpg', { name: 'redline.jpg' });

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticket')
        .setDescription('Destek sistemi panelini gönderir.')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator),

    async execute(interaction) {
        try {
            // Embed mesajı
            const embed = new EmbedBuilder()
                .setAuthor({
                    name: 'Yakında Sizlerle #RedLine',
                    iconURL: 'attachment://redline.jpg',
                })
                .setTitle('Destek Sistemi')
                .setDescription(
                    '✨ **Destek Sistemi Hakkında:**\n' +
                        'Aşağıdaki seçeneklerden uygun olanı seçerek hemen bir ticket oluşturabilirsiniz.\n\n' +
                        ' <a:Emoji:1431691578660884692>  **Sunucu Bilgisi:**\n' +
                        'Sunucumuzun kurallarını okumayı unutmayın.'
                )
                .setColor('#d41f1f')
                .setImage('attachment://redline.jpg')
                .setFooter({ text: 'RedLine Ticket | Powered By Flexer' });

            // Menü seçenekleri
            const selectMenu = new StringSelectMenuBuilder()
                .setCustomId('ticket_category_select')
                .setPlaceholder('🎫 Ticket Açmak İçin Kategori Seçiniz')
                .addOptions([
                    {
                        label: 'Destek, Bug & Teknik Sorunlar',
                        description: 'Oyun dışı sorunlar için açınız.',
                        value: 'support_ticket',
                        emoji: { id: '1112151390308012133', animated: true, name: 'yardim' },
                    },
                    {
                        label: 'Oyun İçi Sorunlar & Rol Hataları',
                        description: 'Oyun içi sorunlar için açınız.',
                        value: 'game_ticket',
                        emoji: { id: '1431685047630565407', animated: true, name: 'yardim' },
                    },
                    {
                        label: 'Anticheat',
                        description: 'Anticheat ile alakalı konular için açınız.',
                        value: 'anticheat_ticket',
                        emoji: { id: '1431685523851837621', animated: true, name: 'yardim' },
                    },
                    {
                        label: 'Diğer Kategoriler',
                        description: 'Eğer sorununuz yukarıda yoksa açınız.',
                        value: 'other_ticket',
                        emoji: { id: '1431684997420417044', animated: true, name: 'yardim' },
                    },
                    {
                        label: 'Donate ile İlgili Konular',
                        description: 'Donate ile ilgili konular için açınız.',
                        value: 'donate_ticket',
                        emoji: { id: '1431685033927901225', animated: true, name: 'yardim' },
                    },
                    {
                        label: 'Seçimi Sıfırla',
                        description: 'Yapılan seçimi iptal eder.',
                        value: 'reset_selection',
                        emoji: '🔄',
                    },
                ]);

            const row = new ActionRowBuilder().addComponents(selectMenu);

            await interaction.reply({
                embeds: [embed],
                components: [row],
                files: [logoFile, bannerFile],
                ephemeral: false,
            });
        } catch (error) {
            console.error('Ticket paneli gönderilirken hata:', error);

            if (interaction.replied || interaction.deferred) {
                await interaction.followUp({
                    content: '❌ Ticket paneli gönderilirken bir hata oluştu.',
                    ephemeral: true,
                }).catch(() => {});
            } else {
                await interaction.reply({
                    content: '❌ Ticket paneli gönderilirken bir hata oluştu.',
                    ephemeral: true,
                }).catch(() => {});
            }
        }
    },
};
