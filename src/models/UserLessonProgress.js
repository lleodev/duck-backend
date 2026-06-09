import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const UserLessonProgress = sequelize.define('UserLessonProgress', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  status: {
    type: DataTypes.ENUM('locked', 'available', 'completed', 'perfect'),
    defaultValue: 'available',
  },
});

export default UserLessonProgress;
