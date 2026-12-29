const { joinVoiceChannel, createAudioPlayer, NoSubscriberBehavior } = require('@discordjs/voice');

module.exports = {
    data: {
        name: 'stop',
        description: 'Müziği durdurur.'
    },
    async execute(interaction) {
        await interaction.deferReply();

        const connection = joinVoiceChannel({
            channelId: interaction.member.voice.channel.id,
            guildId: interaction.guild.id,
            adapterCreator: interaction.guild.voiceAdapterCreator,
        });

        const player = createAudioPlayer({
            behaviors: {
                noSubscriber: NoSubscriberBehavior.Pause,
            },
        });

        player.stop();
        connection.destroy();

        await interaction.editReply(`:white_check_mark: cıktım`);
    }
};
