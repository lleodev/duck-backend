import app from './app.js';
import sequelize from './config/db.js';
import { Unit, Lesson, Achievement, DailyMission } from './models/index.js';

const PORT = process.env.PORT || 8082;

const startServer = async () => {
  try {
    console.log('Connecting to PostgreSQL via Sequelize...');
    await sequelize.authenticate();
    console.log('PostgreSQL connection established successfully.');

    // Sync database schema
    await sequelize.sync();
    console.log('Database schema synchronized.');

    // Auto-seed if database is empty
    const unitCount = await Unit.count();
    if (unitCount === 0) {
      console.log('Database is empty! Auto-seeding initial data...');
      
      // Seed Units
      await Unit.bulkCreate([
        {
          id: 'unit-1',
          title: 'Basics',
          description: 'Greetings, simple verbs and first daily expressions.',
          order: 1,
        },
        {
          id: 'unit-2',
          title: 'Travel',
          description: 'Ask for directions, order food and move through a city.',
          order: 2,
        },
      ]);

      // Seed Lessons
      await Lesson.bulkCreate([
        {
          id: 'lesson-1',
          title: 'Hello world',
          type: 'lesson',
          xp: 15,
          order: 1,
          unitId: 'unit-1',
          question: 'Choose the correct translation for "Hello":',
          options: ['Adeus', 'Olá', 'Obrigado', 'Por favor'],
          answer: 'Olá',
        },
        {
          id: 'lesson-2',
          title: 'Simple phrases',
          type: 'lesson',
          xp: 20,
          order: 2,
          unitId: 'unit-1',
          question: 'Choose the correct translation for "Good morning":',
          options: ['Boa noite', 'Bom dia', 'Até logo', 'Obrigado'],
          answer: 'Bom dia',
        },
        {
          id: 'lesson-3',
          title: 'Quick challenge',
          type: 'challenge',
          xp: 30,
          order: 3,
          unitId: 'unit-1',
          question: 'Choose the correct translation for "How are you?":',
          options: ['Como estás?', 'Tudo bem?', 'Qual é o teu nome?', 'Olá'],
          answer: 'Como estás?',
        },
        {
          id: 'lesson-4',
          title: 'People and places',
          type: 'lesson',
          xp: 20,
          order: 4,
          unitId: 'unit-1',
          question: 'Choose the correct translation for "Where is the bathroom?":',
          options: ['Onde fica o hotel?', 'Onde fica a casa de banho?', 'Onde está o aeroporto?', 'Estou perdido'],
          answer: 'Onde fica a casa de banho?',
        },
        {
          id: 'lesson-5',
          title: 'Boss challenge',
          type: 'boss',
          xp: 50,
          order: 5,
          unitId: 'unit-1',
          question: 'Translate: "Good morning, thank you and goodbye!":',
          options: ['Bom dia, obrigado e adeus!', 'Boa noite, de nada e adeus!', 'Olá, de nada e até logo!', 'Bom dia, por favor e adeus!'],
          answer: 'Bom dia, obrigado e adeus!',
        },
        {
          id: 'lesson-6',
          title: 'Airport words',
          type: 'lesson',
          xp: 20,
          order: 1,
          unitId: 'unit-2',
          question: 'Choose the correct translation for "My passport, please.":',
          options: ['O meu passaporte, por favor.', 'A minha mala, por favor.', 'Onde fica o portão?', 'O avião está atrasado.'],
          answer: 'O meu passaporte, por favor.',
        },
        {
          id: 'lesson-7',
          title: 'Hotel check-in',
          type: 'lesson',
          xp: 20,
          order: 2,
          unitId: 'unit-2',
          question: 'Choose the correct translation for "I have a reservation.":',
          options: ['Eu tenho uma reserva.', 'Eu quero um quarto.', 'Onde fica o hotel?', 'Quanto custa a noite?'],
          answer: 'Eu tenho uma reserva.',
        },
        {
          id: 'lesson-8',
          title: 'Travel boss',
          type: 'boss',
          xp: 60,
          order: 3,
          unitId: 'unit-2',
          question: 'Choose the correct translation for "Where is the airport, please?":',
          options: ['Onde fica o hotel, por favor?', 'Onde fica o aeroporto, por favor?', 'Onde está a minha mala?', 'O avião partiu?'],
          answer: 'Onde fica o aeroporto, por favor?',
        },
      ]);

      // Seed Achievements
      await Achievement.bulkCreate([
        {
          id: 'achievement-1',
          title: '18 day streak',
          description: 'Keep learning without missing a day.',
          target: 18,
        },
        {
          id: 'achievement-2',
          title: 'Perfect lesson',
          description: 'Finish a lesson without mistakes.',
          target: 1,
        },
        {
          id: 'achievement-3',
          title: 'XP machine',
          description: 'Earn 500 XP in one week.',
          target: 500,
        },
      ]);

      // Seed Daily Missions
      await DailyMission.bulkCreate([
        {
          id: 'mission-1',
          title: 'Earn 50 XP',
          reward: 20,
          target: 50,
        },
        {
          id: 'mission-2',
          title: 'Complete 2 lessons',
          reward: 30,
          target: 2,
        },
        {
          id: 'mission-3',
          title: 'Review 10 words',
          reward: 15,
          target: 10,
        },
      ]);
      
      console.log('Auto-seeding completed successfully!');
    }

    // Start Express Server
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
