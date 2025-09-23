'use strict';

module.exports = {
  async up (qi, Sequelize) {
    // ===== Corporate =====
    await qi.bulkInsert('FormDefinitions', [{
      id: Sequelize.literal('uuid_generate_v4()'),
      slug: 'nr-corporate-v1',
      title: 'Register Corporate Non‑Resident',
      audience: 'PUBLIC',
      category: 'NR_CORPORATE',
      version: 1, isActive: true,
      createdAt: new Date(), updatedAt: new Date()
    }]);
    const corpId = (await qi.sequelize.query(`SELECT id FROM "FormDefinitions" WHERE slug='nr-corporate-v1' LIMIT 1`))[0][0].id;

    await qi.bulkInsert('FormSections', [
      { id: Sequelize.literal('uuid_generate_v4()'), formId: corpId, title: 'Company Details', order: 1, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), formId: corpId, title: 'Operations in Nigeria', order: 2, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), formId: corpId, title: 'Local Representative', order: 3, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), formId: corpId, title: 'Contacts & Addresses', order: 4, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), formId: corpId, title: 'Documents', order: 5, createdAt: new Date(), updatedAt: new Date() }
    ]);
    const corpSecs = Object.fromEntries((await qi.sequelize.query(`SELECT id, title FROM "FormSections" WHERE "formId"='${corpId}'`))[0].map(r => [r.title, r.id]));

    const jf = JSON.stringify; // helper
    await qi.bulkInsert('FormFields', [
      // Company Details
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Company Details'], key: 'companyName', label: 'Name of Company', type: 'text', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Company Details'], key: 'companyRegId', label: 'Company Registration ID', type: 'text', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Company Details'], key: 'countryOfResidence', label: 'Country of Residence', type: 'select', required: true, options: null, rules: jf({ source: 'COUNTRIES' }), createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Company Details'], key: 'natureOfBusiness', label: 'Describe Nature of Business', type: 'textarea', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Company Details'], key: 'businessSector', label: 'Business Sector', type: 'select', required: true, options: null, rules: jf({ source: 'SECTORS' }), createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Company Details'], key: 'businessSubSector', label: 'Business Sub‑Sector', type: 'select', required: true, options: null, rules: jf({ source: 'SUBSECTORS' }), createdAt: new Date(), updatedAt: new Date() },

      // Operations in Nigeria
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Operations in Nigeria'], key: 'nigeriaCommencementDate', label: 'Commencement Date for Nigeria Operations', type: 'date', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Operations in Nigeria'], key: 'localAddress', label: 'Local Address (if any)', type: 'text', required: false, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Operations in Nigeria'], key: 'firsTin', label: 'FIRS TIN (if any)', type: 'text', required: false, options: null, rules: jf({ pattern: '^[A-Za-z0-9\-]{5,}$' }), createdAt: new Date(), updatedAt: new Date() },

      // Local Representative
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Local Representative'], key: 'repName', label: 'Local Representative/Agent Name', type: 'text', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Local Representative'], key: 'repPhone', label: 'Representative Phone Number', type: 'phone', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Local Representative'], key: 'repEmail', label: 'Representative Email', type: 'email', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Local Representative'], key: 'repAddress', label: 'Representative Address', type: 'text', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },

      // Contacts & Addresses
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Contacts & Addresses'], key: 'businessAddress', label: 'Business Address', type: 'text', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Contacts & Addresses'], key: 'companyPhone', label: 'Company Phone Number', type: 'phone', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Contacts & Addresses'], key: 'companyEmail', label: 'Company Email', type: 'email', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Contacts & Addresses'], key: 'companyWebsite', label: 'Company Website', type: 'url', required: false, options: null, rules: jf({ pattern: '^(https?://).+' }), createdAt: new Date(), updatedAt: new Date() },

      // Documents (file accepts)
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Documents'], key: 'passport', label: 'Upload International Passport', type: 'file', required: true, options: null, rules: jf({ accept:['application/pdf','image/jpeg'], maxMB:5 }), createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Documents'], key: 'businessRegDoc', label: 'Upload Business Registration Document', type: 'file', required: true, options: null, rules: jf({ accept:['application/pdf','image/jpeg'], maxMB:5 }), createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: corpSecs['Documents'], key: 'otherDocs', label: 'Upload Other Relevant Documents', type: 'file', required: false, options: null, rules: jf({ accept:['application/pdf','image/jpeg'], maxMB:5, multiple:true }), createdAt: new Date(), updatedAt: new Date() },
    ]);

    // ===== Individual =====
    await qi.bulkInsert('FormDefinitions', [{
      id: Sequelize.literal('uuid_generate_v4()'),
      slug: 'nr-individual-v1',
      title: 'Register Individual Non‑Resident',
      audience: 'PUBLIC',
      category: 'NR_INDIVIDUAL',
      version: 1, isActive: true,
      createdAt: new Date(), updatedAt: new Date()
    }]);
    const indId = (await qi.sequelize.query(`SELECT id FROM "FormDefinitions" WHERE slug='nr-individual-v1' LIMIT 1`))[0][0].id;

    await qi.bulkInsert('FormSections', [
      { id: Sequelize.literal('uuid_generate_v4()'), formId: indId, title: 'Personal Details', order: 1, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), formId: indId, title: 'Local & Employment', order: 2, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), formId: indId, title: 'Documents', order: 3, createdAt: new Date(), updatedAt: new Date() }
    ]);
    const indSecs = Object.fromEntries((await qi.sequelize.query(`SELECT id, title FROM "FormSections" WHERE "formId"='${indId}'`))[0].map(r => [r.title, r.id]));

    await qi.bulkInsert('FormFields', [
      // Personal Details
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: indSecs['Personal Details'], key: 'fullName', label: 'Full Name', type: 'text', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: indSecs['Personal Details'], key: 'countryOfResidence', label: 'Country of Residence', type: 'select', required: true, options: null, rules: JSON.stringify({ source: 'COUNTRIES' }), createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: indSecs['Personal Details'], key: 'localAddress', label: 'Local Address (if any)', type: 'text', required: false, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: indSecs['Personal Details'], key: 'passportNumber', label: 'Passport Number', type: 'text', required: true, options: null, rules: JSON.stringify({ pattern: '^[A-Za-z0-9-]{5,}$' }), createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: indSecs['Personal Details'], key: 'email', label: 'Email', type: 'email', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: indSecs['Personal Details'], key: 'phone', label: 'Phone', type: 'phone', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },

      // Local & Employment
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: indSecs['Local & Employment'], key: 'sourceOfIncome', label: 'Source of Income', type: 'select', required: true, options: JSON.stringify([
        { value:'Employment', label:'Employment' },
        { value:'Investment', label:'Investment' },
        { value:'Business', label:'Business' },
        { value:'Other', label:'Other' }
      ]), rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: indSecs['Local & Employment'], key: 'employerName', label: 'Employer Name (if Employment)', type: 'text', required: false, options: null, rules: JSON.stringify({ dependsOn: { field:'sourceOfIncome', equals:'Employment' } }), createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: indSecs['Local & Employment'], key: 'employerAddress', label: 'Employer Address', type: 'text', required: false, options: null, rules: JSON.stringify({ dependsOn: { field:'sourceOfIncome', equals:'Employment' } }), createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: indSecs['Local & Employment'], key: 'employerPhone', label: 'Employer Phone', type: 'phone', required: false, options: null, rules: JSON.stringify({ dependsOn: { field:'sourceOfIncome', equals:'Employment' } }), createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: indSecs['Local & Employment'], key: 'employerEmail', label: 'Employer Email', type: 'email', required: false, options: null, rules: JSON.stringify({ dependsOn: { field:'sourceOfIncome', equals:'Employment' } }), createdAt: new Date(), updatedAt: new Date() },

      // Documents
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: indSecs['Documents'], key: 'passport', label: 'Upload International Passport', type: 'file', required: true, options: null, rules: JSON.stringify({ accept:['application/pdf','image/jpeg'], maxMB:5 }), createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: indSecs['Documents'], key: 'otherDocs', label: 'Upload Other Relevant Documents', type: 'file', required: false, options: null, rules: JSON.stringify({ accept:['application/pdf','image/jpeg'], maxMB:5, multiple:true }), createdAt: new Date(), updatedAt: new Date() },
    ]);
  },
  async down (qi) {
    await qi.bulkDelete('FormFields', null, {});
    await qi.bulkDelete('FormSections', null, {});
    await qi.bulkDelete('FormDefinitions', null, {});
  }
};