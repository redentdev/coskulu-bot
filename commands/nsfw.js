const { MessageFlags } = require('discord.js');
const axios = require('axios');

module.exports = {
    data: {
        name: 'nsfw',
        description: 'NSFW komutları.',
        options: [
            {
                name: 'type',
                description: 'Seçenek',
                type: 3,
                required: true,
                choices: [
                    { name: 'hass', value: 'hass' },
                    { name: 'hmidriff', value: 'hmidriff' },
                    { name: 'pgif', value: 'pgif' },
                    { name: '4k', value: '4k' },
                    { name: 'hentai', value: 'hentai' },
                    { name: 'holo', value: 'holo' },
                    { name: 'hneko', value: 'hneko' },
                    { name: 'neko', value: 'neko' },
                    { name: 'hkitsune', value: 'hkitsune' },
                    { name: 'kemonomimi', value: 'kemonomimi' },
                    { name: 'anal', value: 'anal' },
                    { name: 'hanal', value: 'hanal' },
                    { name: 'gonewild', value: 'gonewild' },
                    { name: 'kanna', value: 'kanna' },
                    { name: 'ass', value: 'ass' },
                    { name: 'pussy', value: 'pussy' },
                    { name: 'thigh', value: 'thigh' },
                    { name: 'hthigh', value: 'hthigh' },
                    { name: 'gah', value: 'gah' },
                    { name: 'coffee', value: 'coffee' },
                    { name: 'food', value: 'food' },
                    { name: 'paizuri', value: 'paizuri' },
                    { name: 'tentacle', value: 'tentacle' },
                    { name: 'boobs', value: 'boobs' },
                    { name: 'hboobs', value: 'hboobs' }
                ]
            }
        ]
    },
    async execute(interaction) {
        if (!interaction.channel?.nsfw) {
            return interaction.reply({
                content: 'Bu komutu kullanmak için NSFW kanalında olmalısınız.',
                flags: MessageFlags.Ephemeral
            });
        }

        const type = interaction.options.getString('type');
        await interaction.deferReply();

        try {
            const res = await axios.get(
                `https://nekobot.xyz/api/image?type=${encodeURIComponent(type)}`
            );

            await interaction.editReply({
                embeds: [{
                    image: {
                        url: res.data.message
                    },
                    color: 0xff0000
                }]
            });
        } catch (error) {
            console.error(error);

            await interaction.editReply({
                content: 'Görsel alınırken bir hata oluştu.',
                flags: MessageFlags.Ephemeral
            });
        }
    }
};
