// © Author: Onyx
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
const DIVIDER_LINE = '───────────────────────';

function divider() {
        return new SeparatorBuilder()
                .setSpacing(SeparatorSpacingSize.Small)
                .setDivider(true);
}

function userMention(value, fallback = 'Unknown') {
        const id = value?.id || value?.user?.id;
        return id ? `<@${id}>` : fallback;
}

function roleMentions(role, fallback = 'Unknown') {
        const roles = Array.isArray(role) ? role : [role];
        const mentions = roles.map((entry) => roleMention(entry, fallback));
        return mentions.length ? mentions.join(' ') : fallback;
}

function roleMention(role, fallback = 'Unknown') {
        return role?.id ? `<@&${role.id}>` : fallback;
}

function actorName(actor) {
        return actor?.username || actor?.tag || userMention(actor);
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

function given({ member, role, actor, count }) {
        const total = Number.isFinite(Number(count)) && Number(count) > 0
                ? Number(count)
                : (Array.isArray(role) ? role.length : 1);

        return card({
                title: 'Roles Given',
                icon: emojis.nickSuccess,
                color: SUCCESS_COLOR,
                body: `${DIVIDER_LINE}\n` +
                      `• ${emojis.nickUser} **Member:** ${userMention(member)}\n` +
                      `   ${emojis.nickRight} **Given (${total}):** ${roleMentions(role)}`,
                footer: `${DIVIDER_LINE}\n-# Updated by ${actorName(actor)}`,
        });
}

function taken({ member, role, actor, count }) {
        const total = Number.isFinite(Number(count)) && Number(count) > 0
                ? Number(count)
                : (Array.isArray(role) ? role.length : 1);

        return card({
                title: 'Role Taken',
                icon: emojis.nickSuccess,
                color: SUCCESS_COLOR,
                body: `${DIVIDER_LINE}\n` +
                      `• ${emojis.nickUser} **Member:** ${userMention(member)}\n` +
                      `   ${emojis.nickRight} **Taken (${total}):** ${roleMentions(role)}`,
                footer: `${DIVIDER_LINE}\n-# Updated by ${actorName(actor)}`,
        });
}

function alreadyHas({ member, role }) {
        return card({
                title: 'No Roles Given',
                icon: emojis.nickError,
                color: ERROR_COLOR,
                body: `${DIVIDER_LINE}\n` +
                      `• ${emojis.nickUser} **Member:** ${userMention(member)}\n` +
                      `   ${emojis.roleInfo} ${roleMentions(role)} — Already has this role.`,
        });
}

function doesNotHave({ member, role }) {
        return card({
                title: 'No Role Taken',
                icon: emojis.nickError,
                color: ERROR_COLOR,
                body: `${DIVIDER_LINE}\n` +
                      `• ${emojis.nickUser} **Member:** ${userMention(member)}\n` +
                      `   ${emojis.roleInfo} ${roleMentions(role)} — Doesn't have this role.`,
        });
}

function error(title, text) {
        return card({
                title,
                icon: emojis.nickError,
                color: ERROR_COLOR,
                body: `${DIVIDER_LINE}\n${text}`,
        });
}

module.exports = {
        given,
        taken,
        alreadyHas,
        doesNotHave,
        error,
        withFlags,
};
