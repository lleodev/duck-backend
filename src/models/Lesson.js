import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Lesson = sequelize.define('Lesson', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  type: {
    type: DataTypes.ENUM('lesson', 'challenge', 'boss'),
    defaultValue: 'lesson',
  },
  xp: {
    type: DataTypes.INTEGER,
    defaultValue: 20,
  },
  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  question: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  options: {
    type: DataTypes.JSON, // JSON array of options
    allowNull: true,
  },
  answer: {
    type: DataTypes.STRING,
    allowNull: true,
  },
});

export default Lesson;
