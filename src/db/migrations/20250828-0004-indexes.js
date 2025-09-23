'use strict';
module.exports = { 
  async up(q){
    await q.addIndex('NonResidentRegistrations',['createdAt']);
    await q.addIndex('FormSubmissions',['formId']);
  },
  async down(q){
    await q.removeIndex('NonResidentRegistrations',['createdAt']);
    await q.removeIndex('FormSubmissions',['formId']);
  }
};
