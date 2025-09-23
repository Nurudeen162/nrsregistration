'use strict';
module.exports = {
async up(qi, Sequelize){
await qi.sequelize.query(`INSERT INTO "FormDefinitions"(id,slug,title,audience,category,version,"isActive","createdAt","updatedAt")
VALUES (uuid_generate_v4(),'cr-corporate-v1','Register Corporate (Resident)','PUBLIC','CR_CORPORATE',1,true,NOW(),NOW())
ON CONFLICT (slug) DO NOTHING;`);


const formId = (await qi.sequelize.query(`SELECT id FROM "FormDefinitions" WHERE slug='cr-corporate-v1' LIMIT 1`))[0][0].id;


await qi.bulkInsert('FormSections', [
{ id: Sequelize.literal('uuid_generate_v4()'), formId, title: 'Tax Office', order: 1, createdAt: new Date(), updatedAt: new Date() },
{ id: Sequelize.literal('uuid_generate_v4()'), formId, title: 'Supporting Docs', order: 2, createdAt: new Date(), updatedAt: new Date() }
]);


const secs = Object.fromEntries((await qi.sequelize.query(`SELECT id, title FROM "FormSections" WHERE "formId"='${formId}'`))[0].map(r => [r.title, r.id]));


const jf = JSON.stringify;
await qi.bulkInsert('FormFields', [
{ id: Sequelize.literal('uuid_generate_v4()'), sectionId: secs['Tax Office'], key: 'taxOfficeState', label: 'Tax Office State', type: 'select', required: true, options: null, rules: jf({ source: 'TAX_STATES' }), createdAt: new Date(), updatedAt: new Date() },
{ id: Sequelize.literal('uuid_generate_v4()'), sectionId: secs['Tax Office'], key: 'taxOfficeName', label: 'Tax Office Name', type: 'select', required: true, options: null, rules: jf({ source: 'TAX_OFFICES' }), createdAt: new Date(), updatedAt: new Date() },
{ id: Sequelize.literal('uuid_generate_v4()'), sectionId: secs['Supporting Docs'], key: 'supportingDoc', label: 'Upload Supporting Document', type: 'file', required: true, options: null, rules: jf({ accept:['application/pdf','image/jpeg'], maxMB:5 }) , createdAt: new Date(), updatedAt: new Date() }
]);
},
async down(qi){
await qi.bulkDelete('FormFields', null, {});
await qi.bulkDelete('FormSections', null, {});
await qi.bulkDelete('FormDefinitions', { slug: 'cr-corporate-v1' }, {});
}
};