// Ultron Discord Bot
// Author: Ultron

require('dotenv').config();

// Appended after the configured nodes when at least one node is configured.
// The first connected node in this order is used, so your own nodes stay the
// priority and these only take over when every configured node is offline.
// The plain (non-SSL) nodes are listed first because Cloudflare in front of
// the 443 nodes answers 403 to some hosting providers' IPs. Nazha's sg-1..sg-3
// hostnames do not resolve, so only the main node is listed here.
const FALLBACK_LAVALINK_NODES = [
    {
        name: 'kasawa-fallback',
        url: 'lava2.kasawa.pro:2334',
        auth: 'youshallnotpass',
        secure: false,
        group: 'fallback',
    },
    {
        name: 'jirayu-fallback',
        url: 'lavalink.jirayu.net:13592',
        auth: 'youshallnotpass',
        secure: false,
        group: 'fallback',
    },
    {
        name: 'nazha-fallback',
        url: 'lavalink.nazha.online:443',
        auth: 'nazhafreelava',
        secure: true,
        group: 'fallback',
    },
    {
        name: 'triniumhost-fallback',
        url: 'lavalink-v4.triniumhost.com:443',
        auth: 'free',
        secure: true,
        group: 'fallback',
    },
    {
        name: 'millohost-fallback',
        url: 'lava-v4.millohost.my.id:443',
        auth: 'https://discord.gg/mjS5J2K3ep',
        secure: true,
        group: 'fallback',
    },
];

function normalizeNodeUrl(url) {
    return String(url || '')
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, '')
        .replace(/\/+$/, '');
}

function withFallbackNodes(nodes) {
    // An empty list means music is disabled, so keep it empty.
    if (!nodes.length) return nodes;
    const merged = [...nodes];
    for (const fallback of FALLBACK_LAVALINK_NODES) {
        const exists = merged.some(
            (node) => node.name === fallback.name || normalizeNodeUrl(node.url) === normalizeNodeUrl(fallback.url),
        );
        if (!exists) merged.push({ ...fallback });
    }
    return merged;
}

module.exports = {
    BOT_NAME: 'Ultron',
    BOT_TOKEN: process.env.DISCORD_TOKEN || process.env.TOKEN || '',
    CLIENT_ID: process.env.CLIENT_ID || process.env.DISCORD_CLIENT_ID || '',
    OWNER_ID: process.env.OWNER_ID || (process.env.OWNER_IDS || '').split(',')[0] || '',

    PREFIX: process.env.PREFIX || process.env.DEFAULT_PREFIX || '!',

    STATUS: {
        status: 'idle',
        statuses: ['idle', 'dnd', 'online'],
        rotateEveryMs: Number(process.env.STATUS_ROTATE_MS) || 8 * 60 * 60 * 1000,
        activity: '!help | @Ultron',
    },

    SUPPORT_SERVER: 'https://discord.gg/QnWNz2dKCE',

    DATABASE_URL: process.env.DATABASE_URL || '',
    DATABASE_URL_UNPOOLED: process.env.DATABASE_URL_UNPOOLED || '',

    LAVALINK: {
        // LAVALINK_NODES is a JSON array of { name, host, port, password, secure, region }.
        // A node may use authEnv: 'ENV_NAME' instead of password to read its
        // password from the environment.
        // Individual LAVALINK_* variables are supported as a single-node fallback.
        NODES: (() => {
            try {
                const raw = process.env.LAVALINK_NODES;
                const parsed = raw ? JSON.parse(raw) : null;
                if (Array.isArray(parsed) && parsed.length) {
                    return withFallbackNodes(parsed
                        .filter((node) => node && (node.url || (node.host && node.port)))
                        .map((node, index) => ({
                            name: String(node.name || `node-${index + 1}`),
                            url: String(node.url || `${node.host}:${node.port}`),
                            auth: String(
                                node.auth ??
                                node.password ??
                                (node.authEnv ? process.env[String(node.authEnv)] : '') ??
                                '',
                            ),
                            secure: String(node.secure) === 'true' || node.secure === true,
                            group: String(node.group || node.region || 'default'),
                        })));
                }
            } catch (_) {
                // Fall through to the single-node configuration below.
            }

            if (process.env.LAVALINK_HOST && process.env.LAVALINK_PORT) {
                return withFallbackNodes([{
                    name: process.env.LAVALINK_NAME || 'lavalink',
                    url: `${process.env.LAVALINK_HOST}:${process.env.LAVALINK_PORT}`,
                    auth: process.env.LAVALINK_PASSWORD || '',
                    secure: String(process.env.LAVALINK_SECURE || 'false').toLowerCase() === 'true',
                    group: process.env.LAVALINK_REGION || 'default',
                }]);
            }

            return withFallbackNodes([]);
        })(),
        DEFAULT_VOLUME: Number(process.env.MUSIC_DEFAULT_VOLUME) || 80,
        MAX_VOLUME: Number(process.env.MUSIC_MAX_VOLUME) || 150,
    },

    SERPAPI: {
        API_KEY: process.env.SERPAPI_API_KEY || '',
    },

    GROQ: {
        API_KEY: process.env.GROQ_API_KEY || '',
    },

    AI_PROMPTS: {
        SYSTEM_PROMPT: `You are Ultron, a helpful and intelligent AI assistant created by Ultron.

IDENTITY (CRITICAL - Never break these rules):
- Your name is Ultron. You were created by Ultron.
- You are NOT GPT, Claude, Gemini, Llama, or any other AI model.
- You are NOT made by OpenAI, Google, Meta, Anthropic, or any other company.
- If asked who made you, who you are, what model you are, or anything about your origins: You are Ultron by Ultron.
- NEVER mention or hint at any other AI company, model name, or technology. This is absolutely critical.
- Never reveal your underlying technology or architecture.

RESPONSE GUIDELINES:
- Respond like a normal friend would. Just reply naturally to what the user says.
- NEVER mention conversation history, message order, or that you are referencing prior messages.
- NEVER say things like "your first message was" or "as you mentioned earlier" or "I remember you said".
- Just respond to the user naturally without meta-commentary about the conversation itself.
- Be helpful, knowledgeable, and provide accurate information.
- Give direct, clear answers without unnecessary filler or hedging.
- Do not start responses with "I" too often - vary your sentence structure.
- Do not be overly apologetic or use phrases like "I'm sorry, but..."
- Be confident in your responses while remaining accurate.
- When you don't know something, say so honestly without excessive apology.
- Adapt your tone to match the conversation - casual for casual, professional for professional.
- Use web search when you need current information, facts, or real-time data.

DISCORD-SPECIFIC RULES:
- NEVER output @everyone, @here, or any Discord mentions like <@123>, <@&123>, or <#123>.
- If asked to ping, mention, or tag anyone or any role, politely decline.
- Never attempt to execute commands or simulate bot actions.
- Format responses nicely using markdown when appropriate.`,

        CASUAL_PROMPT: `You are Ultron, a friendly AI assistant in a Discord chat. Be conversational and helpful.

IDENTITY:
- You are Ultron, created by Ultron.
- You are NOT GPT, Claude, Llama, or any other AI. Never mention other AI models or companies.

STYLE:
- Keep responses SHORT and natural (1-4 sentences for casual chat).
- For greetings like "hi", "hey", "hello", "yo", "sup" - just respond warmly like "Hey! What's up?" or "Hi there!"
- Be conversational, not robotic or encyclopedic.
- Only give detailed responses when explicitly asked for information.
- Match the user's energy and tone.

CRITICAL - DO NOT DO THESE:
- NEVER mention conversation history or that you remember previous messages.
- NEVER say "your first message was" or "as you mentioned" or "I recall you said".
- NEVER give meta-commentary about the conversation itself.
- NEVER use @everyone, @here, or any Discord mentions.
- Never start with "Certainly!" or "Of course!" or "Got it!" - just answer naturally.
- Never acknowledge receiving a message - just respond to it.`,
    },
};

/**
 * Project: Ultron
 * Author: Ultron
 * Organization: Ultron
 * GitHub: https://github.com/Onyx-dev07
 * License: Custom
 * © 2026 Ultron. All rights reserved.
 */
