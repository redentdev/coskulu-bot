module.exports = {
    data: {
        name: 'pray',
        description: "Allah'a dua edersin."
    },
    async execute(interaction) {
        await interaction.deferReply();
        await interaction.editReply(':white_check_mark:');
    }
};
