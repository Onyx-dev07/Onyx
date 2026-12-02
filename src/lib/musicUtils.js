// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const config = require('../config');
const musicCard = require('./musicCard');
const musicManager = require('./musicManager');

function contextOf(source) {
    const isSlash = typeof source.isCommand === 'function' && source.isCommand();
    return {
        source,
        isSlash,
        user: source.user || source.author,
        member: source.member,
        guild: source.guild,
        guildId: source.guild?.id,
        channelId: source.channel?.id,
    };
}

async function fail(ctx, title, body) {
    return ctx.source.reply(musicCard.error(title, body, !ctx.isSlash));
}

function voiceChannelOf(ctx) {
    return ctx.member?.voice?.channel || null;
}

async function ensurePlayer(ctx) {
    const manager = musicManager.getManager();
    if (!manager) {
        await fail(ctx, 'Music Unavailable', 'No Lavalink nodes are configured. Ask the bot owner to add the `LAVALINK_NODES` environment variable.');
        return null;
    }

    const voiceChannel = voiceChannelOf(ctx);
    if (!voiceChannel) {
        await fail(ctx, 'Voice Channel Required', 'Join a voice channel before using music commands.');
        return null;
    }

    if (!(await musicManager.waitForNode())) {
        await fail(ctx, 'No Lavalink Node', 'No Lavalink node is connected yet. Check `LAVALINK_NODES` and the bot logs, then retry in a few seconds.');
        return null;
    }

    let player = manager.getPlayer(ctx.guildId);
    try {
        if (!player) {
            player = await musicManager.createPlayerOnHealthyNode({
                guildId: ctx.guildId,
                voiceId: voiceChannel.id,
                textId: ctx.channelId,
                deaf: true,
                volume: config.LAVALINK.DEFAULT_VOLUME,
            });
        } else {
            player.setTextChannel(ctx.channelId);
            if (player.voiceId !== voiceChannel.id) player.setVoiceChannel(voiceChannel.id);
        }
    } catch (error) {
        const message = error?.message || 'The bot could not connect to that voice channel.';
        const detail = /No node found/i.test(message)
            ? 'No Lavalink node is connected yet. Check `LAVALINK_NODES` and the bot logs, then retry in a few seconds.'
            : message;
        await fail(ctx, 'Could Not Join Voice', detail);
        return null;
    }

    return player;
}

async function existingPlayer(ctx) {
    const player = musicManager.getPlayer(ctx.guildId);
    if (!player) {
        await fail(ctx, 'Nothing Playing', 'There is no active music player in this server.');
        return null;
    }
    return player;
}

module.exports = {
    contextOf,
    fail,
    voiceChannelOf,
    ensurePlayer,
    existingPlayer,
};
