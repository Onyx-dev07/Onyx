// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const {
        ContainerBuilder,
        MessageFlags,
        SeparatorBuilder,
        SeparatorSpacingSize,
        TextDisplayBuilder,
} = require('discord.js');

const emojis = require('../emojis.json');

const SUCCESS_COLOR = 0x2ECC71;
const ERROR_COLOR = 0xE74C3C;

function divider() {
        return new SeparatorBuilder()
                .setSpacing(SeparatorSpacingSize.Small)
                .setDivider(true);
}

function channelMention(channel, fallback = 'Unknown') {
        return channel?.id ? `<#${channel.id}>` : fallback;
}

function moderatorName(moderator) {
        if (moderator?.username) return moderator.username;
        if (moderator?.tag) return moderator.tag;
        const id = moderator?.id || moderator?.user?.id;
        return id ? `<@${id}>` : 'Unknown';
}

function withFlags(payload, ephemeral) {
        if (!ephemeral) return payload;
        return { ...payload, flags: payload.flags | MessageFlags.Ephemeral };
}

function card({ title, icon, body, footer, color }) {
        const container = new ContainerBuilder().setAccentColor(color)
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(`### ${icon} ${title}`)
                )
                .addSeparatorComponents(divider())
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(body)
                );

        if (footer) {
                container.addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(footer)
                );
        }

        return {
                components: [container],
                flags: MessageFlags.IsComponentsV2,
                allowedMentions: { parse: [] },
        };
}

function locked({ channel, moderator }) {
        return card({
                title: 'Channel Locked',
                icon: emojis.channelLocked,
                color: SUCCESS_COLOR,
                body: `• ${emojis.serverChannels} **Channel:** ${channelMention(channel)}\n` +
                      `   ${emojis.nickRight} **Status:** Locked for @everyone`,
                footer: `-# Updated by ${moderatorName(moderator)}`,
        });
}

function unlocked({ channel, moderator }) {
        return card({
                title: 'Channel Unlocked',
                icon: emojis.channelUnlocked,
                color: SUCCESS_COLOR,
                body: `• ${emojis.serverChannels} **Channel:** ${channelMention(channel)}\n` +
                      `   ${emojis.nickRight} **Status:** Unlocked for @everyone`,
                footer: `-# Updated by ${moderatorName(moderator)}`,
        });
}

function error(title, text) {
        return card({
                title,
                icon: emojis.nickError,
                color: ERROR_COLOR,
                body: text,
        });
}

module.exports = {
        locked,
        unlocked,
        error,
        withFlags,
};
