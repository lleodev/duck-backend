import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const EmailOtp = sequelize.define('EmailOtp', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: true,
    },
  },
  purpose: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'register',
  },
  codeHash: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'code_hash',
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'expires_at',
  },
  attempts: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  consumedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'consumed_at',
  },
});

export default EmailOtp;
