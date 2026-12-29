const { joinVoiceChannel, createAudioPlayer, createAudioResource, NoSubscriberBehavior, AudioPlayerStatus, StreamType } = require('@discordjs/voice');
const youtubedl = require('youtube-dl-exec');

module.exports = {
    data: {
        name: 'play',
        description: 'Sesli kanalda müzik çalar.',
        options: [
            {
                name: 'sarki',
                description: 'Şarkı adı.',
                type: 3,
                required: true
            }
        ]
    },
    async execute(interaction) {
        const voiceChannel = interaction.member.voice.channel;

        if (!voiceChannel) {
            return interaction.reply({
                content: 'Önce bir ses kanalına girmelisin!',
                ephemeral: true,
            });
        }

        await interaction.deferReply();

        try {
            const sorgu = (interaction.options.getString('sarki') ?? interaction.options.getString('url') ?? '').trim();
            if (!sorgu) {
                await interaction.editReply('Lütfen bir şarkı adı girin.');
                return;
            }

            let videoUrl = sorgu;
            let baslik = sorgu;

            if (!/^https?:\/\//i.test(sorgu)) {
                const raw = await youtubedl(`ytsearch1:${sorgu}`, {
                    dumpSingleJson: true,
                    noPlaylist: true,
                    skipDownload: true,
                    socketTimeout: 15,
                    jsRuntimes: 'node',
                });

                const info = typeof raw === 'string' ? JSON.parse(raw) : raw;
                const video = info.entries?.[0] ?? info;

                if (!video?.id && !video?.webpage_url) {
                    await interaction.editReply(`**${sorgu}** için sonuç bulunamadı.`);
                    return;
                }

                videoUrl = video.webpage_url || `https://www.youtube.com/watch?v=${video.id}`;
                baslik = video.title || sorgu;
            }

            const connection = joinVoiceChannel({
                channelId: voiceChannel.id,
                guildId: interaction.guild.id,
                adapterCreator: interaction.guild.voiceAdapterCreator,
            });

            const player = createAudioPlayer({
                behaviors: {
                    noSubscriber: NoSubscriberBehavior.Pause,
                },
            });

            const subprocess = youtubedl.exec(
                videoUrl,
                {
                    output: '-',
                    format: '251/bestaudio[ext=webm]',
                    noPlaylist: true,
                    socketTimeout: 15,
                    jsRuntimes: 'node',
                },
                { stdio: ['ignore', 'pipe', 'pipe'] }
            );

            subprocess.stderr.on('data', data => {
                console.error(`yt-dlp hatası: ${data.toString()}`);
            });

            subprocess.catch(err => {
                console.error('İşlem durdu:', err.message);
            });

            const resource = createAudioResource(subprocess.stdout, {
                inputType: StreamType.WebmOpus,
            });

            player.play(resource);
            connection.subscribe(player);

            player.on('error', error => {
                console.error('AudioPlayer hatası:', error.message);
            });

            player.on(AudioPlayerStatus.Playing, () => {
                console.log('Ses çalmaya başladı!');
            });

            player.on(AudioPlayerStatus.Idle, () => {
                console.log('Oynatıcı durdu (Idle).');
            });

            await interaction.editReply(`:white_check_mark: Çalıyor: ${baslik}`);
        } catch (error) {
            console.error(error);
            await interaction.editReply('Şarkı başlatılırken bir hata oluştu.');
        }
    }
};
