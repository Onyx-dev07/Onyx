// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const musicCard = require('../../../lib/musicCard');
const { contextOf, fail, existingPlayer } = require('../../../lib/musicUtils');

const MODES = ['none', 'track', 'queue'];

module.exports = {
    async execute(source, args = []) {
        const ctx = contextOf(source);
        const player = await existingPlayer(ctx);
        if (!player) return;

        const mode = String(ctx.isSlash ? source.options.getString('mode') : (args[0] || '')).toLowerCase();
        if (!MODES.includes(mode)) {
            return fail(ctx, 'Invalid Loop Mode', 'Choose one of: **none**, **track**, or **queue**.');
        }

        player.setLoop(mode);
        return source.reply(musicCard.info('Loop Updated', `Loop mode is now **${mode}**.`));
    },
};
