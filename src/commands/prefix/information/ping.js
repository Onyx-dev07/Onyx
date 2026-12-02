// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const { buildPingCard } = require('../../../lib/pingCard');

module.exports = {
    name: 'ping',
    description: 'Check the bot\'s latency and service health',

    async execute(message) {
        const sent = await message.reply({ content: 'Pinging...', fetchReply: true });

        const roundtripMs = Date.now() - sent.createdTimestamp;
        const reply = await buildPingCard(message.client, roundtripMs);

        await sent.edit({ content: null, ...reply });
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
