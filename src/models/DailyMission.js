import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const DailyMission = sequelize.define('DailyMission', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  reward: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  target: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
});

export default DailyMission;
