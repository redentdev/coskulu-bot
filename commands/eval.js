module.exports = {
    data: {
        name: 'eval',
        description: 'eval command',
        options: [
            {
                name: 'code',
                type: 3,
                description: 'kod',
            }
        ]
    },
    async execute(interaction) {
        await interaction.deferReply();

        const kod = interaction.options.getString('code');

        if (interaction.user.id !== '849405014682370058') {
            return interaction.editReply('sg');
        }

        try {
            const evaled = await eval(`(async () => { return ${kod} })()`);
            await interaction.editReply(`${evaled}`);
        } catch (err) {
            await interaction.editReply(`${err}`);
        }
    }
};
