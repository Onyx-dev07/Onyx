// © Author: Ultron
// https://discord.gg/QnWNz2dKCE



module.exports = {
    name: 'tracking',
    description: 'Show tracking commands',
    aliases: [],
    async execute(message, args) {
        if (!args || !args.length) {
            return require('../../lib/helpMenu').sendHelp('tracking', message);
        }
        return require('../../lib/helpMenu').sendHelp('tracking', message);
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