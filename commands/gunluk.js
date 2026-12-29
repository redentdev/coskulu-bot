const fs = require('fs');
const path = require('path');
const ekonomiYolu = path.join(__dirname, '..', 'ekonomi.json');
const ekonomiOku = () => JSON.parse(fs.readFileSync(ekonomiYolu, 'utf8'));
const ekonomiYaz = (ekonomi) => fs.writeFileSync(ekonomiYolu, JSON.stringify(ekonomi, null, 4), 'utf8');

module.exports = {
    data: {
        name: 'gunluk',
        description: 'Günlük para alırsın.'
    },
    async execute(interaction) {
        const ekonomi = ekonomiOku();

        if (!ekonomi[interaction.user.id]) {
            ekonomi[interaction.user.id] = {
                para: 0,
                pray: 0
            };

            ekonomiYaz(ekonomi);
        }

        const gunlukPara = 1000;
        ekonomi[interaction.user.id].para += gunlukPara;
        ekonomiYaz(ekonomi);
        await interaction.deferReply();
        await interaction.editReply(':white_check_mark: **1000** aldın.');
    }
};
