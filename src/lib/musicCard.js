// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ContainerBuilder,
    MediaGalleryBuilder,
    MediaGalleryItemBuilder,
    MessageFlags,
    SeparatorBuilder,
    SeparatorSpacingSize,
    TextDisplayBuilder,
} = require('discord.js');
const emojis = require('../emojis.json');

const ACCENT = 0x5865F2;
const PAGE_SIZE = 10;

function divider() {
    return new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true);
}

function text(content) {
    return new TextDisplayBuilder().setContent(content);
}

function formatDuration(milliseconds) {
    if (!Number.isFinite(Number(milliseconds)) || Number(milliseconds) <= 0) return 'Live';
    const total = Math.floor(Number(milliseconds) / 1000);
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    return hours > 0
        ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
        : `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function progressBar(position, length, size = 14) {
    if (!Number.isFinite(Number(length)) || Number(length) <= 0) return '─'.repeat(size);
    const ratio = Math.max(0, Math.min(1, Number(position || 0) / Number(length)));
    const filled = Math.round(ratio * size);
    return `${'●'.repeat(filled)}${'─'.repeat(size - filled)}`;
}

function payload(container, ephemeral = false) {
    return {
        components: [container],
        flags: ephemeral ? MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral : MessageFlags.IsComponentsV2,
        allowedMentions: { parse: [] },
    };
}

function containerWith(title, body, extra = {}) {
    const container = new ContainerBuilder().setAccentColor(extra.color ?? ACCENT)
        .addTextDisplayComponents(text(`### ${title}`));

    if (extra.subtitle) {
        container.addTextDisplayComponents(text(extra.subtitle));
    }

    container.addSeparatorComponents(divider())
        .addTextDisplayComponents(text(body));

    if (extra.footer) {
        container.addSeparatorComponents(divider())
            .addTextDisplayComponents(text(`-# ${extra.footer}`));
    }

    return container;
}

function controlButtons(guildId, requesterId) {
    const suffix = `${guildId}_${requesterId || 'dj'}`;
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(`music_toggle_${suffix}`)
            .setLabel('Pause / Resume')
            .setEmoji(emojis.music)
            .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
            .setCustomId(`music_skip_${suffix}`)
            .setLabel('Skip')
            .setEmoji(emojis.next)
            .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
            .setCustomId(`music_stop_${suffix}`)
            .setLabel('Stop')
            .setEmoji(emojis.cross)
            .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
            .setCustomId(`music_loop_${suffix}`)
            .setLabel('Loop')
            .setEmoji(emojis.progress)
            .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
            .setCustomId(`music_shuffle_${suffix}`)
            .setLabel('Shuffle')
            .setEmoji(emojis.filter)
            .setStyle(ButtonStyle.Secondary)
    );
}

function nowPlaying(player, requesterId) {
    const track = player?.queue?.current;
    const container = containerWith(
        `${emojis.music} Now Playing`,
        track
            ? `**${track.title || 'Unknown track'}**\n` +
              `-# ${track.author || 'Unknown artist'} · ${formatDuration(track.length)}\n\n` +
              `${progressBar(player.position, track.length)} \`${formatDuration(player.position)} / ${formatDuration(track.length)}\`\n` +
              `${emojis.progress} Volume: **${player.volume}%** · Loop: **${player.loop}**\n` +
              `${emojis.user} Requested by <@${requesterId || track.requester?.id || 'unknown'}>`
            : `${emojis.info} Nothing is playing right now.`,
        {
            subtitle: track?.uri ? `[Open on YouTube](${track.uri})` : undefined,
            footer: `${emojis.musicNote} Ultron Music`,
        }
    );

    if (track?.thumbnail) {
        container.addMediaGalleryComponents(
            new MediaGalleryBuilder().addItems([
                new MediaGalleryItemBuilder()
                    .setURL(track.thumbnail)
                    .setDescription((track.title || 'Now playing').slice(0, 100)),
            ])
        );
    }

    if (track) {
        container.addActionRowComponents(controlButtons(player.guildId, requesterId || track.requester?.id));
    }

    return payload(container);
}

function queued({ title, author, url, count, playlistName, requesterId, duration }) {
    const heading = count > 1 ? `${emojis.check} Queued ${count} Tracks` : `${emojis.check} Queued Track`;
    const body = count > 1
        ? `**Playlist:** ${playlistName || 'YouTube playlist'}\n**Tracks added:** ${count}`
        : `**${title || 'Unknown track'}**\n-# ${author || 'Unknown artist'} · ${formatDuration(duration)}`;

    const container = containerWith(heading, body, {
        subtitle: url ? `[Open on YouTube](${url})` : undefined,
        footer: `${emojis.user} Requested by <@${requesterId || 'unknown'}>`,
    });

    return payload(container);
}

function queue(player, page = 0) {
    const tracks = player?.queue ? [...player.queue] : [];
    const current = player?.queue?.current;
    const totalPages = Math.max(1, Math.ceil(tracks.length / PAGE_SIZE));
    const safePage = Math.max(0, Math.min(page, totalPages - 1));
    const shown = tracks.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

    const lines = shown.length
        ? shown.map((track, index) => {
            const position = safePage * PAGE_SIZE + index + 1;
            return `\`${position}.\` ${track.title || 'Unknown track'} \`- ${formatDuration(track.length)}\``;
        }).join('\n')
        : `${emojis.info} The queue is empty.`;

    const container = containerWith(
        `${emojis.music} Queue`,
        `${current ? `**Now:** ${current.title}\n\n` : ''}${lines}`,
        {
            subtitle: `${tracks.length} track(s) in queue · Page ${safePage + 1}/${totalPages}`,
            footer: `${emojis.musicNote} Ultron Music`,
        }
    );

    return payload(container);
}

function info(title, body, ephemeral = false) {
    return payload(containerWith(`${emojis.info} ${title}`, body), ephemeral);
}

function error(title, body, ephemeral = true) {
    return payload(containerWith(`${emojis.error} ${title}`, body, { color: 0xE74C3C }), ephemeral);
}

function stopped(guildId, requesterId) {
    const container = containerWith(`${emojis.check} Playback Stopped`, 'The queue was cleared and the bot left the voice channel.', {
        footer: `${emojis.musicNote} Ultron Music`,
    });
    return payload(container);
}

module.exports = {
    nowPlaying,
    queued,
    queue,
    info,
    error,
    stopped,
    formatDuration,
    controlButtons,
};
