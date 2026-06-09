import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Achievement, UserAchievement, DailyMission, UserDailyMission, Lesson, UserLessonProgress } from '../models/index.js';

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'super_secret_duck_key_123!', {
    expiresIn: '7d',
  });
};

export const register = async (req, res) => {
  try {
    const { email, password, name, age } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email e palavra-passe são obrigatórios.' });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Este email já está registado.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      password: hashedPassword,
      name: name || email.split('@')[0],
      age: age ? parseInt(age) : null,
      avatar: name ? name.charAt(0).toUpperCase() : 'U',
      streak: 1, // Start with a 1-day streak
      coins: 100, // Initial coins bonus
      xpTotal: 0,
      xpToday: 0,
      accuracy: 100,
      level: 1,
    });

    // Initialize user achievements
    const achievements = await Achievement.findAll();
    const userAchievements = achievements.map((ach) => ({
      userId: user.id,
      achievementId: ach.id,
      progress: 0,
      unlocked: false,
    }));
    await UserAchievement.bulkCreate(userAchievements);

    // Initialize user daily missions
    const missions = await DailyMission.findAll();
    const userMissions = missions.map((mission) => ({
      userId: user.id,
      dailyMissionId: mission.id,
      progress: 0,
    }));
    await UserDailyMission.bulkCreate(userMissions);

    // Initialize first lesson as available
    const firstLesson = await Lesson.findOne({ order: [['order', 'ASC']] });
    if (firstLesson) {
      await UserLessonProgress.create({
        userId: user.id,
        lessonId: firstLesson.id,
        status: 'available',
      });
    }

    const token = generateToken(user.id);

    // Remove password from response
    const userJson = user.toJSON();
    delete userJson.password;

    return res.status(201).json({
      token,
      user: userJson,
    });
  } catch (error) {
    console.error('Erro no registo:', error);
    return res.status(500).json({ error: 'Erro ao criar conta no servidor.' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email e palavra-passe são obrigatórios.' });
    }

    // Support login by email or username (name)
    let user = await User.findOne({ where: { email } });
    if (!user) {
      user = await User.findOne({ where: { name: email } });
    }

    if (!user) {
      return res.status(400).json({ error: 'Credenciais inválidas.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Credenciais inválidas.' });
    }

    const token = generateToken(user.id);

    const userJson = user.toJSON();
    delete userJson.password;

    return res.json({
      token,
      user: userJson,
    });
  } catch (error) {
    console.error('Erro no login:', error);
    return res.status(500).json({ error: 'Erro ao iniciar sessão no servidor.' });
  }
};

export const getProfile = async (req, res) => {
  try {
    const userJson = req.user.toJSON();
    delete userJson.password;
    return res.json(userJson);
  } catch (error) {
    console.error('Erro ao obter perfil:', error);
    return res.status(500).json({ error: 'Erro ao obter dados do utilizador.' });
  }
};
