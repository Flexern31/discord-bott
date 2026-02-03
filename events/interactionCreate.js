const ticket = require('../komutlar/ticket.js'); // ticket.js konumuna göre yolu doğru ayarla!

module.exports = {
    name: 'interactionCreate',

    async execute(interaction) {
        try {
            // 🎯 Ticket sistemi select menu ve button olaylarını yönetir
            if (interaction.isStringSelectMenu() || interaction.isButton()) {
                await ticket.handlers.handleSelect(interaction);
                await ticket.handlers.handleButtons(interaction);
            }
        } catch (err) {
            console.error('❌ interactionCreate eventinde hata:', err);
            if (!interaction.replied) {
                await interaction.reply({ content: 'Bir hata oluştu.', ephemeral: true }).catch(() => {});
            }
        }
    },
};
