const fs = require('fs');
const path = require('path');

const ekonomiYolu = path.join(__dirname, '..', 'ekonomi.json');
const ekonomiOku = () => JSON.parse(fs.readFileSync(ekonomiYolu, 'utf8'));
const ekonomiYaz = (ekonomi) => fs.writeFileSync(ekonomiYolu, JSON.stringify(ekonomi, null, 4), 'utf8');

module.exports = {
    data: {
        name: 'cuzdan',
        description: 'Cüzdanınızı gösterir.'
    },
    messageName: 'cuzdan',
    async execute(interaction) {
        await interaction.deferReply();
        const ekonomi = ekonomiOku();

        if (!ekonomi[interaction.user.id]) {
            ekonomi[interaction.user.id] = {
                para: 0,
                pray: 0
            };

            ekonomiYaz(ekonomi);
            await interaction.editReply(`**${interaction.user.displayName}**, **0** paran var.`);
        } else {
            await interaction.editReply(`**${interaction.user.displayName}**, **${ekonomi[interaction.user.id]?.para || 0}** paran var.`);
        }
    },
    async message(message) {
        const ekonomi = ekonomiOku();

        if (!ekonomi[message.author.id]) {
            ekonomi[message.author.id] = {
                para: 0,
                pray: 0
            };

            ekonomiYaz(ekonomi);
            message.reply(`**${message.author.displayName}**, **0** paran var.`);
        } else {
            message.reply(`**${message.author.displayName}**, **${ekonomi[message.author.id]?.para || 0}** paran var.`);
        }
    }
};
