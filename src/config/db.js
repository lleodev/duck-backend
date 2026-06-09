import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const sequelize = new Sequelize(process.env.DATABASE_URL,  
  {
    dialect: 'postgres',
    logging: (msg) => console.log(`[DB] ${msg}`), // Log SQL queries with custom prefixql}`),
    define: {
      timestamps: true,
      underscored: true, // Use snake_case in db, camelCase in Sequelize
    },
  }
);

export default sequelize;
