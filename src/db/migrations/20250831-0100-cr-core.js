'use strict';
module.exports = {
async up(q, Sequelize) {
await q.createTable('CorporateRegistrations', {
id: { type: Sequelize.UUID, primaryKey: true, defaultValue: Sequelize.literal('uuid_generate_v4()') },
companyType: { type: Sequelize.ENUM('COMPANY','BUSINESS_NAME','INCORPORATED_TRUSTEE','LIMITED_LIABILITY_PARTNERSHIP','LIMITED_PARTNERSHIP'), allowNull: false },
rcNumber: { type: Sequelize.STRING, allowNull: false },
cacSnapshot: { type: Sequelize.JSONB },
taxOfficeState: { type: Sequelize.STRING },
taxOfficeName: { type: Sequelize.STRING },
status: { type: Sequelize.ENUM('INITIATED','CAC_VERIFIED','FORM_SUBMITTED','TIN_GENERATED'), defaultValue: 'INITIATED' },
tin: { type: Sequelize.STRING(30) },
createdByUserId: { type: Sequelize.UUID }, // admin user if assisted
createdAt: Sequelize.DATE,
updatedAt: Sequelize.DATE
});


await q.createTable('CorpDocuments', {
id: { type: Sequelize.UUID, primaryKey: true, defaultValue: Sequelize.literal('uuid_generate_v4()') },
corpRegistrationId: { type: Sequelize.UUID, allowNull: false },
kind: { type: Sequelize.ENUM('SUPPORTING_DOC','OTHER'), allowNull: false, defaultValue: 'SUPPORTING_DOC' },
filename: { type: Sequelize.STRING, allowNull: false },
mime: { type: Sequelize.STRING, allowNull: false },
size: { type: Sequelize.INTEGER, allowNull: false },
path: { type: Sequelize.STRING, allowNull: false },
createdAt: Sequelize.DATE, updatedAt: Sequelize.DATE
});


await q.addIndex('CorporateRegistrations', ['rcNumber']);
await q.addIndex('CorporateRegistrations', ['createdAt']);
},
async down(q) {
await q.dropTable('CorpDocuments');
await q.dropTable('CorporateRegistrations');
}
};