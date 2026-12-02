// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const musicCard = require('../../../lib/musicCard');
const { contextOf, fail, existingPlayer } = require('../../../lib/musicUtils');

module.exports = {
    async execute(source) {
        const ctx = contextOf(source);
        const player = await existingPlayer(ctx);
        if (!player) return;

        if (player.queue.isEmpty) {
            return fail(ctx, 'Empty Queue', 'Add tracks to the queue before shuffling.');
        }

        player.queue.shuffle();
        return source.reply(musicCard.info('Queue Shuffled', `${player.queue.size} track(s) were shuffled.`));
    },
};
