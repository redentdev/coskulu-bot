const { AttachmentBuilder } = require('discord.js');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const path = require('path');

module.exports = {
    data: {
        name: 'ship',
        description: 'AŞKINI ÖLÇ!!',
        options: [
            {
                name: 'kisi',
                type: 6,
                description: 'Kişi Seçin',
                optional: true
            }
        ]
    },
    async execute(interaction) {
        await interaction.deferReply();

        const serveruye = await interaction.guild.members.cache.filter(m => !m.user.bot);
        const kisi = interaction.options.getUser('kisi') || serveruye.random().user;
        const yuzde = Math.floor(Math.random() * 100) + 1;

        const canvas = createCanvas(700, 250);
        const context = canvas.getContext('2d');

        const background = await loadImage(path.join(__dirname, '..', 'ship.png'));
        context.drawImage(background, 0, 0, canvas.width, canvas.height);

        const avatarURL = interaction.user.displayAvatarURL({ extension: 'png', size: 128 });
        const avatarURL2 = kisi.displayAvatarURL({ extension: 'png', size: 128 });
        const avatar = await loadImage(avatarURL);
        const avatar2 = await loadImage(avatarURL2);

        context.font = 'bold 30px sans-serif';
        context.fillStyle = '#ffffff';
        context.fillText(yuzde.toString() + '%', 330, 190);

        context.save();
        context.beginPath();
        context.arc(175, 150, 65, 0, Math.PI * 2, true);
        context.closePath();
        context.clip();

        context.drawImage(avatar, 100, 65, 150, 150);
        context.restore();

        context.save();
        context.beginPath();
        context.arc(525, 150, 65, 0, Math.PI * 2, true);
        context.closePath();
        context.clip();
        context.drawImage(avatar2, 450, 65, 150, 150);
        context.restore();

        const buffer = await canvas.encode('png');
        const attachment = new AttachmentBuilder(buffer, { name: 'welcome.png' });

        await interaction.editReply({ content: `${interaction.user} ${yuzde > 50 ? ':heart:' : ':broken_heart:'} ${kisi}`, files: [attachment] });
    }
};
