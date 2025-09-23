import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../sequelize.js'; // <-- new import

class User extends Model {}
User.init({
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('ADMIN', 'PUBLIC'), allowNull: false, defaultValue: 'PUBLIC' }
}, { sequelize, modelName: 'User' });

export default User;