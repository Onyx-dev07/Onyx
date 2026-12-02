// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const musicCard = require('../../../lib/musicCard');
const { contextOf, fail, existingPlayer } = require('../../../lib/musicUtils');

module.exports = {
    async execute(source) {
        const ctx = contextOf(source);
        const player = await existingPlayer(ctx);
        if (!player) return;

        if (!player.paused) {
            return fail(ctx, 'Not Paused', 'Playback is not paused.');
        }

        player.pause(false);
        return source.reply(musicCard.info('Playback Resumed', `Resumed **${player.queue.current?.title || 'the current track'}**.`));
    },
};
