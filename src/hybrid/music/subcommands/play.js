// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const musicCard = require('../../../lib/musicCard');
const { contextOf, fail, ensurePlayer } = require('../../../lib/musicUtils');

module.exports = {
    async execute(source, args = []) {
        const ctx = contextOf(source);
        const query = (ctx.isSlash ? source.options.getString('query') : args.join(' '))?.trim();

        if (!query) {
            return fail(ctx, 'Missing Query', 'Provide a YouTube URL or a search term.\n**Usage:** `music play <query>`');
        }

        const player = await ensurePlayer(ctx);
        if (!player) return;

        let result;
        try {
            result = await player.search(query, { requester: ctx.user, engine: 'youtube' });
        } catch (error) {
            return fail(ctx, 'Search Failed', error?.message || 'Could not search YouTube right now.');
        }

        if (!result.tracks.length) {
            return fail(ctx, 'No Results', `No YouTube results found for \`${query.slice(0, 100)}\`.`);
        }

        const isPlaylist = result.type === 'PLAYLIST';
        const tracks = isPlaylist ? result.tracks : [result.tracks[0]];
        // KazagumoQueue.add() shifts the first track out of the supplied array
        // when the queue is empty. Capture it first and pass a copy.
        const first = tracks[0];
        player.data.delete('idle');
        player.queue.add([...tracks]);

        if (!player.playing && !player.paused) {
            try {
                await player.play();
            } catch (error) {
                return fail(ctx, 'Playback Failed', error?.message || 'Could not start playback. Check that the Lavalink node is online.');
            }
        }

        try {
            const card = musicCard.queued({
                title: first.title,
                author: first.author,
                url: first.uri,
                duration: first.length,
                count: tracks.length,
                playlistName: result.playlistName,
                requesterId: ctx.user?.id,
            });
            return await source.reply(card);
        } catch (error) {
            console.error('Music queued response failed:', error);
            try {
                return await source.reply(`✅ Queued **${first.title || 'track'}**`);
            } catch (_) {
                return null;
            }
        }
    },
};
