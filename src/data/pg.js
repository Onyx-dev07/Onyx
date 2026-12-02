const { Pool } = require('pg');
const dbStatus = require('./dbStatus');

const configuredUrl = dbStatus.configuredUrl();
const hasDatabase = dbStatus.hasConfiguredDatabase();
const connectionString = hasDatabase
    ? configuredUrl
    : 'postgres://postgres:postgres@127.0.0.1:5432/ultron';

const realPool = hasDatabase
    ? new Pool({
        connectionString,
        ssl: dbStatus.sslOptions(connectionString),
        max: Number(process.env.PG_POOL_MAX) || 4,
        idleTimeoutMillis: 10000,
        connectionTimeoutMillis: 15000
    })
    : null;

const emptyResult = () => ({ rows: [], rowCount: 0 });

// Used by the reconnect probe. It bypasses the availability gate but still
// goes through the shared pool, so retries cannot exceed the pool limit.
const rawQuery = async (text, params) => {
    if (!realPool) throw new Error('No database pool configured');
    return realPool.query(text, params);
};

const query = async (text, params) => {
    if (!dbStatus.isDatabaseAvailable() || !realPool) return emptyResult();
    try {
        return await realPool.query(text, params);
    } catch (error) {
        if (dbStatus.isAuthFailure(error)) {
            dbStatus.disableDatabase(error, 'PostgreSQL authentication');
            return emptyResult();
        }
        if (dbStatus.isConnectionError(error)) {
            dbStatus.connectionFailed(error, 'PostgreSQL');
            return emptyResult();
        }
        throw error;
    }
};

const getOne = async (text, params) => {
    const res = await query(text, params);
    return res.rows[0] || null;
};

const getAll = async (text, params) => {
    const res = await query(text, params);
    return res.rows;
};

const run = async (text, params) => {
    const res = await query(text, params);
    return { changes: res.rowCount };
};

const pool = {
    query,
    on(event, handler) {
        if (realPool) realPool.on(event, handler);
        return pool;
    },
    async end() {
        if (realPool) await realPool.end().catch(() => {});
    },
    get totalCount() { return realPool ? realPool.totalCount : 0; },
    get idleCount() { return realPool ? realPool.idleCount : 0; },
    get waitingCount() { return realPool ? realPool.waitingCount : 0; },
};

pool.on('error', (err) => {
    if (dbStatus.isAuthFailure(err)) dbStatus.disableDatabase(err, 'PostgreSQL authentication');
    else dbStatus.connectionFailed(err, 'PostgreSQL idle client');
});

module.exports = { pool, rawQuery, query, getOne, getAll, run };

/**
 * Project: Ultron
 * Author: Ultron
 * Organization: Ultron
 * GitHub: https://github.com/Ultron-dev07
 * License: Custom
 * © 2026 Ultron. All rights reserved.
 */
