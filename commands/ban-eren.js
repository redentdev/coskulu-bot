const randomArray = [
    'oç banlandı', 'oç öldü', 'oç kasma',
    'oç banlandı', 'oç öldü', 'oç kasma',
    'oç banlandı', 'oç öldü', 'oç kasma',
    'oç banlandı', 'oç öldü', 'oç kasma'
];

module.exports = {
    trigger: '!ban eren',
    async message(message) {
        message.reply(randomArray[Math.floor(Math.random() * randomArray.length)]);
    }
};
