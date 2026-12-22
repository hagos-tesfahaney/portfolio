const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const env = require('../config/env');
const corsMiddleware = require('../config/cors');
const { testConnection } = require('../db/database');
const { apiLimiter } = require('./middleware/rateLimiter');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth.routes');
const projectRoutes = require('./routes/project.routes');
const skillRoutes = require('./routes/skill.routes');
const experienceRoutes = require('./routes/experience.routes');
const educationRoutes = require('./routes/education.routes');
const aboutRoutes = require('./routes/about.routes');
const contactRoutes = require('./routes/contact.routes');
const settingsRoutes = require('./routes/settings.routes');

const app = express();

// Trust proxy when deployed behind Nginx / load balancers
app.set('trust proxy', 1);

// Security & HTTP utilities
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(corsMiddleware);

if (!env.isTest) {
  app.use(morgan(env.isProduction ? 'combined' : 'dev'));
}

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Static uploaded assets (CV PDFs, project thumbnails, profile images)
app.use('/uploads', express.static(env.upload.dir));

// Health check with live DB connectivity status
app.get('/health', async (_req, res) => {
  let database = 'connected';
  if (!env.isTest) {
    try {
      await testConnection();
    } catch {
      database = 'disconnected';
    }
  } else {
    database = 'skipped';
  }

  const healthy = database !== 'disconnected';
  res.status(healthy ? 200 : 503).json({
    success: healthy,
    status: healthy ? 'ok' : 'degraded',
    database,
    message: healthy
      ? 'Portfolio API is running.'
      : 'API is running, but MySQL is disconnected.',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

// Rate-limited REST API routes
app.use(env.apiPrefix, apiLimiter);
app.use(`${env.apiPrefix}/auth`, authRoutes);
app.use(`${env.apiPrefix}/projects`, projectRoutes);
app.use(`${env.apiPrefix}/skills`, skillRoutes);
app.use(`${env.apiPrefix}/experience`, experienceRoutes);
app.use(`${env.apiPrefix}/education`, educationRoutes);
app.use(`${env.apiPrefix}/about`, aboutRoutes);
app.use(`${env.apiPrefix}/contact`, contactRoutes);
app.use(`${env.apiPrefix}/settings`, settingsRoutes);

// 404 & centralized error handler
app.use(notFound);
app.use(errorHandler);

module.exports = app;
