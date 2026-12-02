// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const {
        ActionRowBuilder,
        ButtonBuilder,
        ButtonStyle,
        ContainerBuilder,
        MessageFlags,
        SeparatorBuilder,
        SeparatorSpacingSize,
        StringSelectMenuBuilder,
        StringSelectMenuOptionBuilder,
        TextDisplayBuilder,
} = require('discord.js');

const emojis = require('../emojis.json');

const ACCENT_COLOR = 0x2B2D31;
const RESPONSE_FLAGS = MessageFlags.IsComponentsV2;

const ANTINUKE_MODULES = [
        { key: 'antiBan', name: 'Anti-Ban', description: 'Prevent mass banning of members' },
        { key: 'antiKick', name: 'Anti-Kick', description: 'Prevent mass kicking of members' },
        { key: 'antiChannelCreate', name: 'Anti-Channel Create', description: 'Prevent mass channel creation' },
        { key: 'antiChannelDelete', name: 'Anti-Channel Delete', description: 'Prevent mass channel deletion' },
        { key: 'antiChannelEdit', name: 'Anti-Channel Edit', description: 'Block unauthorized channel edits, including renames' },
        { key: 'antiRoleCreate', name: 'Anti-Role Create', description: 'Prevent mass role creation' },
        { key: 'antiRoleDelete', name: 'Anti-Role Delete', description: 'Prevent mass role deletion' },
        { key: 'antiRoleUpdate', name: 'Anti-Role Update', description: 'Block dangerous permission grants instantly' },
        { key: 'antiWebhook', name: 'Anti-Webhook', description: 'Prevent unauthorized webhook creation' },
        { key: 'antiBot', name: 'Anti-Bot', description: 'Prevent unauthorized bot additions' },
        { key: 'antiEmoji', name: 'Anti-Emoji', description: 'Prevent emoji creation/deletion/modification' },
        { key: 'antiGuildUpdate', name: 'Anti-Guild Update', description: 'Block unauthorized server edits, including name changes' },
];

function divider() {
        return new SeparatorBuilder()
                .setSpacing(SeparatorSpacingSize.Small)
                .setDivider(true);
}

function finish(container) {
        return {
                components: [container],
                flags: RESPONSE_FLAGS,
                allowedMentions: { parse: [] },
        };
}

function extraownerMentions(extraowners = []) {
        if (!extraowners.length) return 'None';
        return extraowners
                .map((entry) => (entry?.userId ? `<@${entry.userId}>` : 'Unknown'))
                .join(' ');
}

function setupCard({ config, extraowners = [] }) {
        const status = config?.enabled
                ? `${emojis.success} Enabled`
                : `${emojis.cross} Disabled`;
        const enabledCount = ANTINUKE_MODULES.filter(({ key }) => Boolean(config?.[key])).length;

        const container = new ContainerBuilder().setAccentColor(ACCENT_COLOR)
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent('### Antinuke Setup')
                )
                .addSeparatorComponents(divider())
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(
                                'Enhance server security with Antinuke and extra owners.\n\n' +
                                `Current Status: ${status}\n` +
                                `Active Modules: ${enabledCount}/${ANTINUKE_MODULES.length}\n\n` +
                                'Current Extraowners:\n\n' +
                                `${extraownerMentions(extraowners)}\n\n` +
                                'Auto Setup: Quick enable or disable.\n' +
                                'Manual Setup: Choose modules, limits, punishment, auto recovery and logs.\n\n' +
                                'Changes save automatically when a module or step is confirmed.\n\n' +
                                'Both setup methods create two bot-only Administrator roles when saved. ' +
                                'Recovery runs only while Antinuke and Auto Recovery are enabled.'
                        )
                )
                .addActionRowComponents(
                        new ActionRowBuilder().addComponents(
                                new ButtonBuilder()
                                        .setCustomId('antinuke_setup_auto')
                                        .setLabel('Auto Setup')
                                        .setStyle(ButtonStyle.Success),
                                new ButtonBuilder()
                                        .setCustomId('antinuke_setup_manual')
                                        .setLabel('Manual Setup')
                                        .setStyle(ButtonStyle.Primary),
                                new ButtonBuilder()
                                        .setCustomId('antinuke_setup_extraowner')
                                        .setLabel('Extraowner')
                                        .setStyle(ButtonStyle.Secondary),
                                new ButtonBuilder()
                                        .setCustomId('antinuke_setup_close')
                                        .setLabel('Close')
                                        .setStyle(ButtonStyle.Danger)
                        )
                );

        return finish(container);
}

function manualSetupCard(config) {
        const options = ANTINUKE_MODULES.map(({ key, name, description }) =>
                new StringSelectMenuOptionBuilder()
                        .setLabel(name)
                        .setDescription(description)
                        .setValue(key)
                        .setDefault(Boolean(config?.[key]))
        );

        const container = new ContainerBuilder().setAccentColor(ACCENT_COLOR)
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent('# Antinuke Setup\n**Step 1 of 3** - Select Modules')
                )
                .addSeparatorComponents(divider())
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(
                                'Select which protection modules to enable:\n' +
                                'Your selection saves when you press Next.'
                        )
                )
                .addActionRowComponents(
                        new ActionRowBuilder().addComponents(
                                new StringSelectMenuBuilder()
                                        .setCustomId('antinuke_setup_modules')
                                        .setPlaceholder('Select modules to enable')
                                        .setMinValues(0)
                                        .setMaxValues(ANTINUKE_MODULES.length)
                                        .addOptions(options)
                        )
                )
                .addActionRowComponents(
                        new ActionRowBuilder().addComponents(
                                new ButtonBuilder()
                                        .setCustomId('antinuke_setup_next_1')
                                        .setLabel('Next')
                                        .setStyle(ButtonStyle.Primary),
                                new ButtonBuilder()
                                        .setCustomId('antinuke_setup_cancel')
                                        .setLabel('Cancel')
                                        .setStyle(ButtonStyle.Secondary)
                        )
                );

        return finish(container);
}

function closedCard() {
        const container = new ContainerBuilder().setAccentColor(ACCENT_COLOR)
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent('### Setup Closed')
                )
                .addSeparatorComponents(divider())
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent('Antinuke setup has been closed.')
                );

        return finish(container);
}

module.exports = {
        ANTINUKE_MODULES,
        setupCard,
        manualSetupCard,
        closedCard,
};
