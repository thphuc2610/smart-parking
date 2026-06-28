const { Sequelize } = require('sequelize');
const logger = require('../utils/logger');

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'mysql',
    logging: (msg) => logger.debug(msg),
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

const connectSQL = async () => {
  try {
    await sequelize.authenticate();
    logger.info('SQL Database connected successfully (Percona/MySQL).');
  } catch (error) {
    logger.error('Unable to connect to the SQL database:', error);
  }
};

module.exports = { sequelize, connectSQL };
