import {
  Unit,
  Lesson,
  UserLessonProgress,
  Achievement,
  UserAchievement,
  DailyMission,
  UserDailyMission,
  User,
} from '../models/index.js';
import { Op } from 'sequelize';

export const getDashboardData = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. Fetch user profile
    const user = req.user;

    // 2. Fetch daily missions with user progress
    const userMissions = await UserDailyMission.findAll({
      where: { userId },
      include: [
        {
          model: DailyMission,
          as: 'dailyMission',
        },
      ],
    });

    const missions = userMissions.map((um) => ({
      id: um.dailyMission.id,
      title: um.dailyMission.title,
      reward: um.dailyMission.reward,
      progress: um.progress,
      target: um.dailyMission.target,
    }));

    // 3. Fetch achievements with user progress
    const userAchievements = await UserAchievement.findAll({
      where: { userId },
      include: [
        {
          model: Achievement,
          as: 'achievement',
        },
      ],
    });

    const achievements = userAchievements.map((ua) => ({
      id: ua.achievement.id,
      title: ua.achievement.title,
      description: ua.achievement.description,
      unlocked: ua.unlocked,
      progress: ua.progress,
      target: ua.achievement.target,
    }));

    // 4. Find current active unit
    // First we check user's lesson progress to find a lesson that is 'available'
    const availableProgress = await UserLessonProgress.findOne({
      where: { userId, status: 'available' },
      include: [
        {
          model: Lesson,
          as: 'lesson',
          include: [{ model: Unit, as: 'unit' }],
        },
      ],
    });

    let currentUnit = null;
    if (availableProgress && availableProgress.lesson && availableProgress.lesson.unit) {
      currentUnit = availableProgress.lesson.unit;
    } else {
      // Fallback: get the first unit
      currentUnit = await Unit.findOne({ order: [['order', 'ASC']] });
    }

    // Include lessons in the current unit to match the frontend expectations
    let serializedUnit = null;
    if (currentUnit) {
      const lessons = await Lesson.findAll({
        where: { unitId: currentUnit.id },
        order: [['order', 'ASC']],
      });

      const progresses = await UserLessonProgress.findAll({
        where: {
          userId,
          lessonId: { [Op.in]: lessons.map((l) => l.id) },
        },
      });

      const serializedLessons = lessons.map((lesson) => {
        const prog = progresses.find((p) => p.lessonId === lesson.id);
        return {
          id: lesson.id,
          title: lesson.title,
          type: lesson.type,
          xp: lesson.xp,
          status: prog ? prog.status : 'locked',
        };
      });

      serializedUnit = {
        id: currentUnit.id,
        title: currentUnit.title,
        description: currentUnit.description,
        lessons: serializedLessons,
      };
    }

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        avatar: user.avatar,
        language: user.language,
        level: user.level,
        xpTotal: user.xpTotal,
        xpToday: user.xpToday,
        streak: user.streak,
        coins: user.coins,
        accuracy: user.accuracy,
      },
      missions,
      achievements,
      currentUnit: serializedUnit,
    });
  } catch (error) {
    console.error('Erro ao obter painel:', error);
    return res.status(500).json({ error: 'Erro ao carregar dados do painel.' });
  }
};

export const getLearningMap = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch all units ordered
    const units = await Unit.findAll({
      order: [['order', 'ASC']],
    });

    // Fetch all lessons
    const lessons = await Lesson.findAll({
      order: [['order', 'ASC']],
    });

    // Fetch user progress for all lessons
    const progresses = await UserLessonProgress.findAll({
      where: { userId },
    });

    // Build map
    const learningMap = units.map((unit) => {
      const unitLessons = lessons.filter((l) => l.unitId === unit.id);
      
      const serializedLessons = unitLessons.map((lesson) => {
        const prog = progresses.find((p) => p.lessonId === lesson.id);
        return {
          id: lesson.id,
          title: lesson.title,
          type: lesson.type,
          xp: lesson.xp,
          status: prog ? prog.status : 'locked',
        };
      });

      return {
        id: unit.id,
        title: unit.title,
        description: unit.description,
        lessons: serializedLessons,
      };
    });

    return res.json(learningMap);
  } catch (error) {
    console.error('Erro ao obter mapa:', error);
    return res.status(500).json({ error: 'Erro ao carregar mapa de aprendizagem.' });
  }
};

export const getRanking = async (req, res) => {
  try {
    const users = await User.findAll({
      order: [['xpTotal', 'DESC']],
      limit: 50,
    });

    const ranking = users.map((u, index) => ({
      id: u.id,
      name: u.name,
      avatar: u.avatar,
      xp: u.xpTotal,
      rank: index + 1,
    }));

    return res.json(ranking);
  } catch (error) {
    console.error('Erro ao obter ranking:', error);
    return res.status(500).json({ error: 'Erro ao carregar ranking.' });
  }
};

export const getLessonSession = async (req, res) => {
  try {
    const { lessonId } = req.params;

    const lesson = await Lesson.findByPk(lessonId);
    if (!lesson) {
      return res.status(404).json({ error: 'Lição não encontrada.' });
    }

    // Return the questions format expected by the frontend
    return res.json({
      id: lesson.id,
      title: lesson.title,
      progress: 42,
      hearts: 5,
      xp: lesson.xp,
      question: lesson.question || 'Escolha a tradução correta para a expressão.',
      options: lesson.options || ['Opção A', 'Opção B', 'Opção C', 'Opção D'],
      answer: lesson.answer || 'Opção A',
      exerciseTypes: [
        'Múltipla escolha',
        'Completar frase',
        'Revisão',
      ],
    });
  } catch (error) {
    console.error('Erro ao obter lição:', error);
    return res.status(500).json({ error: 'Erro ao carregar lição.' });
  }
};

export const completeLessonSession = async (req, res) => {
  try {
    const userId = req.user.id;
    const { lessonId } = req.params;
    const { xpSession, hearts, accuracy } = req.body;

    const lesson = await Lesson.findByPk(lessonId);
    if (!lesson) {
      return res.status(404).json({ error: 'Lição não encontrada.' });
    }

    const earnedXp = xpSession || lesson.xp;
    const finalAccuracy = accuracy !== undefined ? accuracy : 100;
    const remainingHearts = hearts !== undefined ? hearts : 5;

    // 1. Update user statistics
    const user = req.user;
    user.xpTotal += earnedXp;
    user.xpToday += earnedXp;
    user.coins += remainingHearts >= 5 ? 15 : 10; // Bonus for perfect lesson
    user.accuracy = Math.round((user.accuracy + finalAccuracy) / 2);
    
    // Level calculation formula: level = floor(xpTotal / 500) + 1
    const newLevel = Math.floor(user.xpTotal / 500) + 1;
    if (newLevel > user.level) {
      user.level = newLevel;
    }
    
    await user.save();

    // 2. Mark this lesson as completed/perfect
    const isPerfect = remainingHearts >= 5 && finalAccuracy === 100;
    const status = isPerfect ? 'perfect' : 'completed';

    const [progress, created] = await UserLessonProgress.findOrCreate({
      where: { userId, lessonId },
      defaults: { status },
    });

    if (!created) {
      progress.status = status;
      await progress.save();
    }

    // 3. Unlock the next lesson
    // Find all lessons sorted by Unit order and Lesson order
    const allLessons = await Lesson.findAll({
      include: [{ model: Unit, as: 'unit' }],
      order: [
        [{ model: Unit, as: 'unit' }, 'order', 'ASC'],
        ['order', 'ASC'],
      ],
    });

    const currentIndex = allLessons.findIndex((l) => l.id === lessonId);
    if (currentIndex !== -1 && currentIndex < allLessons.length - 1) {
      const nextLesson = allLessons[currentIndex + 1];
      
      // Check if progress already exists for next lesson. If not, mark as available.
      const [nextProgress, nextCreated] = await UserLessonProgress.findOrCreate({
        where: { userId, lessonId: nextLesson.id },
        defaults: { status: 'available' },
      });

      if (!nextCreated && nextProgress.status === 'locked') {
        nextProgress.status = 'available';
        await nextProgress.save();
      }
    }

    // 4. Update Daily Missions
    // Mission 1: Earn 50 XP
    const mission1 = await UserDailyMission.findOne({
      where: { userId },
      include: [{ model: DailyMission, as: 'dailyMission', where: { id: 'mission-1' } }],
    });
    if (mission1) {
      mission1.progress = Math.min(mission1.dailyMission.target, mission1.progress + earnedXp);
      await mission1.save();
    }

    // Mission 2: Complete 2 lessons
    const mission2 = await UserDailyMission.findOne({
      where: { userId },
      include: [{ model: DailyMission, as: 'dailyMission', where: { id: 'mission-2' } }],
    });
    if (mission2) {
      mission2.progress = Math.min(mission2.dailyMission.target, mission2.progress + 1);
      await mission2.save();
    }

    // 5. Update Achievements
    // Achievement 1: Streak (mocking update - increase streak or keep)
    const ach1 = await UserAchievement.findOne({
      where: { userId },
      include: [{ model: Achievement, as: 'achievement', where: { id: 'achievement-1' } }],
    });
    if (ach1) {
      ach1.progress = user.streak;
      if (ach1.progress >= ach1.achievement.target) {
        ach1.unlocked = true;
      }
      await ach1.save();
    }

    // Achievement 2: Perfect lesson
    if (isPerfect) {
      const ach2 = await UserAchievement.findOne({
        where: { userId },
        include: [{ model: Achievement, as: 'achievement', where: { id: 'achievement-2' } }],
      });
      if (ach2) {
        ach2.progress = 1;
        ach2.unlocked = true;
        await ach2.save();
      }
    }

    // Achievement 3: XP Machine
    const ach3 = await UserAchievement.findOne({
      where: { userId },
      include: [{ model: Achievement, as: 'achievement', where: { id: 'achievement-3' } }],
    });
    if (ach3) {
      ach3.progress = Math.min(ach3.achievement.target, ach3.progress + earnedXp);
      if (ach3.progress >= ach3.achievement.target) {
        ach3.unlocked = true;
      }
      await ach3.save();
    }

    return res.json({
      success: true,
      message: 'Lição concluída com sucesso!',
      xpEarned: earnedXp,
      coinsEarned: remainingHearts >= 5 ? 15 : 10,
      user: {
        xpTotal: user.xpTotal,
        xpToday: user.xpToday,
        coins: user.coins,
        level: user.level,
        accuracy: user.accuracy,
      },
    });
  } catch (error) {
    console.error('Erro ao completar lição:', error);
    return res.status(500).json({ error: 'Erro ao salvar conclusão da lição.' });
  }
};
