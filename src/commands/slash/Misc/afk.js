// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const { MessageFlags, SlashCommandBuilder } = require('discord.js');

const {
        alreadyAfkResponse,
        findAfk,
        invalidReasonResponse,
        isInvalidReason,
        normalizeReason,
        promptResponse,
        storePendingAfk,
} = require('../../../lib/afkService');

function ephemeral(response) {
        return { ...response, flags: response.flags | MessageFlags.Ephemeral };
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('afk')
        .setDescription('Set yourself as AFK (reason optional)')
        .addStringOption(option =>
                option.setName('reason')
                        .setDescription('Why you are AFK')
                        .setRequired(false)),

    async execute(interaction) {
        const reason = normalizeReason(interaction.options.getString('reason'));

        if (isInvalidReason(reason)) {
                return interaction.reply(ephemeral(invalidReasonResponse()));
        }

        const existingAFK = await findAfk(interaction.guildId, interaction.user.id);
        if (existingAFK) {
                return interaction.reply(ephemeral(alreadyAfkResponse(existingAFK)));
        }

        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        storePendingAfk(guildId, userId, reason);
        return interaction.reply(promptResponse({ guildId, userId, reason }));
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
