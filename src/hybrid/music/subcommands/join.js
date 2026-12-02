// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const musicCard = require('../../../lib/musicCard');
const { contextOf, voiceChannelOf, ensurePlayer } = require('../../../lib/musicUtils');

module.exports = {
    async execute(source) {
        const ctx = contextOf(source);
        const voiceChannel = voiceChannelOf(ctx);
        if (!voiceChannel) {
            return require('../../../lib/musicUtils').fail(ctx, 'Voice Channel Required', 'Join a voice channel first.');
        }

        const player = await ensurePlayer(ctx);
        if (!player) return;

        return source.reply(musicCard.info('Voice Connected', `Joined **${voiceChannel.name}**. Use \`music play <query>\` to start playback.`));
    },
};
