// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const musicCard = require('../../../lib/musicCard');
const { contextOf, fail, existingPlayer } = require('../../../lib/musicUtils');

module.exports = {
    async execute(source) {
        const ctx = contextOf(source);
        const player = await existingPlayer(ctx);
        if (!player) return;

        if (player.paused) {
            return fail(ctx, 'Already Paused', 'Playback is already paused. Use `music resume` to continue.');
        }

        player.pause(true);
        return source.reply(musicCard.info('Playback Paused', `Paused **${player.queue.current?.title || 'the current track'}**.`));
    },
};
