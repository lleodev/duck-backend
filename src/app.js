import express from 'express';
import cors from 'cors';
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

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for development ease, or configure for specific frontend address
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api', learningRoutes);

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
