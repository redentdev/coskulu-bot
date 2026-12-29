const { Client, Events, GatewayIntentBits, ActivityType, ClientPresence, StatusData, PresenceStatusData } = require('discord.js');
const { generateDependencyReport } = require('@discordjs/voice');
const ffmpegPath = require('ffmpeg-static');
const path = require('path');
const fs = require('fs');

console.log(generateDependencyReport());
process.env.FFMPEG_PATH = ffmpegPath;

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildVoiceStates] });

client.setMaxListeners(0);
const prefix = 'g.';

const slashCommands = new Map();
const prefixCommands = new Map();
const messageTriggers = [];
const buttonCommands = [];

client.on(Events.ClientReady, async interaction => {
    console.log(`Bot ${client.user.tag} olarak giriş yaptı.`);
    client.user.setActivity('haiseyni sikiyor...', { type: ActivityType.Listening });
    client.user.setStatus('idle');
});

const commandsDir = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsDir).filter(f => f.endsWith('.js'))) {
    const command = require(path.join(commandsDir, file));

    if (command.data) {
        slashCommands.set(command.data.name, command);
    }
    if (command.messageName) {
        prefixCommands.set(command.messageName, command);
    }
    if (command.trigger) {
        messageTriggers.push(command);
    }
    if (command.buttonIds) {
        buttonCommands.push(command);
    }
}

client.on(Events.InteractionCreate, async interaction => {
    try {
        if (interaction.isChatInputCommand()) {
            const command = slashCommands.get(interaction.commandName);
            if (!command?.execute) return;
            await command.execute(interaction);
        } else if (interaction.isButton()) {
            const command = buttonCommands.find(c =>
                c.buttonIds.some(id => interaction.customId === id || interaction.customId.startsWith(`${id}:`))
            );
            if (command?.button) await command.button(interaction);
        }
    } catch (err) {
        console.error(err);
    }
});

client.on(Events.MessageCreate, async message => {
    if (message.author.bot) return;

    try {
        for (const command of messageTriggers) {
            if (message.content === command.trigger) {
                await command.message(message);
                return;
            }
        }

        if (!message.content.startsWith(prefix)) return;

        const args = message.content.slice(prefix.length).trim().split(/ +/);
        const commandName = args.shift().toLowerCase();
        const command = prefixCommands.get(commandName);

        if (command?.message) {
            await command.message(message, args);
        }
    } catch (err) {
        console.error(err);
    }
});

client.login(process.env.TOKEN);
