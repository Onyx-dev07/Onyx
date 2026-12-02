// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const {
        ActionRowBuilder,
        ButtonBuilder,
        ButtonStyle,
        ContainerBuilder,
        MessageFlags,
        PermissionsBitField,
        SeparatorBuilder,
        SeparatorSpacingSize,
        TextDisplayBuilder,
} = require('discord.js');

const { AFK } = require('../data/models');
const afkCache = require('./afkCache');
const emojis = require('../emojis.json');

const DEFAULT_REASON = 'No reason';
const RESPONSE_FLAGS = MessageFlags.IsPersistent | MessageFlags.IsComponentsV2;
const PENDING_TTL = 5 * 60 * 1000;
const RESTORE_TTL = 30 * 24 * 60 * 60 * 1000;
const AFK_TAG = '{AFK}';
const NICKNAME_LIMIT = 32;
const pendingAfk = new Map();
const pendingNicknameRestore = new Map();

const restoreCleanupTimer = setInterval(() => {
        const now = Date.now();
        for (const [key, entry] of pendingNicknameRestore) {
                if (entry.expiresAt <= now) pendingNicknameRestore.delete(key);
        }
}, 60 * 60 * 1000);
if (typeof restoreCleanupTimer.unref === 'function') restoreCleanupTimer.unref();

function normalizeReason(rawReason) {
        const reason = String(rawReason || '').trim().replace(/\s+/g, ' ');
        return reason || DEFAULT_REASON;
}

function isInvalidReason(reason) {
        if (reason === DEFAULT_REASON) return false;
        return /discord\.gg|gg\//i.test(reason);
}

function divider() {
        return new SeparatorBuilder()
                .setSpacing(SeparatorSpacingSize.Small)
                .setDivider(true);
}

function response(title, body, icon = emojis.white_tick) {
        const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(`### ${icon} ${title}`)
                )
                .addSeparatorComponents(divider())
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(body)
                );

        return { components: [container], flags: RESPONSE_FLAGS };
}

function dmLabel(dm) {
        return dm ? 'Yes' : 'No';
}

function pendingKey(guildId, userId) {
        return `${guildId}:${userId}`;
}

function storePendingAfk(guildId, userId, reason) {
        pendingAfk.set(pendingKey(guildId, userId), {
                reason,
                expiresAt: Date.now() + PENDING_TTL,
        });
}

function takePendingAfk(guildId, userId) {
        const key = pendingKey(guildId, userId);
        const pending = pendingAfk.get(key);

        if (!pending) return null;
        pendingAfk.delete(key);

        if (pending.expiresAt <= Date.now()) return null;
        return pending.reason;
}

function truncateNickname(value) {
        return Array.from(String(value || '')).slice(0, NICKNAME_LIMIT).join('');
}

function buildAfkNickname(originalNickname, username = '') {
        const base = String(originalNickname || username || '').trim();
        if (!base) return AFK_TAG;
        if (base.startsWith(AFK_TAG)) return truncateNickname(base);
        return truncateNickname(`${AFK_TAG} ${base}`);
}

function stripAfkTag(nickname) {
        return String(nickname || '').replace(/^\{AFK\}\s*/, '').trim();
}

function rememberNicknameRestore(guildId, userId, originalNickname) {
        const now = Date.now();
        pendingNicknameRestore.set(`${guildId}:${userId}`, {
                originalNickname: originalNickname ?? null,
                time: now,
                expiresAt: now + RESTORE_TTL,
        });
}

function takeNicknameRestore(guildId, userId) {
        const key = `${guildId}:${userId}`;
        const entry = pendingNicknameRestore.get(key);
        if (!entry) return null;
        pendingNicknameRestore.delete(key);
        if (entry.expiresAt <= Date.now()) return null;
        return entry;
}

async function fetchMember(guild, userId) {
        if (!guild?.members) return null;
        const cached = guild.members.cache?.get(userId);
        if (cached) return cached;
        return await guild.members.fetch?.(userId).catch(() => null) || null;
}

function canChangeNickname(guild, member) {
        if (!guild || !member) return false;
        if (member.id === guild.ownerId) return false;

        const me = guild.members?.me;
        if (!me?.permissions?.has?.(PermissionsBitField.Flags.ManageNicknames)) return false;
        if (member.roles?.highest && me.roles?.highest && member.roles.highest.position >= me.roles.highest.position) {
                return false;
        }
        return true;
}

async function applyAfkNickname(guild, userId, guildId = guild?.id) {
        const member = await fetchMember(guild, userId);
        const originalNickname = member?.nickname ?? null;
        rememberNicknameRestore(guildId, userId, originalNickname);

        if (!canChangeNickname(guild, member)) return { originalNickname, changed: false };

        const afkNickname = buildAfkNickname(originalNickname, member.user?.username || member.displayName);
        if (member.nickname === afkNickname) return { originalNickname, changed: false };

        try {
                await member.setNickname(afkNickname, 'AFK status');
                return { originalNickname, changed: true };
        } catch (error) {
                console.warn(`[AFK] Could not add ${AFK_TAG} to nickname for ${userId}: ${error.message}`);
                return { originalNickname, changed: false };
        }
}

async function restoreAfkNickname(guild, userId, storedOriginalNickname) {
        const member = await fetchMember(guild, userId);
        if (!canChangeNickname(guild, member)) return false;

        const currentNickname = member.nickname || null;
        if (!currentNickname || !currentNickname.startsWith(AFK_TAG)) return false;

        const username = member.user?.username || '';
        let restored = storedOriginalNickname;
        if (restored === undefined || restored === null) {
                const stripped = stripAfkTag(currentNickname);
                restored = stripped && stripped !== username ? stripped : null;
        }
        restored = restored ? truncateNickname(String(restored).trim()) : null;
        if (restored === username) restored = null;
        if (currentNickname === restored) return false;

        try {
                await member.setNickname(restored, 'AFK returned');
                return true;
        } catch (error) {
                console.warn(`[AFK] Could not restore nickname for ${userId}: ${error.message}`);
                return false;
        }
}

function afkDmCustomId(action, guildId, userId) {
        return `afk_dm_${action}_${guildId}_${userId}`;
}

function parseAfkDmCustomId(customId) {
        const match = String(customId || '').match(/^afk_dm_(yes|no)_([^_]+)_([^_]+)$/);
        if (!match) return null;

        return {
                dm: match[1] === 'yes',
                guildId: match[2],
                userId: match[3],
        };
}

function promptResponse({ guildId, userId, reason }) {
        const buttons = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                        .setCustomId(afkDmCustomId('yes', guildId, userId))
                        .setLabel('Yes')
                        .setStyle(ButtonStyle.Success),
                new ButtonBuilder()
                        .setCustomId(afkDmCustomId('no', guildId, userId))
                        .setLabel('No')
                        .setStyle(ButtonStyle.Danger)
        );

        const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(`### ${emojis.white_tick} AFK Setup`)
                )
                .addSeparatorComponents(divider())
                .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(
                                `• Reason: ${reason}\n• DM: Waiting...`
                        )
                )
                .addActionRowComponents(buttons);

        return { components: [container], flags: RESPONSE_FLAGS };
}

function invalidReasonResponse() {
        return response('Invalid Reason', 'No invite links allowed.', emojis.error);
}

function alreadyAfkResponse(afk) {
        const since = Math.round((afk.time || Date.now()) / 1000);
        return response(
                'Already AFK',
                `• Reason: ${afk.reason || DEFAULT_REASON}\n` +
                `• Since: <t:${since}:R>\n` +
                `• DM: ${dmLabel(afk.dm)}`,
                emojis.error
        );
}

function successResponse(reason, dm = true) {
        return response(
                'AFK Set',
                `• Reason: ${reason}\n• DM: ${dmLabel(dm)}`,
                emojis.white_tick
        );
}

async function findAfk(guildId, userId) {
        return AFK.findOne({ where: { guildId, userId } });
}

async function setAfk(guildId, userId, rawReason, dm = true, originalNickname = null) {
        const reason = normalizeReason(rawReason);
        await AFK.create({
                guildId,
                userId,
                reason,
                time: Date.now(),
                dm: Boolean(dm),
                originalNickname: originalNickname ?? null,
        });
        afkCache.clearAfkCaches(guildId, userId);
        return reason;
}

module.exports = {
        DEFAULT_REASON,
        RESPONSE_FLAGS,
        normalizeReason,
        isInvalidReason,
        dmLabel,
        storePendingAfk,
        takePendingAfk,
        afkDmCustomId,
        parseAfkDmCustomId,
        promptResponse,
        invalidReasonResponse,
        alreadyAfkResponse,
        successResponse,
        findAfk,
        setAfk,
        buildAfkNickname,
        stripAfkTag,
        applyAfkNickname,
        restoreAfkNickname,
        takeNicknameRestore,
};
