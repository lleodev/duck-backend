import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const UserAchievement = sequelize.define('UserAchievement', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  progress: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  unlocked: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
});

export default UserAchievement;
