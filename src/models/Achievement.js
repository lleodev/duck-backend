import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Achievement = sequelize.define('Achievement', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  target: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
});

export default Achievement;
