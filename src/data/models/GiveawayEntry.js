// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class GiveawayEntry extends BaseModel {
    static init(sequelize) {
        super.init(
            {
                id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
                giveawayId: { type: DataTypes.INTEGER, allowNull: false },
                userId: { type: DataTypes.STRING, allowNull: false }
            },
            {
                sequelize,
                modelName: 'GiveawayEntry',
                tableName: 'giveaway_entries',
                timestamps: true,
                indexes: [
                    { fields: ['giveawayId'] },
                    { fields: ['giveawayId', 'userId'], unique: true },
                ],
            }
        );

        return this;
    }

    static associate(models) {
        this.belongsTo(models.Giveaway, {
            foreignKey: 'giveawayId',
            as: 'giveaway',
        });
    }
}

module.exports = GiveawayEntry;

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