import { Sequelize } from 'sequelize';
import { config } from '../config/index.js'; // adjust path if needed

export const sequelize = new Sequelize(config.dbUrl, {
  dialect: 'postgres',
  logging: false,
});