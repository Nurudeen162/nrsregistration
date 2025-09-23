'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('AuditLogs', {
      id: { type: Sequelize.UUID, primaryKey: true, defaultValue: Sequelize.literal('uuid_generate_v4()') },
      userId: { type: Sequelize.UUID, allowNull: false },
      registrationId: { type: Sequelize.UUID },
      action: { type: Sequelize.STRING, allowNull: false },
      meta: { type: Sequelize.JSONB },
      createdAt: Sequelize.DATE, updatedAt: Sequelize.DATE
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('AuditLogs');
  }
};