// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const musicCard = require('../../../lib/musicCard');
const { contextOf, fail, existingPlayer } = require('../../../lib/musicUtils');

module.exports = {
    async execute(source) {
        const ctx = contextOf(source);
        const player = await existingPlayer(ctx);
        if (!player) return;

        if (!player.queue.current) {
            return fail(ctx, 'Nothing Playing', 'There is no track playing right now.');
        }

        const requesterId = player.data.get('controlRequester') || player.queue.current.requester?.id;
        return source.reply(musicCard.nowPlaying(player, requesterId));
    },
};
