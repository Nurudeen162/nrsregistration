'use strict';
module.exports = {
  async up(q, Sequelize) {
    await q.createTable('NonResidentRegistrations', {
      id: { type: Sequelize.UUID, primaryKey: true, defaultValue: Sequelize.literal('uuid_generate_v4()') },
      type: { type: Sequelize.ENUM('CORPORATE','INDIVIDUAL'), allowNull: false },
      status: { type: Sequelize.ENUM('INITIATED','FORM_SUBMITTED','TIN_GENERATED'), defaultValue: 'INITIATED' },
      assisted: { type: Sequelize.BOOLEAN, defaultValue: false },
      identitySnapshot: { type: Sequelize.JSONB },
      tin: { type: Sequelize.STRING(30) },
      createdByUserId: { type: Sequelize.UUID },
      createdAt: Sequelize.DATE, updatedAt: Sequelize.DATE
    });
  },
  async down(q) {
    await q.dropTable('NonResidentRegistrations');
  }
};
