// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const { DataTypes } = require('sequelize');
const sequelize = require('../sequelize');
const BaseModel = require('../BaseModel');

class AutomodWhitelist extends BaseModel {
    static CACHE_KEYS = [['guildId', 'targetId']];

    static MODULES = {
        antiSpam: 'Anti-Spam',
        antiCaps: 'Anti Caps',
        antiLink: 'Anti-Link',
        antiInvite: 'Anti-Invites',
        antiMassMention: 'Anti-Mass Mention',
        antiEmojiSpam: 'Anti Emoji Spam',
        antiNSFWLink: 'Anti NSFW Link',
        antiAttachmentSpam: 'Anti Attachment Spam',
        antiZalgoSpam: 'Anti Zalgo Spam',
        similarMessageSpam: 'Similar Message Spam',
        characterLimitSpam: 'Character Limit Spam',
        newLineSpam: 'New Line Spam',
        antiBadWords: 'Anti-Bad Words',
        imageModeration: 'Image Moderation',
        antiPing: 'Anti-Ping'
    };

    static init(sequelize) {
        super.init(
            {
                id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
                guildId: { type: DataTypes.STRING, allowNull: false, comment: 'Discord Guild ID' },
                targetId: { type: DataTypes.STRING, allowNull: false, comment: 'User/Role/Channel ID' },
                targetType: { type: DataTypes.STRING, allowNull: false, comment: 'user, role, or channel' },
                modules: { type: DataTypes.TEXT, defaultValue: '[]', comment: 'JSON array of exempt modules' },
            },
            {
                sequelize,
                modelName: 'AutomodWhitelist',
                tableName: 'automod_whitelist',
                timestamps: true,
                indexes: [
                    {
                        unique: true,
                        fields: ['guildId', 'targetId'],
                    },
                    {
                        fields: ['guildId'],
                    },
                ],
            }
        );
        return this;
    }

    getModules() {
        try {
            return JSON.parse(this.modules || '[]');
        } catch {
            return [];
        }
    }

    async setModules(modules) {
        this.modules = JSON.stringify(modules);
        await this.save();
    }
}

module.exports = AutomodWhitelist;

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