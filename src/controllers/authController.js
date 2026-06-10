import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';
import { User, Achievement, UserAchievement, DailyMission, UserDailyMission, Lesson, UserLessonProgress, EmailOtp } from '../models/index.js';
import { sendRegisterOtpEmail } from '../services/emailService.js';
import { verifyFirebaseIdToken } from '../services/firebaseAuthService.js';

const OTP_EXPIRATION_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'super_secret_duck_key_123!', {
    expiresIn: '7d',
  });
};

const normalizeEmail = (email) => String(email).trim().toLowerCase();

const generateOtp = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

const hashOtp = (otp) => {
  return crypto.createHash('sha256').update(otp).digest('hex');
};

export const requestRegisterOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'Email é obrigatório.' });
    }

    const normalizedEmail = normalizeEmail(email);
    const existingUser = await User.findOne({ where: { email: normalizedEmail } });
    if (existingUser) {
      return res.status(400).json({ error: 'Este email já está registado.' });
    }

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + OTP_EXPIRATION_MINUTES * 60 * 1000);

    await EmailOtp.destroy({
      where: {
        email: normalizedEmail,
        purpose: 'register',
        consumedAt: null,
      },
    });

    await EmailOtp.create({
      email: normalizedEmail,
      purpose: 'register',
      codeHash: hashOtp(otp),
      expiresAt,
    });

    await sendRegisterOtpEmail(normalizedEmail, otp);

    return res.status(201).json({
      message: 'Código de verificação enviado para o email.',
      expiresInMinutes: OTP_EXPIRATION_MINUTES,
    });
  } catch (error) {
    console.error('Erro ao enviar OTP de registo:', error);
    return res.status(500).json({ error: 'Erro ao enviar código de verificação.' });
  }
};

const validateRegisterOtp = async (email, otp) => {
  const normalizedEmail = normalizeEmail(email);
  const otpRecord = await EmailOtp.findOne({
    where: {
      email: normalizedEmail,
      purpose: 'register',
      consumedAt: null,
      expiresAt: {
        [Op.gt]: new Date(),
      },
    },
    order: [['createdAt', 'DESC']],
  });

  if (!otpRecord) {
    return { valid: false, error: 'Código inválido ou expirado.' };
  }

  if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
    return { valid: false, error: 'Limite de tentativas excedido. Solicita um novo código.' };
  }

  const normalizedOtp = String(otp).trim();
  const isValid = otpRecord.codeHash === hashOtp(normalizedOtp);
  if (!isValid) {
    otpRecord.attempts += 1;
    await otpRecord.save();
    return { valid: false, error: 'Código inválido ou expirado.' };
  }

  otpRecord.consumedAt = new Date();
  await otpRecord.save();
  return { valid: true };
};

export const register = async (req, res) => {
  try {
    const { email, password, name, age, otp } = req.body;

    if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
      return res.status(400).json({ error: 'Email e palavra-passe são obrigatórios.' });
    }

    if (!otp || !/^\d{6}$/.test(String(otp).trim())) {
      return res.status(400).json({ error: 'Código de verificação é obrigatório.' });
    }

    const normalizedEmail = normalizeEmail(email);
    const existingUser = await User.findOne({ where: { email: normalizedEmail } });
    if (existingUser) {
      return res.status(400).json({ error: 'Este email já está registado.' });
    }

    const otpValidation = await validateRegisterOtp(normalizedEmail, otp);
    if (!otpValidation.valid) {
      return res.status(400).json({ error: otpValidation.error });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      email: normalizedEmail,
      password: hashedPassword,
      name: name || normalizedEmail.split('@')[0],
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

export const updateProfile = async (req, res) => {
  try {
    const user = req.user;
    const { name, email, password, age } = req.body;

    if (name) {
      user.name = name;
    }

    if (email) {
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== user.email) {
        const existingUser = await User.findOne({ where: { email: normalizedEmail } });
        if (existingUser) {
          return res.status(400).json({ error: 'Este email já está registado por outro utilizador.' });
        }
        user.email = normalizedEmail;
      }
    }

    if (age !== undefined) {
      user.age = age ? parseInt(age) : null;
    }

    if (password && password.trim() !== '') {
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();

    const userJson = user.toJSON();
    delete userJson.password;

    return res.json(userJson);
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    return res.status(500).json({ error: 'Erro ao atualizar dados do perfil.' });
  }
};

export const googleLogin = async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ error: 'Token de ID é obrigatório.' });
    }

    let decoded;
    try {
      decoded = await verifyFirebaseIdToken(idToken);
    } catch (err) {
      console.error('Erro ao verificar token Firebase:', err);
      return res.status(401).json({ error: 'Token inválido ou expirado.' });
    }

    const { email, name, picture } = decoded;
    if (!email) {
      return res.status(400).json({ error: 'O token de ID não contém um email válido.' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check if user already exists
    let user = await User.findOne({ where: { email: normalizedEmail } });
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      // Generate a secure random password since password field is required in database
      const randomPassword = crypto.randomBytes(32).toString('hex');
      const hashedPassword = await bcrypt.hash(randomPassword, 10);

      user = await User.create({
        email: normalizedEmail,
        password: hashedPassword,
        name: name || normalizedEmail.split('@')[0],
        avatar: picture || (name ? name.charAt(0).toUpperCase() : 'U'),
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
    }

    const token = generateToken(user.id);

    // Remove password from response
    const userJson = user.toJSON();
    delete userJson.password;

    return res.status(isNewUser ? 201 : 200).json({
      token,
      user: userJson,
      isNewUser,
    });
  } catch (error) {
    console.error('Erro no login com Google:', error);
    return res.status(500).json({ error: 'Erro ao iniciar sessão com Google no servidor.' });
  }
};
