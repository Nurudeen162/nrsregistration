import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../sequelize.js';

class OtpToken extends Model {}
OtpToken.init({
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  registrationId: { type: DataTypes.UUID, allowNull: false },
  phone: { type: DataTypes.STRING, allowNull: true },
  email: { type: DataTypes.STRING, allowNull: true },
  code: { type: DataTypes.STRING(6), allowNull: false },
  expiresAt: { type: DataTypes.DATE, allowNull: false },
  consumedAt: { type: DataTypes.DATE, allowNull: true }
}, { sequelize, modelName: 'OtpToken', indexes: [{ fields: ['registrationId', 'code'] }] });

export default OtpToken;