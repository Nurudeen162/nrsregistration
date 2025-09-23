'use strict';
module.exports = {
async up(q, Sequelize) {
await q.createTable('AuthTokens', {
id: { type: Sequelize.UUID, primaryKey: true, defaultValue: Sequelize.literal('uuid_generate_v4()') },
userId: { type: Sequelize.UUID, allowNull: false },
registrationId: { type: Sequelize.UUID, allowNull: true },
purpose: { type: Sequelize.ENUM('PASSWORD_SETUP','PASSWORD_RESET','EMAIL_VERIFY'), allowNull: false },
token: { type: Sequelize.STRING(255), allowNull: false, unique: true },
expiresAt: { type: Sequelize.DATE, allowNull: false },
consumedAt: { type: Sequelize.DATE },
createdAt: Sequelize.DATE, updatedAt: Sequelize.DATE
});


// Users: add emailVerifiedAt, lastLoginAt (optional)
await q.addColumn('Users', 'emailVerifiedAt', { type: Sequelize.DATE, allowNull: true });
await q.addColumn('Users', 'lastLoginAt', { type: Sequelize.DATE, allowNull: true });


// Registrations: link to owner (taxpayer user)
await q.addColumn('Registrations', 'ownerUserId', { type: Sequelize.UUID, allowNull: true });
await q.addIndex('AuthTokens', ['userId']);
await q.addIndex('AuthTokens', ['registrationId']);
},
async down(q) {
await q.removeColumn('Registrations', 'ownerUserId');
await q.removeColumn('Users', 'lastLoginAt');
await q.removeColumn('Users', 'emailVerifiedAt');
await q.dropTable('AuthTokens');
}
};