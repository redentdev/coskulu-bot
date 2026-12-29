const fs = require('fs');
const path = require('path');

const ekonomiYolu = path.join(__dirname, '..', 'ekonomi.json');
const ekonomiOku = () => JSON.parse(fs.readFileSync(ekonomiYolu, 'utf8'));
const ekonomiYaz = (ekonomi) => fs.writeFileSync(ekonomiYolu, JSON.stringify(ekonomi, null, 4), 'utf8');

module.exports = {
    data: {
        name: 'yazitura',
        description: 'Yazı mı tura mı? Şansını dene!',
        options: [
            {
                name: 'miktar',
                description: 'Yazı tura miktarı.',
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

        const miktar = interaction.options.getInteger('miktar');
        const sonuc = Math.random() < 0.5 ? 'win' : 'lose';

        if (ekonomi[interaction.user.id].para < miktar) {
            await interaction.editReply(`**${interaction.user.displayName}**, o kadar paran yok aptal occc`);
        } 
        
        if (ekonomi[interaction.user.id].para >= miktar) {
            ekonomi[interaction.user.id].para -= miktar;
            ekonomiYaz(ekonomi);
            if (sonuc === 'win') {
                ekonomi[interaction.user.id].para += miktar * 2;
                ekonomiYaz(ekonomi);
                await interaction.editReply(`**${interaction.user.displayName}**, yazı tura oynadın ve **${miktar * 2}** parayı kazandın!`);
            } else {
                await interaction.editReply(`**${interaction.user.displayName}**, yazı tura oynadın ve **${miktar}** parayı kaybettin ezik oc.`);
            }
        }
    }
};
