import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../sequelize.js';


class CorporateRegistration extends Model {}
CorporateRegistration.init({
id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
companyType: { type: DataTypes.ENUM('COMPANIES','ENTERPRISES','TRUSTEES','LLP','LP'), allowNull: false },
rcNumber: { type: DataTypes.STRING, allowNull: false },
cacSnapshot: { type: DataTypes.JSONB },
taxOfficeState: { type: DataTypes.STRING },
taxOfficeName: { type: DataTypes.STRING },
status: { type: DataTypes.ENUM('INITIATED','CAC_VERIFIED','FORM_SUBMITTED','TIN_GENERATED'), defaultValue: 'INITIATED' },
tin: { type: DataTypes.STRING(30) },
createdByUserId: { type: DataTypes.UUID },
}, { sequelize, modelName: 'CorporateRegistration' });


export default CorporateRegistration;