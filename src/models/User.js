import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  age: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  avatar: {
    type: DataTypes.STRING,
    defaultValue: 'P',
  },
  language: {
    type: DataTypes.STRING,
    defaultValue: 'English',
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  xpTotal: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'xp_total',
  },
  xpToday: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'xp_today',
  },
  streak: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  coins: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  accuracy: {
    type: DataTypes.INTEGER,
    defaultValue: 100,
  },
});

export default User;
