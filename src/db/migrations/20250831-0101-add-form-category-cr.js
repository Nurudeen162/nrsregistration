'use strict';
module.exports = {
async up(q){
await q.sequelize.query(`DO $$ BEGIN IF NOT EXISTS (
SELECT 1 FROM pg_type t JOIN pg_enum e ON t.oid=e.enumtypid
WHERE t.typname='enum_FormDefinitions_category' AND e.enumlabel='CR_CORPORATE') THEN
ALTER TYPE "enum_FormDefinitions_category" ADD VALUE 'CR_CORPORATE';
END IF; END $$;`);
},
async down(){ /* no-op */ }
};