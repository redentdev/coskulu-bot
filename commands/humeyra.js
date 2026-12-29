const randomArray = [
    'oc', 'güc zehirlenmesi', 'kore dizisi'
];

module.exports = {
    trigger: '!ban humeyra',
    async message(message) {
        message.reply(randomArray[Math.floor(Math.random() * randomArray.length)] + `\nhttps://klipy.com/gifs/ipad-baby`);
    }
};
