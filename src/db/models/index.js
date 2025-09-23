import { Sequelize } from 'sequelize';
import { config } from '../../config/index.js';

export const sequelize = new Sequelize(config.dbUrl, {
  dialect: 'postgres',
  logging: false,
});

// Model imports
import User from './user.js';
import Registration from './registration.js';
import NonResidentRegistration from './NonResidentRegistration.js';
import CorporateRegistration from './CorporateRegistration.js';
import OtpToken from './OtpToken.js';
import Document from './Document.js';
import AuditLog from './AuditLog.js';
import FormDefinition from './FormDefinition.js';
import FormSection from './FormSection.js';
import FormField from './FormField.js';
import FormSubmission from './FormSubmission.js';
import AuthToken from './AuthToken.js';

// Associations
User.hasMany(Registration, { foreignKey: 'createdByUserId' });
Registration.belongsTo(User, { as: 'creator', foreignKey: 'createdByUserId' });

NonResidentRegistration.hasMany(Document, { foreignKey: 'registrationId' });
Document.belongsTo(NonResidentRegistration, { foreignKey: 'registrationId' });

CorporateRegistration.hasMany(Document, { foreignKey: 'registrationId' });
Document.belongsTo(CorporateRegistration, { foreignKey: 'registrationId' });

Registration.hasMany(Document, { foreignKey: 'registrationId' });
Document.belongsTo(Registration, { foreignKey: 'registrationId' });

NonResidentRegistration.hasOne(FormSubmission, { foreignKey: 'registrationId' });
FormSubmission.belongsTo(NonResidentRegistration, { foreignKey: 'registrationId' });

CorporateRegistration.hasOne(FormSubmission, { foreignKey: 'registrationId' });
FormSubmission.belongsTo(CorporateRegistration, { foreignKey: 'registrationId' });

Registration.hasOne(FormSubmission, { foreignKey: 'registrationId' });
FormSubmission.belongsTo(Registration, { foreignKey: 'registrationId' });

FormDefinition.hasMany(FormSection, { foreignKey: 'formId' });
FormSection.belongsTo(FormDefinition, { foreignKey: 'formId' });

FormSection.hasMany(FormField, { foreignKey: 'sectionId' });
FormField.belongsTo(FormSection, { foreignKey: 'sectionId' });

OtpToken.belongsTo(Registration, { foreignKey: 'registrationId' });
Registration.hasMany(OtpToken, { foreignKey: 'registrationId' });

AuditLog.belongsTo(User, { foreignKey: 'userId' });
AuditLog.belongsTo(Registration, { foreignKey: 'registrationId' });

AuthToken.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(AuthToken, { foreignKey: 'userId' });

Registration.belongsTo(User, { as: 'owner', foreignKey: 'ownerUserId' });
User.hasMany(Registration, { as: 'ownedRegistrations', foreignKey: 'ownerUserId' });

export {
  User, Registration, OtpToken, Document, AuditLog,NonResidentRegistration,
  FormDefinition, FormSection, FormField, FormSubmission, CorporateRegistration, AuthToken
};