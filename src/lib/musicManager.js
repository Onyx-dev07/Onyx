// © Author: Onyx
// https://discord.gg/QnWNz2dKCE

const { Kazagumo } = require('kazagumo');
const { Connectors } = require('shoukaku');
const config = require('../config');
const musicCard = require('./musicCard');
const { printInfo, printSuccess, printWarn, printError } = require('./consoleLogger');

let manager = null;

function isReady() {
    return Boolean(manager);
}

function getManager() {
    return manager;
}

function getPlayer(guildId) {
    return manager?.getPlayer(guildId);
}

async function editControlMessage(player, payload) {
    const message = player?.data?.get('controlMessage');
    if (!message || message.deleted) return null;

    try {
        return await message.edit(payload);
    } catch (error) {
        return null;
    }
}

function registerEvents(client) {
    manager.shoukaku.on('ready', (name) => {
        printSuccess(`Lavalink node connected — ${name}`);
    });

    manager.shoukaku.on('error', (name, error) => {
        printError(`Lavalink ${name} error: ${error?.message || error}`);
    });

    manager.shoukaku.on('close', (name, code, reason) => {
        printWarn(`Lavalink ${name} disconnected (${code})${reason ? `: ${reason}` : ''}`);
    });

    manager.shoukaku.on('reconnecting', (name, reconnectsLeft) => {
        printInfo(`Reconnecting to Lavalink ${name} (${reconnectsLeft} attempts left)`);
    });

    manager.on('playerStart', async (player, track) => {
        const requesterId = track?.requester?.id || player.data.get('controlRequester') || null;
        player.data.set('controlRequester', requesterId);

        const updated = await editControlMessage(player, musicCard.nowPlaying(player, requesterId));
        if (updated) return;

        const channel = client.channels.cache.get(player.textId);
        if (!channel?.isTextBased?.() || !channel.send) return;

        try {
            const message = await channel.send(musicCard.nowPlaying(player, requesterId));
            player.data.set('controlMessage', message);
        } catch (error) {
            printError(`Could not send now-playing card: ${error.message}`);
        }
    });

    manager.on('playerEmpty', async (player) => {
        await editControlMessage(player, musicCard.info('Queue Finished', 'The queue is empty. Add more tracks with `/music play`.'));
        player.data.delete('controlMessage');
        manager.destroyPlayer(player.guildId);
    });

    manager.on('playerClosed', (player) => {
        printWarn(`Music player closed in guild ${player.guildId}`);
        manager.destroyPlayer(player.guildId);
    });

    manager.on('playerException', (player, data) => {
        printError(`Music exception in guild ${player.guildId}: ${data?.exception?.message || 'unknown error'}`);
    });

    manager.on('playerStuck', (player) => {
        printWarn(`Music player stuck in guild ${player.guildId}; skipping`);
        player.skip();
    });
}

function initMusic(client) {
    if (manager) return manager;

    const nodes = config.LAVALINK.NODES;
    if (!nodes.length) {
        printInfo('Music disabled — no Lavalink nodes configured');
        return null;
    }

    manager = new Kazagumo(
        {
            defaultSearchEngine: 'youtube',
            send: (guildId, payload) => {
                const guild = client.guilds.cache.get(guildId);
                if (guild) guild.shard.send(payload);
            },
        },
        new Connectors.DiscordJS(client),
        nodes,
        {
            moveOnDisconnect: true,
            reconnectTries: 5,
            reconnectInterval: 5000,
            restTimeout: 10000,
            voiceConnectionTimeout: 15000,
        }
    );

    registerEvents(client);
    printSuccess(`Music manager ready — ${nodes.length} Lavalink node(s) configured`);
    return manager;
}

function destroyMusic() {
    if (!manager) return;
    for (const guildId of [...manager.players.keys()]) {
        manager.destroyPlayer(guildId);
    }
    manager = null;
}

module.exports = {
    initMusic,
    destroyMusic,
    isReady,
    getManager,
    getPlayer,
};
