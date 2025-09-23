import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../sequelize.js';

class FormSection extends Model {}
FormSection.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  formId: { type: DataTypes.UUID, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 }
}, { sequelize, modelName: 'FormSection' });

export default FormSection;