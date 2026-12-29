const fs = require('fs');
const path = require('path');

const ekonomiYolu = path.join(__dirname, '..', 'ekonomi.json');
const ekonomiOku = () => JSON.parse(fs.readFileSync(ekonomiYolu, 'utf8'));
const ekonomiYaz = (ekonomi) => fs.writeFileSync(ekonomiYolu, JSON.stringify(ekonomi, null, 4), 'utf8');

module.exports = {
    data: {
        name: 'para-gonder',
        description: 'Bir kullanıcıya para gönderir.',
        options: [
            {
                name: 'kullanici',
                description: 'Para göndermek istediğiniz kullanıcıyı seçin.',
                type: 6,
                required: true
            },
            {
                name: 'miktar',
                description: 'Gönderilecek para miktarı.',
                type: 4,
                required: true
            }
        ]
    },
    async execute(interaction) {
        await interaction.deferReply();

        const ekonomi = ekonomiOku();

        if (!ekonomi[interaction.user.id]) {
            ekonomi[interaction.user.id] = {
                para: 0,
                pray: 0
            };

            ekonomiYaz(ekonomi);
        }

        const alici = interaction.options.getUser('kullanici');
        const miktar = interaction.options.getInteger('miktar');

        if (interaction.user.id === alici.id) {
            await interaction.editReply(`${interaction.user}, kendi kendine para gönderemezsin maloç.`);
        } else if (ekonomi[interaction.user.id].para >= miktar) {
            ekonomi[alici.id] = {
                para: (ekonomi[alici.id]?.para || 0) + miktar,
                pray: ekonomi[alici.id]?.pray || 0
            };
            ekonomi[interaction.user.id].para -= miktar;

            ekonomiYaz(ekonomi);

            await interaction.editReply(`${interaction.user}, **${miktar}** parayı ${alici} adlı kullanıcıya gönderdin.`);
        } else if (ekonomi[interaction.user.id].para < miktar) {
            await interaction.editReply(`${interaction.user}, o kadar paran yok aptal occc`);
        }
    }
};
