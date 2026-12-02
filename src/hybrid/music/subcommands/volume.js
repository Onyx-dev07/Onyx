// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const config = require('../../../config');
const musicCard = require('../../../lib/musicCard');
const { contextOf, fail, existingPlayer } = require('../../../lib/musicUtils');

module.exports = {
    async execute(source, args = []) {
        const ctx = contextOf(source);
        const player = await existingPlayer(ctx);
        if (!player) return;

        const raw = ctx.isSlash ? source.options.getInteger('value') : Number(args[0]);
        if (raw === null || raw === undefined || Number.isNaN(raw)) {
            return source.reply(musicCard.info('Current Volume', `Volume is set to **${player.volume}%**.`));
        }

        const max = config.LAVALINK.MAX_VOLUME;
        const volume = Math.max(1, Math.min(max, Number(raw)));
        await player.setVolume(volume);

        return source.reply(musicCard.info('Volume Updated', `Volume set to **${volume}%** (maximum ${max}%).`));
    },
};
