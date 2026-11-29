// © Author: Onyx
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

        const container = new ContainerBuilder().setAccentColor(ACCENT_COLOR)
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent('### Antinuke Setup')
                )
                .addSeparatorComponents(divider())
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(
                                'Enhance server security with Antinuke and extra owners.\n\n' +
                                `Current Status: ${status}\n\n` +
                                'Current Extraowners:\n\n' +
                                `${extraownerMentions(extraowners)}\n\n` +
                                'Auto Setup: Quick enable or disable.\n' +
                                'Manual Setup: Choose modules, limits, punishment, auto recovery and logs.\n\n' +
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
        const container = new ContainerBuilder().setAccentColor(ACCENT_COLOR)
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent('# Antinuke Setup\n**Step 1 of 3** - Select Modules')
                )
                .addSeparatorComponents(divider())
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent('Select which protection modules to enable:')
                )
                .addActionRowComponents(
                        new ActionRowBuilder().addComponents(
                                new StringSelectMenuBuilder()
                                        .setCustomId('antinuke_setup_modules')
                                        .setPlaceholder('Select modules to enable')
                                        .setMinValues(0)
                                        .setMaxValues(11)
                                        .addOptions(
                                                new StringSelectMenuOptionBuilder()
                                                        .setLabel('Anti-Ban')
                                                        .setDescription('Prevent mass banning of members')
                                                        .setValue('antiBan')
                                                        .setDefault(config.antiBan),
                                                new StringSelectMenuOptionBuilder()
                                                        .setLabel('Anti-Kick')
                                                        .setDescription('Prevent mass kicking of members')
                                                        .setValue('antiKick')
                                                        .setDefault(config.antiKick),
                                                new StringSelectMenuOptionBuilder()
                                                        .setLabel('Anti-Channel Create')
                                                        .setDescription('Prevent mass channel creation')
                                                        .setValue('antiChannelCreate')
                                                        .setDefault(config.antiChannelCreate),
                                                new StringSelectMenuOptionBuilder()
                                                        .setLabel('Anti-Channel Delete')
                                                        .setDescription('Prevent mass channel deletion')
                                                        .setValue('antiChannelDelete')
                                                        .setDefault(config.antiChannelDelete),
                                                new StringSelectMenuOptionBuilder()
                                                        .setLabel('Anti-Channel Edit')
                                                        .setDescription('Prevent mass channel modifications')
                                                        .setValue('antiChannelEdit')
                                                        .setDefault(config.antiChannelEdit),
                                                new StringSelectMenuOptionBuilder()
                                                        .setLabel('Anti-Role Create')
                                                        .setDescription('Prevent mass role creation')
                                                        .setValue('antiRoleCreate')
                                                        .setDefault(config.antiRoleCreate),
                                                new StringSelectMenuOptionBuilder()
                                                        .setLabel('Anti-Role Delete')
                                                        .setDescription('Prevent mass role deletion')
                                                        .setValue('antiRoleDelete')
                                                        .setDefault(config.antiRoleDelete),
                                                new StringSelectMenuOptionBuilder()
                                                        .setLabel('Anti-Role Update')
                                                        .setDescription('Prevent dangerous permission grants')
                                                        .setValue('antiRoleUpdate')
                                                        .setDefault(config.antiRoleUpdate),
                                                new StringSelectMenuOptionBuilder()
                                                        .setLabel('Anti-Webhook')
                                                        .setDescription('Prevent unauthorized webhook creation')
                                                        .setValue('antiWebhook')
                                                        .setDefault(config.antiWebhook),
                                                new StringSelectMenuOptionBuilder()
                                                        .setLabel('Anti-Bot')
                                                        .setDescription('Prevent unauthorized bot additions')
                                                        .setValue('antiBot')
                                                        .setDefault(config.antiBot),
                                                new StringSelectMenuOptionBuilder()
                                                        .setLabel('Anti-Emoji')
                                                        .setDescription('Prevent emoji creation/deletion/modification')
                                                        .setValue('antiEmoji')
                                                        .setDefault(config.antiEmoji)
                                        )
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
        setupCard,
        manualSetupCard,
        closedCard,
};
