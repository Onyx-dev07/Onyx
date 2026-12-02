// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const { SlashCommandBuilder } = require('discord.js');
const config = require('../../config');

const SUBCOMMANDS = [
    'play', 'pause', 'resume', 'skip', 'stop', 'queue',
    'nowplaying', 'volume', 'loop', 'shuffle', 'join', 'leave',
];

module.exports = {
    data: new SlashCommandBuilder()
        .setName('music')
        .setDescription('Play music from YouTube')
        .addSubcommand(sub => sub
            .setName('play')
            .setDescription('Play a YouTube track or playlist')
            .addStringOption(option => option
                .setName('query')
                .setDescription('YouTube URL or search term')
                .setRequired(true)))
        .addSubcommand(sub => sub.setName('pause').setDescription('Pause the current track'))
        .addSubcommand(sub => sub.setName('resume').setDescription('Resume the paused track'))
        .addSubcommand(sub => sub.setName('skip').setDescription('Skip the current track'))
        .addSubcommand(sub => sub.setName('stop').setDescription('Stop playback and clear the queue'))
        .addSubcommand(sub => sub
            .setName('queue')
            .setDescription('Show the music queue')
            .addIntegerOption(option => option
                .setName('page')
                .setDescription('Queue page number')
                .setRequired(false)
                .setMinValue(1)))
        .addSubcommand(sub => sub.setName('nowplaying').setDescription('Show the currently playing track'))
        .addSubcommand(sub => sub
            .setName('volume')
            .setDescription('Show or change the volume')
            .addIntegerOption(option => option
                .setName('value')
                .setDescription('Volume percentage')
                .setRequired(false)
                .setMinValue(1)
                .setMaxValue(config.LAVALINK.MAX_VOLUME)))
        .addSubcommand(sub => sub
            .setName('loop')
            .setDescription('Set the loop mode')
            .addStringOption(option => option
                .setName('mode')
                .setDescription('Loop mode')
                .setRequired(true)
                .addChoices(
                    { name: 'Off', value: 'none' },
                    { name: 'Current track', value: 'track' },
                    { name: 'Whole queue', value: 'queue' }
                )))
        .addSubcommand(sub => sub.setName('shuffle').setDescription('Shuffle the queue'))
        .addSubcommand(sub => sub.setName('join').setDescription('Join your voice channel'))
        .addSubcommand(sub => sub.setName('leave').setDescription('Leave the voice channel')),

    name: 'music',
    aliases: ['m', 'song'],
    description: 'Play music from YouTube',
    suppressGenericError: true,

    async execute(source, args = []) {
        const isSlash = typeof source.isCommand === 'function' && source.isCommand();
        const subcommand = isSlash
            ? source.options.getSubcommand()
            : String(args[0] || '').toLowerCase();

        if (!SUBCOMMANDS.includes(subcommand)) {
            return require('../../lib/helpMenu').sendHelp('music', source);
        }

        return require(`./subcommands/${subcommand}`).execute(source, args.slice(1));
    },
};
