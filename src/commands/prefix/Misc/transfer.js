// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

module.exports = {
    name: 'transfer',
    description: 'Transfer the current ticket to another staff member',
    async execute(message, args) {
        const subcommand = require('../../hybrid/ticket/subcommands/transfer');
        return subcommand.execute(message, args);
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