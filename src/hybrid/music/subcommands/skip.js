// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const musicCard = require('../../../lib/musicCard');
const { contextOf, fail, existingPlayer } = require('../../../lib/musicUtils');

module.exports = {
    async execute(source) {
        const ctx = contextOf(source);
        const player = await existingPlayer(ctx);
        if (!player) return;

        if (!player.queue.current && player.queue.isEmpty) {
            return fail(ctx, 'Nothing To Skip', 'There is no track playing and the queue is empty.');
        }

        const skipped = player.queue.current?.title || 'the current track';
        player.skip();

        return source.reply(musicCard.info('Track Skipped', `Skipped **${skipped}**.\nNext: **${player.queue.current?.title || 'loading…'}**`));
    },
};
