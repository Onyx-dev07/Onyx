// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const { DataTypes } = require('sequelize');
const sequelize = require('../sequelize');
const BaseModel = require('../BaseModel');

class AntinukeWhitelist extends BaseModel {
    static CACHE_KEYS = [['guildId', 'userId']];
    
    static EVENTS = {
        ban: 'Anti Ban',
        kick: 'Anti Kick',
        channel_create: 'Anti Channel Create',
        channel_delete: 'Anti Channel Delete',
        channel_edit: 'Anti Channel Edit',
        role_create: 'Anti Role Create',
        role_delete: 'Anti Role Delete',
        role_update: 'Anti Role Update',
        webhook_create: 'Anti Webhook',
        bot_add: 'Anti Bot',
        guild_update: 'Anti Guild Update',
        emoji_create: 'Anti Emoji Create',
        emoji_delete: 'Anti Emoji Delete',
        emoji_update: 'Anti Emoji Update'
    };

    static init(sequelize) {
        super.init(
            {
                id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
                guildId: { type: DataTypes.STRING, allowNull: false, comment: 'Discord Guild ID' },
                userId: { type: DataTypes.STRING, allowNull: false, comment: 'Whitelisted User ID' },
                addedBy: { type: DataTypes.STRING, allowNull: false, comment: 'Who added this user' },
                events: { 
                    type: DataTypes.TEXT, 
                    allowNull: true, 
                    defaultValue: null,
                    comment: 'JSON array of whitelisted events, null means all events',
                    get() {
                        const value = this.getDataValue('events');
                        return value ? JSON.parse(value) : null;
                    },
                    set(value) {
                        this.setDataValue('events', value ? JSON.stringify(value) : null);
                    }
                },
            },
            {
                sequelize,
                modelName: 'AntinukeWhitelist',
                tableName: 'antinuke_whitelist',
                timestamps: true,
                indexes: [
                    {
                        unique: true,
                        fields: ['guildId', 'userId'],
                    },
                ],
            }
        );
        return this;
    }
}

module.exports = AntinukeWhitelist;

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