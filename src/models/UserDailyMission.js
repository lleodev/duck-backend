import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const UserDailyMission = sequelize.define('UserDailyMission', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  progress: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
});

export default UserDailyMission;
