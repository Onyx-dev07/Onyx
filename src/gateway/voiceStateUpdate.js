// © Author: Ultron
// https://discord.gg/QnWNz2dKCE



const { Events } = require('discord.js');
const { J2CConfig, TempChannel } = require('../data/models');
const musicManager = require('../lib/musicManager');

const j2cConfigCache = new Map();
const J2C_CACHE_TTL = 60000;
const musicCleanupTimers = new Map();

async function getJ2CConfig(guildId) {
    const cached = j2cConfigCache.get(guildId);
    if (cached && Date.now() - cached.ts < J2C_CACHE_TTL) return cached.val;
    const config = await J2CConfig.findOne({ where: { guildId }, raw: true });
    j2cConfigCache.set(guildId, { val: config, ts: Date.now() });
    return config;
}

module.exports = {
    name: Events.VoiceStateUpdate,
    async execute(oldState, newState) {
        const client = newState.client || oldState.client;
        const guild = newState.guild;
        const member = newState.member;

        const player = musicManager.getPlayer(guild?.id);
        if (player) {
            // Bot was kicked/disconnected from voice.
            if (member.id === client.user.id && !newState.channel) {
                musicManager.destroyPlayer(guild.id);
            }

            // Last human left the bot's voice channel — clean up after a short grace period.
            if (oldState.channel && oldState.channel.id === player.voiceId) {
                const cleanupKey = `${guild.id}:${oldState.channel.id}`;
                if (!musicCleanupTimers.has(cleanupKey)) {
                    const timer = setTimeout(() => {
                        musicCleanupTimers.delete(cleanupKey);
                        const current = musicManager.getPlayer(guild.id);
                        if (!current || current.voiceId !== oldState.channel.id) return;

                        const channel = guild.channels.cache.get(oldState.channel.id);
                        const hasHumans = channel?.members?.some((voiceMember) => !voiceMember.user.bot);
                        if (!hasHumans) musicManager.destroyPlayer(guild.id);
                    }, 1500);
                    musicCleanupTimers.set(cleanupKey, timer);
                }
            }
        }

        if (!member.user.bot) {
            const guildId = guild.id;
            const config = await getJ2CConfig(guildId);

            if (config) {
                if (newState.channel && newState.channel.id === config.voiceChannelId) {
                    const category = guild.channels.cache.get(config.categoryId);
                    if (category) {
                        try {
                            const newVC = await guild.channels.create({
                                name: `${member.displayName}'s VC`,
                                type: 2,
                                parent: category.id,
                                reason: 'Join to Create'
                            });

                            await TempChannel.create({
                                channelId: newVC.id,
                                guildId: guildId,
                                ownerId: member.id
                            });

                            await member.voice.setChannel(newVC);
                        } catch (error) {
                            console.error('Error creating temp VC:', error);
                        }
                    }
                }

                if (oldState.channel) {
                    const tempChannel = await TempChannel.findOne({
                        where: {
                            guildId: guildId,
                            channelId: oldState.channel.id
                        },
                        raw: true
                    });

                    if (tempChannel && oldState.channel.members.size === 0) {
                        try {
                            const channel = guild.channels.cache.get(oldState.channel.id);
                            if (channel && channel.members.size === 0) {
                                await channel.delete('Temporary VC is empty');
                                await TempChannel.destroy({
                                    where: { channelId: oldState.channel.id }
                                });
                            }
                        } catch (error) {
                            console.error('Error deleting temp VC:', error);
                        }
                    }
                }
            }
        }
    },
};

/**
 * Project: Ultron
 * Author: Ultron
 * Organization: Ultron
 * GitHub: https://github.com/Ultron-dev07
 * License: Custom
 * © 2026 Ultron. All rights reserved.
 */