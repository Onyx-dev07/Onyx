// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const musicCard = require('../../../lib/musicCard');
const { contextOf, fail, existingPlayer } = require('../../../lib/musicUtils');

module.exports = {
    async execute(source, args = []) {
        const ctx = contextOf(source);
        const player = await existingPlayer(ctx);
        if (!player) return;

        const rawPage = ctx.isSlash
            ? source.options.getInteger('page')
            : Number(args[0]);
        const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage - 1 : 0;

        return source.reply(musicCard.queue(player, page));
    },
};
