import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../sequelize.js';


class AuthToken extends Model {}
AuthToken.init({
id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
userId: { type: DataTypes.UUID, allowNull: false },
registrationId: { type: DataTypes.UUID },
purpose: { type: DataTypes.ENUM('PASSWORD_SETUP','PASSWORD_RESET','EMAIL_VERIFY'), allowNull: false },
token: { type: DataTypes.STRING(255), allowNull: false, unique: true },
expiresAt: { type: DataTypes.DATE, allowNull: false },
consumedAt: { type: DataTypes.DATE },
}, { sequelize, modelName: 'AuthToken' });


export default AuthToken;