const { createCanvas, loadImage } = require('@napi-rs/canvas');
const axios = require('axios');

function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

        if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        else if (max === g) h = ((b - r) / d + 2) / 6;
        else h = ((r - g) / d + 4) / 6;
    }

    return [h, s, l];
}

function hslToRgb(h, s, l) {
    if (s === 0) {
        const v = Math.round(l * 255);
        return [v, v, v];
    }

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const f = t => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
    };

    return [
        Math.round(f(h + 1 / 3) * 255),
        Math.round(f(h) * 255),
        Math.round(f(h - 1 / 3) * 255)
    ];
}

async function avatarRengi(url) {
    const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 5000 });
    const image = await loadImage(Buffer.from(res.data));

    const boyut = 32;
    const canvas = createCanvas(boyut, boyut);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0, boyut, boyut);

    const { data } = ctx.getImageData(0, 0, boyut, boyut);
    const renkliKovalar = Array.from({ length: 24 }, () => ({ adet: 0, r: 0, g: 0, b: 0 }));
    const tumKovalar = new Map();

    for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;

        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const [h, s, l] = rgbToHsl(r, g, b);

        const anahtar = `${r >> 4},${g >> 4},${b >> 4}`;
        const tumKova = tumKovalar.get(anahtar) || { adet: 0, r: 0, g: 0, b: 0 };
        tumKova.adet++;
        tumKova.r += r;
        tumKova.g += g;
        tumKova.b += b;
        tumKovalar.set(anahtar, tumKova);

        if (s >= 0.25 && l >= 0.12 && l <= 0.9) {
            const kova = renkliKovalar[Math.floor(h * 24) % 24];
            kova.adet++;
            kova.r += r;
            kova.g += g;
            kova.b += b;
        }
    }

    let enIyi = null;
    for (const kova of renkliKovalar) {
        if (kova.adet > 0 && (!enIyi || kova.adet > enIyi.adet)) enIyi = kova;
    }

    if (enIyi) {
        let r = Math.round(enIyi.r / enIyi.adet);
        let g = Math.round(enIyi.g / enIyi.adet);
        let b = Math.round(enIyi.b / enIyi.adet);
        let [h, s, l] = rgbToHsl(r, g, b);

        s = Math.max(s, 0.55);
        l = Math.min(Math.max(l, 0.45), 0.65);
        [r, g, b] = hslToRgb(h, s, l);

        return (r << 16) | (g << 8) | b;
    }

    for (const kova of tumKovalar.values()) {
        if (!enIyi || kova.adet > enIyi.adet) enIyi = kova;
    }

    if (!enIyi) return null;

    let r = Math.round(enIyi.r / enIyi.adet);
    let g = Math.round(enIyi.g / enIyi.adet);
    let b = Math.round(enIyi.b / enIyi.adet);
    let [h, s, l] = rgbToHsl(r, g, b);

    if (l < 0.15 || l > 0.85) {
        l = Math.min(Math.max(l, 0.3), 0.7);
        [r, g, b] = hslToRgb(h, s, l);
    }

    return (r << 16) | (g << 8) | b;
}

module.exports = {
    data: {
        name: 'avatar',
        description: 'Kullanıcının avatarını gösterir.',
        options: [
            {
                name: 'kullanici',
                description: 'Avatarını görmek istediğiniz kullanıcıyı seçin.',
                type: 6,
                required: false
            }
        ]
    },
    async execute(interaction) {
        await interaction.deferReply();

        const kullanici = interaction.options.getUser('kullanici') || interaction.user;
        const avatarURL = kullanici.displayAvatarURL({ extension: 'png', size: 512 });
        const color = await avatarRengi(avatarURL).catch(() => null);

        const embed = {
            title: `${kullanici.username}'s Avatar`,
            image: { url: avatarURL }
        };
        if (color !== null) embed.color = color;

        await interaction.editReply({ embeds: [embed] });
    }
};
