// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const { Kazagumo } = require('kazagumo');
const { Connectors } = require('shoukaku');
const config = require('../config');
const musicCard = require('./musicCard');
const { printInfo, printSuccess, printWarn, printError } = require('./consoleLogger');

let manager = null;
let nodeSupervisorTimer = null;
// Shoukaku retries a failed node every few seconds, which floods the console
// during an outage. Log only the first failure per node and stay quiet until
// that node reconnects.
const nodeOutages = new Set();
// Some public nodes answer the WebSocket handshake but refuse REST requests
// (Cloudflare 403) for hosting providers' IPs. Remember those so players are
// created on a node that can actually accept them.
const nodeRestBlockedUntil = new Map();
const NODE_REST_COOLDOWN = 5 * 60 * 1000;

// ws collapses multi-address connection failures into an AggregateError whose
// message is just "AggregateError". Surface the underlying causes instead.
function describeNodeError(error) {
    if (!error) return 'unknown error';
    const causes = Array.isArray(error.errors)
        ? [...new Set(error.errors.map((cause) => cause?.code || cause?.message || String(cause)).filter(Boolean))]
        : [];
    if (causes.length) return `${error.message || 'AggregateError'} (${causes.join(', ')})`;
    return error.message || String(error);
}

function isReady() {
    return Boolean(manager);
}

function getManager() {
    return manager;
}

function getPlayer(guildId) {
    return manager?.getPlayer(guildId);
}

// Connected nodes in config order, with nodes that recently rejected REST
// requests moved to the back.
function getUsableNodes() {
    if (!manager?.shoukaku) return [];
    const nodes = manager.shoukaku.nodes;
    const now = Date.now();
    const connected = [];
    for (const nodeConfig of config.LAVALINK.NODES) {
        const node = nodes.get(nodeConfig.name);
        if (node?.state === 1) connected.push(node);
    }
    return connected.sort(
        (a, b) => (nodeRestBlockedUntil.get(a.name) > now ? 1 : 0) - (nodeRestBlockedUntil.get(b.name) > now ? 1 : 0),
    );
}

function getConnectedNode() {
    return getUsableNodes()[0] || null;
}

// Create a player on the first node that accepts REST requests, so a node
// whose WebSocket is up but whose REST is blocked cannot break voice joins.
async function createPlayerOnHealthyNode(options) {
    const tried = new Set();
    let lastError = null;

    for (let attempt = 0; attempt < 4; attempt++) {
        const node = getUsableNodes().find((candidate) => !tried.has(candidate.name));
        if (!node) break;
        tried.add(node.name);

        try {
            return await manager.createPlayer({ ...options, nodeName: node.name });
        } catch (error) {
            lastError = error;
            const message = error?.message || '';
            if (!/Lavalink server|Rest request failed|No node found|Unexpected server response/i.test(message)) {
                // Voice connection problems will not improve on another node.
                break;
            }
            nodeRestBlockedUntil.set(node.name, Date.now() + NODE_REST_COOLDOWN);
            printWarn(`Lavalink ${node.name} rejected a REST request; trying another node`);
        }
    }

    throw lastError || new Error('No Lavalink node found');
}

async function waitForNode(timeoutMs = 12000) {
    if (getConnectedNode()) return true;
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 250));
        if (getConnectedNode()) return true;
        // Shoukaku drops a node once its retry budget runs out; bring the
        // configured nodes back instead of waiting for the 15s supervisor.
        ensureConfiguredNodes();
    }
    return false;
}

// Shoukaku removes a node after its retry budget is exhausted. Re-add it so a
// temporary Lavalink outage cannot leave music permanently broken.
function ensureConfiguredNodes() {
    if (!manager?.shoukaku?.id) return;
    const nodes = manager.shoukaku.nodes;
    for (const nodeConfig of config.LAVALINK.NODES) {
        const existing = nodes.get(nodeConfig.name);
        if (!existing) {
            manager.shoukaku.addNode(nodeConfig);
        } else if (existing.state === 3) {
            existing.connect().catch(() => {});
        }
    }
}

async function editControlMessage(player, payload) {
    const message = player?.data?.get('controlMessage');
    if (!message || message.deleted) return null;

    try {
        return await message.edit(payload);
    } catch (error) {
        return null;
    }
}

function registerEvents(client) {
    manager.shoukaku.on('ready', async (name) => {
        const recovered = nodeOutages.delete(name);
        printSuccess(`Lavalink node connected — ${name}${recovered ? ' (recovered)' : ''}`);

        const node = manager.shoukaku.nodes.get(name);
        if (!node) return;
        try {
            await node.rest.getLavalinkInfo();
            nodeRestBlockedUntil.delete(name);
        } catch (error) {
            nodeRestBlockedUntil.set(name, Date.now() + NODE_REST_COOLDOWN);
            printWarn(`Lavalink ${name} connected but its REST API is blocked; skipping it for new players`);
        }
    });

    manager.shoukaku.on('error', (name, error) => {
        if (nodeOutages.has(name)) return;
        nodeOutages.add(name);
        printError(`Lavalink ${name} error: ${describeNodeError(error)}`);
    });

    manager.shoukaku.on('close', (name, code, reason) => {
        if (nodeOutages.has(name)) return;
        nodeOutages.add(name);
        printWarn(`Lavalink ${name} disconnected (${code})${reason ? `: ${reason}` : ''}`);
    });

    manager.shoukaku.on('reconnecting', (name, reconnectsLeft) => {
        if (nodeOutages.has(name)) return;
        nodeOutages.add(name);
        printInfo(`Reconnecting to Lavalink ${name} (${reconnectsLeft} attempts left)`);
    });

    manager.on('playerStart', async (player, track) => {
        const requesterId = track?.requester?.id || player.data.get('controlRequester') || null;
        player.data.set('controlRequester', requesterId);

        const updated = await editControlMessage(player, musicCard.nowPlaying(player, requesterId));
        if (updated) return;

        const channel = client.channels.cache.get(player.textId);
        if (!channel?.isTextBased?.() || !channel.send) return;

        try {
            const message = await channel.send(musicCard.nowPlaying(player, requesterId));
            player.data.set('controlMessage', message);
        } catch (error) {
            printError(`Could not send now-playing card: ${error.message}`);
        }
    });

    manager.on('playerEmpty', async (player) => {
        // Keep the voice connection alive when a queue finishes so the bot does
        // not leave the call between songs. Explicit `music leave`/`stop` still
        // disconnects it.
        await editControlMessage(player, musicCard.info('Queue Finished', 'The queue is empty. Add more tracks with `/music play`.'));
        player.data.delete('controlMessage');
        player.data.set('idle', true);
    });

    manager.on('playerClosed', (player, data) => {
        const code = data?.code ?? 'unknown';
        const reason = data?.reason ? `: ${data.reason}` : '';
        printWarn(`Music voice connection closed in guild ${player.guildId} (${code}${reason})`);
        manager.destroyPlayer(player.guildId);
    });

    manager.on('playerException', (player, data) => {
        printError(`Music exception in guild ${player.guildId}: ${data?.exception?.message || 'unknown error'}`);
    });

    manager.on('playerStuck', (player) => {
        printWarn(`Music player stuck in guild ${player.guildId}; skipping`);
        player.skip();
    });
}

function initMusic(client) {
    if (manager) return manager;

    const nodes = config.LAVALINK.NODES;
    if (!nodes.length) {
        printInfo('Music disabled — no Lavalink nodes configured');
        return null;
    }

    manager = new Kazagumo(
        {
            defaultSearchEngine: 'youtube',
            send: (guildId, payload) => {
                const guild = client.guilds.cache.get(guildId);
                if (guild) guild.shard.send(payload);
            },
        },
        new Connectors.DiscordJS(client),
        nodes,
        {
            // New players use the first connected node in config order that
            // is not refusing REST requests.
            nodeResolver: () => getUsableNodes()[0],
            resume: true,
            resumeByLibrary: true,
            moveOnDisconnect: true,
            reconnectTries: 5,
            // Shoukaku expects seconds here, not milliseconds.
            reconnectInterval: 5,
            restTimeout: 10,
            voiceConnectionTimeout: 15,
        }
    );

    registerEvents(client);
    nodeSupervisorTimer = setInterval(ensureConfiguredNodes, 15000);
    if (typeof nodeSupervisorTimer.unref === 'function') nodeSupervisorTimer.unref();
    printSuccess(`Music manager ready — ${nodes.length} Lavalink node(s) configured`);
    return manager;
}

function destroyPlayer(guildId) {
    if (!manager) return false;
    const player = manager.getPlayer(guildId);
    if (!player) return false;
    manager.destroyPlayer(guildId);
    return true;
}

function destroyMusic() {
    if (nodeSupervisorTimer) {
        clearInterval(nodeSupervisorTimer);
        nodeSupervisorTimer = null;
    }
    nodeOutages.clear();
    nodeRestBlockedUntil.clear();
    if (!manager) return;
    for (const guildId of [...manager.players.keys()]) {
        manager.destroyPlayer(guildId);
    }
    manager = null;
}

module.exports = {
    initMusic,
    destroyMusic,
    destroyPlayer,
    isReady,
    getManager,
    getPlayer,
    getConnectedNode,
    createPlayerOnHealthyNode,
    waitForNode,
};
