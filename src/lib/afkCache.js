// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const CACHE_TTL = 30000;

const authorCache = new Map();
const mentionCache = new Map();

function key(guildId, userId) {
        return `${guildId}:${userId}`;
}

function get(cache, cacheKey) {
        const entry = cache.get(cacheKey);
        if (entry && Date.now() - entry.ts < CACHE_TTL) return entry.val;
        return undefined;
}

function set(cache, cacheKey, val) {
        cache.set(cacheKey, { val, ts: Date.now() });
}

function cleanup(cache) {
        const now = Date.now();
        for (const [cacheKey, entry] of cache) {
                if (now - entry.ts >= CACHE_TTL) cache.delete(cacheKey);
        }
}

const cleanupTimer = setInterval(() => {
        cleanup(authorCache);
        cleanup(mentionCache);
}, 60000);
if (typeof cleanupTimer.unref === 'function') cleanupTimer.unref();

module.exports = {
        CACHE_TTL,
        getAfkAuthor: (guildId, userId) => get(authorCache, key(guildId, userId)),
        setAfkAuthor: (guildId, userId, val) => set(authorCache, key(guildId, userId), val),
        getAfkMention: (guildId, userId) => get(mentionCache, key(guildId, userId)),
        setAfkMention: (guildId, userId, val) => set(mentionCache, key(guildId, userId), val),
        clearAfkCaches: (guildId, userId) => {
                const cacheKey = key(guildId, userId);
                authorCache.delete(cacheKey);
                mentionCache.delete(cacheKey);
        },
};
