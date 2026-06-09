import sequelize from '../config/db.js';
import User from './User.js';
import Unit from './Unit.js';
import Lesson from './Lesson.js';
import UserLessonProgress from './UserLessonProgress.js';
import Achievement from './Achievement.js';
import UserAchievement from './UserAchievement.js';
import DailyMission from './DailyMission.js';
import UserDailyMission from './UserDailyMission.js';
import EmailOtp from './EmailOtp.js';

// Associations
Unit.hasMany(Lesson, { foreignKey: 'unitId', as: 'lessons', onDelete: 'CASCADE' });
Lesson.belongsTo(Unit, { foreignKey: 'unitId', as: 'unit' });

User.hasMany(UserLessonProgress, { foreignKey: 'userId', as: 'lessonProgress', onDelete: 'CASCADE' });
UserLessonProgress.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Lesson.hasMany(UserLessonProgress, { foreignKey: 'lessonId', as: 'progress', onDelete: 'CASCADE' });
UserLessonProgress.belongsTo(Lesson, { foreignKey: 'lessonId', as: 'lesson' });

User.hasMany(UserAchievement, { foreignKey: 'userId', as: 'achievements', onDelete: 'CASCADE' });
UserAchievement.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Achievement.hasMany(UserAchievement, { foreignKey: 'achievementId', as: 'userProgress', onDelete: 'CASCADE' });
UserAchievement.belongsTo(Achievement, { foreignKey: 'achievementId', as: 'achievement' });

User.hasMany(UserDailyMission, { foreignKey: 'userId', as: 'dailyMissions', onDelete: 'CASCADE' });
UserDailyMission.belongsTo(User, { foreignKey: 'userId', as: 'user' });

DailyMission.hasMany(UserDailyMission, { foreignKey: 'dailyMissionId', as: 'userProgress', onDelete: 'CASCADE' });
UserDailyMission.belongsTo(DailyMission, { foreignKey: 'dailyMissionId', as: 'dailyMission' });

export {
  sequelize,
  User,
  Unit,
  Lesson,
  UserLessonProgress,
  Achievement,
  UserAchievement,
  DailyMission,
  UserDailyMission,
  EmailOtp,
};
