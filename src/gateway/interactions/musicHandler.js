// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const { PermissionFlagsBits } = require('discord.js');
const musicCard = require('../../lib/musicCard');
const musicManager = require('../../lib/musicManager');

const ACTIONS = new Set(['toggle', 'skip', 'stop', 'loop', 'shuffle']);

async function handle(interaction) {
    if (!interaction.isButton?.() || !interaction.customId?.startsWith('music_')) return false;

    const [, action, guildId, requesterId] = interaction.customId.split('_');
    if (!ACTIONS.has(action) || guildId !== interaction.guildId) return false;

    const isDj = interaction.member?.permissions?.has?.(PermissionFlagsBits.ManageGuild);
    if (interaction.user.id !== requesterId && !isDj) {
        await interaction.reply(musicCard.error('Not Your Player', 'Only the requester or a server manager can use these controls.', true));
        return true;
    }

    const player = musicManager.getPlayer(guildId);
    if (!player) {
        await interaction.reply(musicCard.error('Player Ended', 'This music player is no longer active.', true));
        return true;
    }

    switch (action) {
        case 'toggle':
            player.pause(!player.paused);
            await interaction.update(musicCard.nowPlaying(player, requesterId));
            break;

        case 'skip': {
            const skipped = player.queue.current?.title || 'the current track';
            player.skip();
            await interaction.update(musicCard.info('Track Skipped', `Skipped **${skipped}**.`));
            break;
        }

        case 'stop':
            musicManager.destroyPlayer(guildId);
            await interaction.update(musicCard.stopped(guildId, requesterId));
            break;

        case 'loop': {
            const modes = ['none', 'track', 'queue'];
            const next = modes[(modes.indexOf(player.loop) + 1) % modes.length];
            player.setLoop(next);
            await interaction.update(musicCard.info('Loop Updated', `Loop mode is now **${next}**.`));
            break;
        }

        case 'shuffle':
            if (player.queue.isEmpty) {
                await interaction.reply(musicCard.error('Empty Queue', 'There are no tracks to shuffle.', true));
                return true;
            }
            player.queue.shuffle();
            await interaction.update(musicCard.info('Queue Shuffled', `${player.queue.size} track(s) were shuffled.`));
            break;
    }

    return true;
}

module.exports = { handle };
