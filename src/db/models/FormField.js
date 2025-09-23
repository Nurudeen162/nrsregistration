import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../sequelize.js';

class FormField extends Model {}
FormField.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  sectionId: { type: DataTypes.UUID, allowNull: false },
  key: { type: DataTypes.STRING, allowNull: false },
  label: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.ENUM('text','textarea','date','select','radio','checkbox','email','phone','address','file'), allowNull: false },
  required: { type: DataTypes.BOOLEAN, defaultValue: false },
  options: { type: DataTypes.JSONB, allowNull: true }, // for select/radio/checkbox (array of {value,label})
  rules: { type: DataTypes.JSONB, allowNull: true } // min/max/pattern/dependsOn
}, { sequelize, modelName: 'FormField' });

export default FormField;