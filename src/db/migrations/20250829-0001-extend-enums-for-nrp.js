'use strict';
module.exports = { 
  async up(q) {
    await q.sequelize.query(`ALTER TYPE "enum_FormDefinitions_category" ADD VALUE IF NOT EXISTS 'NR_CORPORATE'`);
    await q.sequelize.query(`ALTER TYPE "enum_FormDefinitions_category" ADD VALUE IF NOT EXISTS 'NR_INDIVIDUAL'`);
    await q.sequelize.query(`ALTER TYPE "enum_Documents_kind" ADD VALUE IF NOT EXISTS 'BUSINESS_REG_DOC'`);
    await q.sequelize.query(`ALTER TYPE "enum_Documents_kind" ADD VALUE IF NOT EXISTS 'OTHER'`);
    await q.sequelize.query(`ALTER TYPE "enum_FormFields_type" ADD VALUE 'url'`);
  },
  async down() { /* no-op for enum value removal */ }
};
