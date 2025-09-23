import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../sequelize.js';

class AuditLog extends Model {}
AuditLog.init({
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  userId: { type: DataTypes.UUID, allowNull: false },
  registrationId: { type: DataTypes.UUID, allowNull: true },
  action: { type: DataTypes.STRING, allowNull: false },
  meta: { type: DataTypes.JSONB, allowNull: true }
}, { sequelize, modelName: 'AuditLog' });

export default AuditLog;