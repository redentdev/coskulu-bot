const { joinVoiceChannel } = require('@discordjs/voice');

module.exports = {
    data: {
        name: 'join',
        description: 'sese.'
    },
    async execute(interaction) {
        await interaction.deferReply();

        joinVoiceChannel({
            channelId: interaction.member.voice.channel.id,
            guildId: interaction.guild.id,
            adapterCreator: interaction.guild.voiceAdapterCreator,
        });

        await interaction.editReply(`:white_check_mark:`);
    }
};
