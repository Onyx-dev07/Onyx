// © Author: Onyx
// https://discord.gg/QnWNz2dKCE

const config = require('../config');

let disabled = false;
let unavailable = false;
let warningLogged = false;
let retryTimer = null;
let retryDelayMs = 15000;
const availabilityHandlers = [];

const BASE_RETRY_MS = 15000;
const MAX_RETRY_MS = 60000;

function configuredUrl() {
    return process.env.DATABASE_URL || config.DATABASE_URL || '';
}

function hasConfiguredDatabase() {
    return /^postgres(?:ql)?:\/\//i.test(configuredUrl());
}

function shouldUseSsl(url = configuredUrl()) {
    try {
        const parsed = new URL(url);
        return parsed.searchParams.get('sslmode') === 'require'
            || /neon\.tech|supabase/i.test(parsed.hostname);
    } catch {
        return /sslmode=require|neon\.tech|supabase/i.test(url);
    }
}

function sslOptions(url = configuredUrl()) {
    return shouldUseSsl(url)
        ? { require: true, rejectUnauthorized: false }
        : false;
}

function isConnectionError(error) {
    const message = [
        error?.code || error?.original?.code || '',
        error?.message || error?.original?.message || error || '',
    ].join(' ');
    return /ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENOTFOUND|EHOSTUNREACH|ENETUNREACH|ENETDOWN|EHOSTDOWN|EAI_AGAIN|ECONNABORTED|Connection terminated|connection manager was closed|socket hang up|network is unreachable|timeout exceeded/i.test(message);
}

function isAuthFailure(error) {
    const message = [
        error?.code || error?.original?.code || '',
        error?.message || error?.original?.message || error || '',
    ].join(' ');
    return /ECIRCUITBREAKER|too many authentication failures|password authentication failed|authentication failed|invalid password|Tenant or user not found|role .* does not exist|database .* does not exist/i.test(message);
}

function isDatabaseAvailable() {
    return hasConfiguredDatabase() && !disabled && !unavailable;
}

function notifyAvailability(available) {
    for (const handler of availabilityHandlers) {
        try { handler(available); } catch (_) {}
    }
}

async function probeDatabase() {
    const url = configuredUrl();
    if (!hasConfiguredDatabase() || disabled) return false;

    try {
        const { Client } = require('pg');
        const client = new Client({
            connectionString: url,
            ssl: sslOptions(url),
            connectionTimeoutMillis: 7000,
        });
        await client.connect();
        await client.end();
        return true;
    } catch (_) {
        return false;
    }
}

function markAvailable(source = 'retry') {
    if (disabled || !unavailable) return false;

    unavailable = false;
    retryDelayMs = BASE_RETRY_MS;
    warningLogged = false;
    if (retryTimer) {
        clearTimeout(retryTimer);
        retryTimer = null;
    }
    console.log(`[database] ${source} succeeded — database-backed features re-enabled`);
    notifyAvailability(true);
    return true;
}

function scheduleRetry() {
    if (retryTimer || disabled || !unavailable) return;

    retryTimer = setTimeout(async () => {
        retryTimer = null;
        if (disabled || !unavailable) return;
        const restored = await retryNow();
        if (!restored) {
            retryDelayMs = Math.min(retryDelayMs * 2, MAX_RETRY_MS);
            scheduleRetry();
        }
    }, retryDelayMs);

    if (typeof retryTimer.unref === 'function') retryTimer.unref();
}

async function retryNow() {
    if (!unavailable) return isDatabaseAvailable();
    const restored = await probeDatabase();
    return restored ? markAvailable('reconnect') : false;
}

function connectionFailed(error, source = 'database') {
    if (!hasConfiguredDatabase() || disabled || unavailable) return false;

    unavailable = true;
    if (!warningLogged) {
        warningLogged = true;
        const detail = error?.message ? `: ${error.message}` : '';
        console.error(`[database] ${source} unavailable — retrying automatically${detail}`);
    }
    notifyAvailability(false);
    scheduleRetry();
    return false;
}

function disableDatabase(error, source = 'database') {
    if (disabled) return false;

    disabled = true;
    unavailable = false;
    if (retryTimer) {
        clearTimeout(retryTimer);
        retryTimer = null;
    }
    if (!warningLogged) {
        warningLogged = true;
        const detail = error?.message ? `: ${error.message}` : '';
        console.error(`[database] ${source} unavailable — database-backed features are disabled until restart${detail}`);
    }
    notifyAvailability(false);
    return false;
}

function onAvailabilityChange(handler) {
    if (typeof handler !== 'function') return;
    availabilityHandlers.push(handler);
    try { handler(isDatabaseAvailable()); } catch (_) {}
}

function onUnavailable(handler) {
    if (typeof handler !== 'function') return;
    onAvailabilityChange((available) => {
        if (!available) {
            try { handler(); } catch (_) {}
        }
    });
}

module.exports = {
    configuredUrl,
    hasConfiguredDatabase,
    shouldUseSsl,
    sslOptions,
    isConnectionError,
    isAuthFailure,
    isDatabaseAvailable,
    onAvailabilityChange,
    onUnavailable,
    connectionFailed,
    retryNow,
    disableDatabase,
};
