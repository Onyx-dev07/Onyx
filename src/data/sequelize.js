const { Sequelize } = require('sequelize');
const dbStatus = require('./dbStatus');

const configuredUrl = dbStatus.configuredUrl();
const hasDatabase = dbStatus.hasConfiguredDatabase();
const DATABASE_URL = hasDatabase
    ? configuredUrl
    : 'postgres://postgres:postgres@127.0.0.1:5432/ultron';

const sequelize = new Sequelize(DATABASE_URL, {
    dialect: 'postgres',
    logging: false,
    define: {
        timestamps: true,
    },
    pool: {
        max: Number(process.env.SEQUELIZE_POOL_MAX) || 4,
        min: 0,
        acquire: 15000,
        idle: 10000
    },
    dialectOptions: {
        connectTimeout: 15000,
        connectionTimeoutMillis: 15000,
        ssl: dbStatus.sslOptions(DATABASE_URL),
    },
    retry: {
        max: 1,
        match: [
            /SequelizeConnectionError/,
            /SequelizeConnectionRefusedError/,
            /SequelizeHostNotFoundError/,
            /SequelizeHostNotReachableError/,
            /SequelizeInvalidConnectionError/,
            /SequelizeConnectionTimedOutError/,
            /ECONNRESET/,
            /ECONNREFUSED/,
        ],
    }
});

const originalQuery = sequelize.query.bind(sequelize);

sequelize.query = async function safeQuery(sql, options = {}) {
    if (!dbStatus.isDatabaseAvailable()) {
        if (options.type === 'COUNT' || /\bcount\s*\(/i.test(sql)) return [{ count: 0 }];
        return [];
    }

    try {
        return await originalQuery(sql, options);
    } catch (error) {
        if (dbStatus.isAuthFailure(error)) {
            dbStatus.disableDatabase(error, 'Sequelize authentication');
            return [];
        }
        if (dbStatus.isConnectionError(error)) {
            dbStatus.connectionFailed(error, 'Sequelize');
            return [];
        }
        throw error;
    }
};

module.exports = sequelize;

/**
 * Project: Ultron
 * Author: Ultron
 * Organization: Ultron
 * GitHub: https://github.com/Ultron-dev07
 * License: Custom
 * © 2026 Ultron. All rights reserved.
 */
