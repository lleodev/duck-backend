import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
    keepAlive: true,
  },
  pool: {
    max: 10,
    min: 2,
    acquire: 40000,
    idle: 30000,
  },
  retry: {
    match: [
      /ConnectionError/,
      /SequelizeConnectionError/,
      /SequelizeConnectionRefusedError/,
      /SequelizeHostNotFoundError/,
      /SequelizeHostNotReachableError/,
      /SequelizeInvalidConnectionError/,
      /SequelizeConnectionTimedOutError/,
      /TimeoutError/,
      /ETIMEDOUT/
    ],
    max: 5,
  },
  logging: (msg) => console.log(`[DB] ${msg}`),
  define: {
    timestamps: true,
    underscored: true,
  },
});

export default sequelize;
