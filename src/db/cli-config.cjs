require('dotenv').config();

module.exports = {
  development: {
    url: `postgresql://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}/${process.env.DB_NAME}` || 'postgres://localhost:5432/urcw_reg_service',
    dialect: 'postgres',
  },
  test: {
    url: process.env.DATABASE_URL_TEST || 'postgres://localhost:5432/taxreg_test',
    dialect: 'postgres',
  },
  production: {
    url: `postgresql://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}/${process.env.DB_NAME}`,
    dialect: 'postgres',
    dialectOptions: process.env.PGSSLMODE ? { ssl: { require: true, rejectUnauthorized: false } } : {},
  },
};