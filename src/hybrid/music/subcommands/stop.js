// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const musicCard = require('../../../lib/musicCard');
const musicManager = require('../../../lib/musicManager');
const { contextOf, fail } = require('../../../lib/musicUtils');

module.exports = {
    async execute(source) {
        const ctx = contextOf(source);
        const player = musicManager.getPlayer(ctx.guildId);
        if (!player) return fail(ctx, 'Nothing Playing', 'There is no active music player in this server.');

        musicManager.destroyPlayer(ctx.guildId);
        return source.reply(musicCard.stopped(ctx.guildId, ctx.user?.id));
    },
};
