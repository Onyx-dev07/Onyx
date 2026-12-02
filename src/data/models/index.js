// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

/**
 * Database Models Index
 * Initializes all models and sets up associations
 */

const sequelize = require('../sequelize');
const dbStatus = require('../dbStatus');
const NoPrefix = require('./NoPrefix');
const AFK = require('./AFK');
const J2CConfig = require('./J2CConfig');
const TempChannel = require('./TempChannel');
const Todo = require('./Todo');
const GuildPrefix = require('./GuildPrefix');
const Blacklist = require('./Blacklist');
const LoggingConfig = require('./LoggingConfig');
const WelcomeConfig = require('./WelcomeConfig');
const FarewellConfig = require('./FarewellConfig');
const Profile = require('./Profile');
const AutoReact = require('./AutoReact');
const AntinukeConfig = require('./AntinukeConfig');
const AntinukeWhitelist = require('./AntinukeWhitelist');
const AutomodConfig = require('./AutomodConfig');
const AutomodWhitelist = require('./AutomodWhitelist');
const GuildConfig = require('./GuildConfig');
const ModLog = require('./ModLog');
const Favorite = require('./Favorite');
const Playlist = require('./Playlist');
const PlaylistTrack = require('./PlaylistTrack');
const Giveaway = require('./Giveaway');
const GiveawayEntry = require('./GiveawayEntry');
const ReactionRoles = require('./ReactionRoles');
const TicketConfig = require('./TicketConfig');
const TicketCategory = require('./TicketCategory');
const Ticket = require('./Ticket');


// Initialize all models
NoPrefix.init(sequelize);
AFK.init(sequelize);
J2CConfig.init(sequelize);
TempChannel.init(sequelize);
Todo.init(sequelize);
GuildPrefix.init(sequelize);
Blacklist.init(sequelize);
LoggingConfig.init(sequelize);
WelcomeConfig.init(sequelize);
FarewellConfig.init(sequelize);
Profile.init(sequelize);
AutoReact.init(sequelize);
AntinukeConfig.init(sequelize);
AntinukeWhitelist.init(sequelize);
AutomodConfig.init(sequelize);
AutomodWhitelist.init(sequelize);
GuildConfig.init(sequelize);
ModLog.init(sequelize);
Favorite.init(sequelize);
Playlist.init(sequelize);
PlaylistTrack.init(sequelize);
Giveaway.init(sequelize);
GiveawayEntry.init(sequelize);
TicketConfig.init(sequelize);
TicketCategory.init(sequelize);
Ticket.init(sequelize);

const models = {
    NoPrefix,
    AFK,
    J2CConfig,
    TempChannel,
    Todo,
    GuildPrefix,
    Blacklist,
    LoggingConfig,
    WelcomeConfig,
    FarewellConfig,
    Profile,
    AutoReact,
    AntinukeConfig,
    AntinukeWhitelist,
    AutomodConfig,
    AutomodWhitelist,
    GuildConfig,
    ModLog,
    Favorite,
    Playlist,
    PlaylistTrack,
    Giveaway,
    GiveawayEntry,
    ReactionRoles,
    TicketConfig,
    TicketCategory,
    Ticket,
    sequelize
};

Object.values(models).forEach(model => {
    if (model.associate && typeof model.associate === 'function') {
        model.associate(models);
    }
});

async function safeAddIndex(qi, table, fields, options = {}) {
    try {
        await qi.addIndex(table, fields, options);
    } catch (e) {
        const msg = e.message || '';
        if (msg.includes('already exists') || e.original?.code === '42P07' || e.original?.code === '42701') return;
        throw e;
    }
}

const syncDatabase = async () => {
    if (!dbStatus.isDatabaseAvailable()) return false;

    try {
        await sequelize.sync();
    } catch (error) {
        const message = error?.message || '';
        if (/already exists|duplicate key|42P07|42710/i.test(message)) {
            // Schema already exists; continue with the compatibility checks below.
        } else if (dbStatus.isAuthFailure(error)) {
            dbStatus.disableDatabase(error, 'database authentication');
            return false;
        } else if (dbStatus.isConnectionError(error)) {
            dbStatus.connectionFailed(error, 'database sync');
            return false;
        } else {
            throw error;
        }
    }

    const qi = sequelize.getQueryInterface();

    try {
        const ticketConfigCols = await qi.describeTable('ticket_config').catch(() => null);
        if (ticketConfigCols && !ticketConfigCols.additionalRoleIds) {
            await qi.addColumn('ticket_config', 'additionalRoleIds', {
                type: require('sequelize').DataTypes.TEXT,
                allowNull: true,
                defaultValue: '[]'
            });
        }
        if (ticketConfigCols && !ticketConfigCols.panelMessageId) {
            await qi.addColumn('ticket_config', 'panelMessageId', {
                type: require('sequelize').DataTypes.STRING,
                allowNull: true
            });
        }

        const automodCols = await qi.describeTable('automod_config').catch(() => null);
        if (automodCols) {
            const newAutomodModules = [
                'antiEmojiSpam',
                'antiNSFWLink',
                'antiAttachmentSpam',
                'antiZalgoSpam',
                'similarMessageSpam',
                'characterLimitSpam',
                'newLineSpam',
                'imageModeration',
            ];

            for (const column of newAutomodModules) {
                if (!automodCols[column]) {
                    await qi.addColumn('automod_config', column, {
                        type: require('sequelize').DataTypes.BOOLEAN,
                        allowNull: false,
                        defaultValue: false,
                    });
                }
            }
        }

        const afkCols = await qi.describeTable('afk').catch(() => null);
        if (afkCols && !afkCols.originalNickname) {
            await qi.addColumn('afk', 'originalNickname', {
                type: require('sequelize').DataTypes.STRING,
                allowNull: true,
            });
        }

        await Promise.all([
            safeAddIndex(qi, 'giveaways',       ['ended', 'endTime'],          { name: 'giveaways_ended_endtime' }),
            safeAddIndex(qi, 'giveaways',       ['guildId'],                   { name: 'giveaways_guild_id' }),
            safeAddIndex(qi, 'giveaway_entries',['giveawayId'],                { name: 'giveaway_entries_giveaway_id' }),
            safeAddIndex(qi, 'giveaway_entries',['giveawayId', 'userId'],      { name: 'giveaway_entries_giveaway_user', unique: true }),
            safeAddIndex(qi, 'auto_react',      ['guildId'],                   { name: 'auto_react_guild_id' }),
            safeAddIndex(qi, 'ticket_categories',['guildId'],                  { name: 'ticket_categories_guild_id' }),
            safeAddIndex(qi, 'ticket_categories',['guildId', 'categoryName'],  { name: 'ticket_categories_guild_category' }),
        ]);

        return true;
    } catch (error) {
        if (dbStatus.isAuthFailure(error)) {
            dbStatus.disableDatabase(error, 'database authentication');
            return false;
        }
        if (dbStatus.isConnectionError(error)) {
            dbStatus.connectionFailed(error, 'database migration');
            return false;
        }
        throw error;
    }
};

const dbReady = Promise.race([
    syncDatabase(),
    new Promise((resolve) => setTimeout(() => resolve(false), 30000)),
]).catch((err) => {
    if (!dbStatus.isDatabaseAvailable()) return false;
    console.error('Database sync error:', err.message);
    return false;
});

let fallbacksApplied = false;
const originalMethods = new Map();

function rememberMethod(target, name) {
    if (!target || typeof target[name] !== 'function') return;
    let saved = originalMethods.get(target);
    if (!saved) {
        saved = new Map();
        originalMethods.set(target, saved);
    }
    if (!saved.has(name)) saved.set(name, target[name]);
}

function fakeInstance(values = {}) {
    const instance = {
        ...values,
        dataValues: { ...values },
        isNewRecord: false,
        save: async () => instance,
        reload: async () => instance,
        update: async (updates = {}) => {
            Object.assign(instance, updates, instance.dataValues);
            Object.assign(instance.dataValues, updates);
            return instance;
        },
        destroy: async () => instance,
        increment: async () => instance,
        decrement: async () => instance,
    };
    return instance;
}

function applyDatabaseFallbacks() {
    if (fallbacksApplied) return;
    fallbacksApplied = true;

    for (const model of Object.values(models)) {
        if (typeof model !== 'function' || !model.prototype) continue;

        for (const name of ['findAll', 'findOne', 'findByPk', 'count', 'sum', 'max', 'min', 'create', 'upsert', 'findOrCreate', 'update', 'destroy']) {
            rememberMethod(model, name);
        }
        for (const name of ['save', 'reload', 'increment', 'decrement']) {
            rememberMethod(model.prototype, name);
        }

        model.findAll = async () => [];
        model.findOne = async () => null;
        model.findByPk = async () => null;
        model.count = async () => 0;
        model.sum = async () => 0;
        model.max = async () => null;
        model.min = async () => null;
        model.create = async (values = {}) => fakeInstance(values);
        model.upsert = async (values = {}) => [fakeInstance(values), false];
        model.findOrCreate = async (options = {}) => [
            fakeInstance(options.defaults || options.where || {}),
            true,
        ];
        model.update = async () => [0];
        model.destroy = async () => 0;

        model.prototype.save = async function () { return this; };
        model.prototype.reload = async function () { return this; };
        model.prototype.increment = async function () { return this; };
        model.prototype.decrement = async function () { return this; };
    }
}

function restoreDatabaseMethods() {
    if (!fallbacksApplied) return;
    fallbacksApplied = false;

    for (const [target, methods] of originalMethods) {
        for (const [name, fn] of methods) target[name] = fn;
    }
}

dbStatus.onAvailabilityChange((available) => {
    if (available) restoreDatabaseMethods();
    else applyDatabaseFallbacks();
});

models.dbReady = dbReady;

module.exports = models;

/*
: ! Ultron !
    + Discord: Ultron
    + Portfolio: https://github.com/Ultron-dev07
    + Community: https://discord.gg/QnWNz2dKCE  (Ultron )
    + for any queries reach out Community or DM me.
*/

/**
 * Project: Ultron
 * Author: Ultron
 * Organization: Ultron
 * GitHub: https://github.com/Ultron-dev07
 * License: Custom
 * © 2026 Ultron. All rights reserved.
 */