import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../sequelize.js';

class FormDefinition extends Model {}
FormDefinition.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  slug: { type: DataTypes.STRING, allowNull: false, unique: true },
  title: { type: DataTypes.STRING, allowNull: false },
  audience: { type: DataTypes.ENUM('PUBLIC','ADMIN'), allowNull: false, defaultValue: 'PUBLIC' },
  category: { type: DataTypes.ENUM('INDIVIDUAL_BUSINESS', 'INDIVIDUAL_EMPLOYMENT'), allowNull: false },
  version: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { sequelize, modelName: 'FormDefinition' });

export default FormDefinition;