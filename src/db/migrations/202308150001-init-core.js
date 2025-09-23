'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');

    await queryInterface.createTable('Users', {
      id: { type: Sequelize.UUID, primaryKey: true, defaultValue: Sequelize.literal('uuid_generate_v4()') },
      email: { type: Sequelize.STRING, allowNull: false, unique: true },
      passwordHash: { type: Sequelize.STRING, allowNull: false },
      role: { type: Sequelize.ENUM('ADMIN','PUBLIC'), allowNull: false, defaultValue: 'PUBLIC' },
      createdAt: Sequelize.DATE, updatedAt: Sequelize.DATE
    });

    await queryInterface.createTable('Registrations', {
      id: { type: Sequelize.UUID, primaryKey: true, defaultValue: Sequelize.literal('uuid_generate_v4()') },
      nin: { type: Sequelize.STRING(20), allowNull: false },
      category: { type: Sequelize.ENUM('INDIVIDUAL_BUSINESS','INDIVIDUAL_EMPLOYMENT') },
      status: { type: Sequelize.ENUM('INITIATED','OTP_SENT','OTP_VERIFIED','FORM_SUBMITTED','TIN_GENERATED'), defaultValue: 'INITIATED' },
      identitySnapshot: { type: Sequelize.JSONB },
      tin: { type: Sequelize.STRING(20) },
      createdByUserId: { type: Sequelize.UUID },
      createdAt: Sequelize.DATE, updatedAt: Sequelize.DATE
    });

    await queryInterface.createTable('OtpTokens', {
      id: { type: Sequelize.UUID, primaryKey: true, defaultValue: Sequelize.literal('uuid_generate_v4()') },
      registrationId: { type: Sequelize.UUID, allowNull: false },
      phone: { type: Sequelize.STRING, allowNull: true },
      email: { type: Sequelize.STRING, allowNull: true },
      code: { type: Sequelize.STRING(6), allowNull: false },
      expiresAt: { type: Sequelize.DATE, allowNull: false },
      consumedAt: { type: Sequelize.DATE },
      createdAt: Sequelize.DATE, updatedAt: Sequelize.DATE
    });

    await queryInterface.createTable('Documents', {
      id: { type: Sequelize.UUID, primaryKey: true, defaultValue: Sequelize.literal('uuid_generate_v4()') },
      registrationId: { type: Sequelize.UUID, allowNull: false },
      kind: { type: Sequelize.ENUM('UTILITY_BILL','DRIVERS_LICENSE','PASSPORT'), allowNull: false },
      filename: { type: Sequelize.STRING, allowNull: false },
      mime: { type: Sequelize.STRING, allowNull: false },
      size: { type: Sequelize.INTEGER, allowNull: false },
      path: { type: Sequelize.STRING, allowNull: false },
      createdAt: Sequelize.DATE, updatedAt: Sequelize.DATE
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Documents');
    await queryInterface.dropTable('OtpTokens');
    await queryInterface.dropTable('Registrations');
    await queryInterface.dropTable('Users');
  }
};