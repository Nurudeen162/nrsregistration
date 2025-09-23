'use strict';
module.exports = {
  async up(q, Sequelize){ await q.addColumn('Documents','fieldKey',{ type: Sequelize.STRING, allowNull: true }); },
  async down(q){ await q.removeColumn('Documents','fieldKey'); }
};
