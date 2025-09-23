import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../sequelize.js';

class FormSubmission extends Model {}
FormSubmission.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  registrationId: { type: DataTypes.UUID, allowNull: false, unique: true },
  formId: { type: DataTypes.UUID, allowNull: false },
  payload: { type: DataTypes.JSONB, allowNull: false } // answers by field key
}, { sequelize, modelName: 'FormSubmission' });

export default FormSubmission;