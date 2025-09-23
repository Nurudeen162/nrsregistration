'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('FormDefinitions', {
      id: { type: Sequelize.UUID, primaryKey: true, defaultValue: Sequelize.literal('uuid_generate_v4()') },
      slug: { type: Sequelize.STRING, unique: true, allowNull: false },
      title: { type: Sequelize.STRING, allowNull: false },
      audience: { type: Sequelize.ENUM('PUBLIC','ADMIN'), allowNull: false, defaultValue: 'PUBLIC' },
      category: { type: Sequelize.ENUM('INDIVIDUAL_BUSINESS','INDIVIDUAL_EMPLOYMENT'), allowNull: false },
      version: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
      isActive: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      createdAt: Sequelize.DATE, updatedAt: Sequelize.DATE
    });

    await queryInterface.createTable('FormSections', {
      id: { type: Sequelize.UUID, primaryKey: true, defaultValue: Sequelize.literal('uuid_generate_v4()') },
      formId: { type: Sequelize.UUID, allowNull: false },
      title: { type: Sequelize.STRING, allowNull: false },
      order: { type: Sequelize.INTEGER, defaultValue: 0, allowNull: false },
      createdAt: Sequelize.DATE, updatedAt: Sequelize.DATE
    });

    await queryInterface.createTable('FormFields', {
      id: { type: Sequelize.UUID, primaryKey: true, defaultValue: Sequelize.literal('uuid_generate_v4()') },
      sectionId: { type: Sequelize.UUID, allowNull: false },
      key: { type: Sequelize.STRING, allowNull: false },
      label: { type: Sequelize.STRING, allowNull: false },
      type: { type: Sequelize.ENUM('text','textarea','date','select','radio','checkbox','email','phone','address','file'), allowNull: false },
      required: { type: Sequelize.BOOLEAN, defaultValue: false },
      options: { type: Sequelize.JSONB },
      rules: { type: Sequelize.JSONB },
      createdAt: Sequelize.DATE, updatedAt: Sequelize.DATE
    });

    await queryInterface.createTable('FormSubmissions', {
      id: { type: Sequelize.UUID, primaryKey: true, defaultValue: Sequelize.literal('uuid_generate_v4()') },
      registrationId: { type: Sequelize.UUID, allowNull: false, unique: true },
      formId: { type: Sequelize.UUID, allowNull: false },
      payload: { type: Sequelize.JSONB, allowNull: false },
      createdAt: Sequelize.DATE, updatedAt: Sequelize.DATE
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('FormSubmissions');
    await queryInterface.dropTable('FormFields');
    await queryInterface.dropTable('FormSections');
    await queryInterface.dropTable('FormDefinitions');
  }
};