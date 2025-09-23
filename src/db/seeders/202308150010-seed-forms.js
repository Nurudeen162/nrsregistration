'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {
    // Business form
    const [bizForm] = await queryInterface.bulkInsert('FormDefinitions', [{
      id: Sequelize.literal('uuid_generate_v4()'),
      slug: 'ind-business-v1',
      title: 'Individual in Business Registration',
      audience: 'PUBLIC',
      category: 'INDIVIDUAL_BUSINESS',
      version: 1,
      isActive: true,
      createdAt: new Date(), updatedAt: new Date()
    }], { returning: ['id'] });

    // get id back for pg < 10 fallback
    const [row] = await queryInterface.sequelize.query(`SELECT id FROM "FormDefinitions" WHERE slug='ind-business-v1' LIMIT 1`);
    const bizFormId = row[0].id;

    const [bizSec1] = await queryInterface.bulkInsert('FormSections', [{
      id: Sequelize.literal('uuid_generate_v4()'), formId: bizFormId, title: 'Personal & Citizenship', order: 1,
      createdAt: new Date(), updatedAt: new Date()
    },{
      id: Sequelize.literal('uuid_generate_v4()'), formId: bizFormId, title: 'Business Details', order: 2,
      createdAt: new Date(), updatedAt: new Date()
    },{
      id: Sequelize.literal('uuid_generate_v4()'), formId: bizFormId, title: 'Contacts & Addresses', order: 3,
      createdAt: new Date(), updatedAt: new Date()
    },{
      id: Sequelize.literal('uuid_generate_v4()'), formId: bizFormId, title: 'Documents', order: 4,
      createdAt: new Date(), updatedAt: new Date()
    }], { returning: ['id'] });

    const srows = await queryInterface.sequelize.query(`SELECT id, title FROM "FormSections" WHERE "formId"='${bizFormId}'`);
    const sections = Object.fromEntries(srows[0].map(r => [r.title, r.id]));

    await queryInterface.bulkInsert('FormFields', [
      // Personal & Citizenship
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Personal & Citizenship'], key: 'citizenship', label: 'Citizenship Status', type: 'select', required: true, options: JSON.stringify([{value:'Nigerian',label:'Nigerian'},{value:'Non-Nigerian Resident',label:'Non-Nigerian Resident'},{value:'Non-Nigerian Non-Resident',label:'Non-Nigerian Non-Resident'}]), rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Personal & Citizenship'], key: 'nationality', label: 'Nationality', type: 'text', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },

      // Business Details
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Business Details'], key: 'businessName', label: 'Business Name', type: 'text', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Business Details'], key: 'registrationCertNo', label: 'Registration Certificate No.', type: 'text', required: false, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Business Details'], key: 'natureOfBusiness', label: 'Nature of Business', type: 'text', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Business Details'], key: 'businessStartDate', label: 'Business Start Date', type: 'date', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Business Details'], key: 'accountingYearEnd', label: 'Accounting Year-End', type: 'date', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Business Details'], key: 'sourceOfIncome', label: 'Source of Income', type: 'select', required: true, options: JSON.stringify([{value:'Employment Income',label:'Employment Income'},{value:'Business Income',label:'Business Income'},{value:'Both',label:'Both'}]), rules: null, createdAt: new Date(), updatedAt: new Date() },

      // Contacts & Addresses
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Contacts & Addresses'], key: 'businessAddress', label: 'Business Address', type: 'text', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Contacts & Addresses'], key: 'residentialAddress', label: 'Residential Address', type: 'text', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Contacts & Addresses'], key: 'altBusinessAddress', label: 'Alternative Business Address', type: 'text', required: false, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Contacts & Addresses'], key: 'phone', label: 'Contact Phone Number', type: 'phone', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Contacts & Addresses'], key: 'email', label: 'Email Address', type: 'email', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },

      // Documents
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Documents'], key: 'utilityBill', label: 'Utility Bill', type: 'file', required: false, options: null, rules: JSON.stringify({ accept:['application/pdf','image/png','image/jpeg'], maxMB:5 }) , createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Documents'], key: 'driversLicense', label: 'Driver\'s License', type: 'file', required: false, options: null, rules: JSON.stringify({ accept:['image/png','image/jpeg','application/pdf'], maxMB:5 }), createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: sections['Documents'], key: 'passport', label: 'International Passport', type: 'file', required: false, options: null, rules: JSON.stringify({ accept:['image/png','image/jpeg','application/pdf'], maxMB:5 }), createdAt: new Date(), updatedAt: new Date() },
    ]);

    // Employment form
    await queryInterface.bulkInsert('FormDefinitions', [{
      id: Sequelize.literal('uuid_generate_v4()'),
      slug: 'ind-employment-v1',
      title: 'Individual in Employment Registration',
      audience: 'PUBLIC',
      category: 'INDIVIDUAL_EMPLOYMENT',
      version: 1,
      isActive: true,
      createdAt: new Date(), updatedAt: new Date()
    }]);

    const erow = await queryInterface.sequelize.query(`SELECT id FROM "FormDefinitions" WHERE slug='ind-employment-v1' LIMIT 1`);
    const empFormId = erow[0][0].id;

    await queryInterface.bulkInsert('FormSections', [
      { id: Sequelize.literal('uuid_generate_v4()'), formId: empFormId, title: 'Employment Details', order: 1, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), formId: empFormId, title: 'Contacts & Addresses', order: 2, createdAt: new Date(), updatedAt: new Date() }
    ]);

    const erows2 = await queryInterface.sequelize.query(`SELECT id, title FROM "FormSections" WHERE "formId"='${empFormId}'`);
    const esections = Object.fromEntries(erows2[0].map(r => [r.title, r.id]));

    await queryInterface.bulkInsert('FormFields', [
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: esections['Employment Details'], key: 'employerName', label: 'Employer Name', type: 'text', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: esections['Employment Details'], key: 'employerAddress', label: 'Employer Address', type: 'text', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: esections['Employment Details'], key: 'sourceOfIncome', label: 'Source of Income', type: 'select', required: true, options: JSON.stringify([{value:'Employment Income',label:'Employment Income'}, {value:'Business Income',label:'Business Income'},{value:'Both',label:'Both'}]), rules: null, createdAt: new Date(), updatedAt: new Date() },

      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: esections['Contacts & Addresses'], key: 'residentialAddress', label: 'Residential Address', type: 'text', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: esections['Contacts & Addresses'], key: 'phone', label: 'Contact Phone Number', type: 'phone', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: esections['Contacts & Addresses'], key: 'email', label: 'Email Address', type: 'email', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() },
      { id: Sequelize.literal('uuid_generate_v4()'), sectionId: esections['Contacts & Addresses'], key: 'nationality', label: 'Nationality', type: 'text', required: true, options: null, rules: null, createdAt: new Date(), updatedAt: new Date() }
    ]);
  },
  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('FormFields', null, {});
    await queryInterface.bulkDelete('FormSections', null, {});
    await queryInterface.bulkDelete('FormDefinitions', null, {});
  }
};