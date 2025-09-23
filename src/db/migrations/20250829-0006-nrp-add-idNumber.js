'use strict';
module.exports = {
  async up(q, Sequelize) {
    // 1) add column (nullable first so we can backfill safely)
    await q.addColumn('NonResidentRegistrations', 'idNumber', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    // 2) backfill from existing FormSubmissions payload
    await q.sequelize.query(`
      UPDATE "NonResidentRegistrations" r
      SET "idNumber" = COALESCE(fs.payload->>'passportNumber', fs.payload->>'companyRegId')
      FROM "FormSubmissions" fs
      WHERE fs."registrationId" = r.id AND r."idNumber" IS NULL;
    `);

    // 3) (optional) enforce NOT NULL if you’re sure all rows have it now
    // await q.sequelize.query(`ALTER TABLE "NonResidentRegistrations" ALTER COLUMN "idNumber" SET NOT NULL;`);

    // 4) (optional) add a uniqueness guard per type
    // If you already have dupes, this will fail — check first.
    // await q.sequelize.query(`CREATE UNIQUE INDEX IF NOT EXISTS "uniq_nrp_type_idnumber" ON "NonResidentRegistrations" ("type","idNumber");`);
  },

  async down(q) {
    // await q.sequelize.query(`DROP INDEX IF EXISTS "uniq_nrp_type_idnumber";`);
    await q.removeColumn('NonResidentRegistrations', 'idNumber');
  }
};
