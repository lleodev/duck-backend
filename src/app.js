import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/authRoutes.js';
import learningRoutes from './routes/learningRoutes.js';

const app = express();

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[HTTP] ${new Date().toISOString()} - ${req.method} ${req.originalUrl} - Status: ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// Helmet security headers
app.use(helmet());

// Global Rate Limiter (200 requests per 15 mins)
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Excedeu o limite de requisições. Por favor, tente mais tarde.' },
});

// Authentication Rate Limiter (15 attempts per 15 mins to prevent brute force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Muitas tentativas de login ou registo. Por favor, tente novamente após 15 minutos.' },
});

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for development ease, or configure for specific frontend address
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

// Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api', globalLimiter, learningRoutes);

// Base Route
app.get('/', (req, res) => {
  res.json({ message: 'DuckLingo API is online!' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Algo correu mal no servidor!' });
});

export default app;
