// © Author: Ultron
// https://discord.gg/QnWNz2dKCE



const { ContainerBuilder, MessageFlags, TextDisplayBuilder } = require('discord.js');

const { AntinukeConfig, AntinukeWhitelist } = require('../../../data/models');
const { setupCard } = require('../../../lib/antinukeSetupCard');

module.exports = {
    name: 'setup',
    description: 'Setup antinuke with interactive wizard',

    async execute(interactionOrMessage) {
        const member = interactionOrMessage.member;
        const guild = interactionOrMessage.guild;

        if (guild.ownerId !== member.id) {
            const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent('Only the **Server Owner** can setup antinuke.')
                );

            return interactionOrMessage.reply({
                components: [container],
                flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
            });
        }

        let config = await AntinukeConfig.findOne({ where: { guildId: guild.id } });
        if (!config) {
            [config] = await AntinukeConfig.findOrCreate({
                where: { guildId: guild.id },
                defaults: { guildId: guild.id },
            });
        }

        const extraowners = await AntinukeWhitelist.findAll({ where: { guildId: guild.id } });

        return interactionOrMessage.reply({
            ...setupCard({ config, extraowners }),
            flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
        });
    }
};

/**
 * Project: Ultron
 * Author: Ultron
 * Organization: Ultron
 * GitHub: https://github.com/Ultron-dev07
 * License: Custom
 * © 2026 Ultron. All rights reserved.
 */
