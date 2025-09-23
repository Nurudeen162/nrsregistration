import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../sequelize.js';

class NonResidentRegistration extends Model {}
NonResidentRegistration.init({
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  type: { type: DataTypes.ENUM('CORPORATE','INDIVIDUAL'), allowNull: false },
  status: { type: DataTypes.ENUM('INITIATED','FORM_SUBMITTED','TIN_GENERATED'), defaultValue: 'INITIATED' },
  assisted: { type: DataTypes.BOOLEAN, defaultValue: false },
  identitySnapshot: { type: DataTypes.JSONB },
  idNumber: { type: DataTypes.STRING },
  tin: { type: DataTypes.STRING(30) },
  createdByUserId: { type: DataTypes.UUID },
}, { sequelize, modelName: 'NonResidentRegistration' });

export default NonResidentRegistration;