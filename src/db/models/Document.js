import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../sequelize.js';

class Document extends Model {}
Document.init({
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  registrationId: { type: DataTypes.UUID, allowNull: false },
  kind: { type: DataTypes.ENUM('UTILITY_BILL','DRIVERS_LICENSE','PASSPORT'), allowNull: false },
  filename: { type: DataTypes.STRING, allowNull: false },
  mime: { type: DataTypes.STRING, allowNull: false },
  size: { type: DataTypes.INTEGER, allowNull: false },
  path: { type: DataTypes.STRING, allowNull: false }
}, { sequelize, modelName: 'Document' });

export default Document;