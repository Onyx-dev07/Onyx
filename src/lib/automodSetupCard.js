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
const TICK_EMOJI = emojis.success;
const CROSS_EMOJI = emojis.error;

const AUTOMOD_MODULES = [
        { key: 'antiSpam', name: 'Anti Spam' },
        { key: 'antiCaps', name: 'Anti Caps' },
        { key: 'antiLink', name: 'Anti Link' },
        { key: 'antiInvite', name: 'Anti Invites' },
        { key: 'antiMassMention', name: 'Anti Mass Mention' },
        { key: 'antiEmojiSpam', name: 'Anti Emoji Spam' },
        { key: 'antiNSFWLink', name: 'Anti NSFW Link' },
        { key: 'antiAttachmentSpam', name: 'Anti Attachment Spam' },
        { key: 'antiZalgoSpam', name: 'Anti Zalgo Spam' },
        { key: 'similarMessageSpam', name: 'Similar Message Spam' },
        { key: 'characterLimitSpam', name: 'Character Limit Spam' },
        { key: 'newLineSpam', name: 'New Line Spam' },
        { key: 'antiBadWords', name: 'Anti Bad Words' },
        { key: 'imageModeration', name: 'Image Moderation' },
        { key: 'antiPing', name: 'Anti Ping' },
];

function divider() {
        return new SeparatorBuilder()
                .setSpacing(SeparatorSpacingSize.Small)
                .setDivider(true);
}

function finish(container) {
        return {
                components: [container],
                flags: MessageFlags.IsComponentsV2,
                allowedMentions: { parse: [] },
        };
}

function moduleOptions(config) {
        return AUTOMOD_MODULES.map(({ key, name }) =>
                new StringSelectMenuOptionBuilder()
                        .setLabel(name)
                        .setValue(key)
                        .setDefault(Boolean(config?.[key]))
        );
}

function moduleUpdateData(selectedModules = []) {
        const selected = new Set(selectedModules);
        const data = {};
        for (const { key } of AUTOMOD_MODULES) data[key] = selected.has(key);
        return data;
}

function automodSetupCard(config) {
        const enabledCount = AUTOMOD_MODULES.filter(({ key }) => Boolean(config?.[key])).length;
        const status = config?.enabled
                ? `${TICK_EMOJI} Enabled`
                : `${CROSS_EMOJI} Disabled`;

        const statusLines = AUTOMOD_MODULES.map(({ key, name }) => {
                const icon = config?.[key] ? TICK_EMOJI : CROSS_EMOJI;
                return `${icon} : ${name}`;
        }).join('\n');

        const container = new ContainerBuilder().setAccentColor(ACCENT_COLOR)
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent('### Automod Setup')
                )
                .addSeparatorComponents(divider())
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(
                                `Status: ${status}\n` +
                                `Active Modules: ${enabledCount}/${AUTOMOD_MODULES.length}\n\n` +
                                'Automatically filters spam, links, mentions, and other unwanted content.\n' +
                                'Changes save as soon as you select a module or press a button.'
                        )
                )
                .addSeparatorComponents(divider())
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(statusLines)
                )
                .addSeparatorComponents(divider())
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent('Select which protection modules to enable:')
                )
                .addActionRowComponents(
                        new ActionRowBuilder().addComponents(
                                new StringSelectMenuBuilder()
                                        .setCustomId('automod_setup_modules')
                                        .setPlaceholder('Select events to enable')
                                        .setMinValues(0)
                                        .setMaxValues(AUTOMOD_MODULES.length)
                                        .addOptions(moduleOptions(config))
                        )
                )
                .addActionRowComponents(
                        new ActionRowBuilder().addComponents(
                                new ButtonBuilder()
                                        .setCustomId('automod_setup_next_1')
                                        .setLabel('Enable for All Events')
                                        .setStyle(ButtonStyle.Success),
                                new ButtonBuilder()
                                        .setCustomId('automod_setup_cancel')
                                        .setLabel('Cancel')
                                        .setStyle(ButtonStyle.Secondary)
                        )
                );

        return finish(container);
}

function editModulesCard(config) {
        const enabledCount = AUTOMOD_MODULES.filter(({ key }) => Boolean(config?.[key])).length;

        const container = new ContainerBuilder().setAccentColor(ACCENT_COLOR)
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent('### Edit Modules')
                )
                .addSeparatorComponents(divider())
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(
                                `Active Modules: ${enabledCount}/${AUTOMOD_MODULES.length}\n\n` +
                                'Selections save automatically when you press Done.'
                        )
                )
                .addSeparatorComponents(divider())
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent('Select which protection modules to enable:')
                )
                .addActionRowComponents(
                        new ActionRowBuilder().addComponents(
                                new StringSelectMenuBuilder()
                                        .setCustomId('automod_edit_modules_select')
                                        .setPlaceholder('Select events to enable')
                                        .setMinValues(0)
                                        .setMaxValues(AUTOMOD_MODULES.length)
                                        .addOptions(moduleOptions(config))
                        )
                )
                .addActionRowComponents(
                        new ActionRowBuilder().addComponents(
                                new ButtonBuilder()
                                        .setCustomId('automod_edit_done')
                                        .setLabel('Done')
                                        .setStyle(ButtonStyle.Success)
                        )
                );

        return finish(container);
}

function closedCard() {
        const container = new ContainerBuilder().setAccentColor(ACCENT_COLOR)
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent('### Automod Setup Closed')
                )
                .addSeparatorComponents(divider())
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent('Setup closed. Your current module selection was saved.')
                );

        return finish(container);
}

module.exports = {
        AUTOMOD_MODULES,
        automodSetupCard,
        closedCard,
        editModulesCard,
        moduleUpdateData,
};
