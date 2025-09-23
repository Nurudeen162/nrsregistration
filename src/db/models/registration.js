import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../sequelize.js';

class Registration extends Model {}
Registration.init({
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  nin: { type: DataTypes.STRING(20), allowNull: false },
  category: { type: DataTypes.ENUM('INDIVIDUAL_BUSINESS', 'INDIVIDUAL_EMPLOYMENT'), allowNull: true },
  status: { type: DataTypes.ENUM('INITIATED', 'OTP_SENT', 'OTP_VERIFIED', 'FORM_SUBMITTED', 'TIN_GENERATED'), defaultValue: 'INITIATED' },
  identitySnapshot: { type: DataTypes.JSONB, allowNull: true },
  tin: { type: DataTypes.STRING(20), allowNull: true },
  createdByUserId: { type: DataTypes.UUID, allowNull: true }, // admin assisted if present
}, { sequelize, modelName: 'Registration' });

export default Registration;