
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import Database from './config/database';
import authRoutes from './routes/auth';
import { sqlInjectionProtection, xssProtection, headerValidation, securityLogger } from './middleware/security';

// Charger le fichier config.env
dotenv.config({ path: './config.env' });

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares de sécurité renforcés
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
  hsts: {
    maxAge: 31536000, // 1 an
    includeSubDomains: true,
    preload: true
  },
  noSniff: true,
  frameguard: { action: 'deny' },
  xssFilter: true,
  referrerPolicy: { policy: "strict-origin-when-cross-origin" }
}));

// Configuration CORS pour le frontend séparé
app.use(cors({
  origin: [
    'http://localhost:3000',    // Frontend React ou serve
    'http://localhost:5500',    // Live Server pour HTML
    'http://127.0.0.1:5500',   // Alternative Live Server
    'http://localhost:8080',    // Autre port possible
    'http://127.0.0.1:8080'    // Alternative
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
}));

// Rate limiting pour prévenir les attaques par force brute
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limite de 100 requêtes par IP par fenêtre
  message: {
    success: false,
    message: 'Trop de requêtes depuis cette IP, réessayez dans 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 2 * 60 * 1000, // 2 minutes (temporaire pour tests)
  max: 20, // 20 tentatives pour faciliter les tests
  message: {
    success: false,
    message: 'Trop de tentatives de connexion, réessayez dans 2 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Ne compter que les échecs
});

// Middlewares de sécurité supplémentaires
app.use(securityLogger);
app.use(headerValidation);
app.use(generalLimiter);
app.use(express.json({ limit: '1mb' })); // Réduire la limite pour éviter les attaques DoS
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(sqlInjectionProtection);
app.use(xssProtection);
app.use(cookieParser());
app.set('trust proxy', 1);

// Routes API
app.use('/api/auth', authLimiter, authRoutes);

// Importer les routes analytics
import analyticsRoutes from './routes/analytics';
app.use('/api/analytics', analyticsRoutes);

// Route racine - informations de l'API
app.get('/', (req, res) => {
  res.json({
    message: 'API Backend VÆG CONFORMITÉ - Back Office',
    version: '1.0.0',
    database: 'bd_backoffice',
    status: 'API uniquement - Frontend séparé',
    endpoints: {
      auth: {
        login: 'POST /api/auth/login',
        register: 'POST /api/auth/register',
        logout: 'POST /api/auth/logout',
        profile: 'GET /api/auth/profile'
      },
      documentation: 'Consultez le README pour l\'utilisation'
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Backend VÆG CONFORMITÉ opérationnel',
    timestamp: new Date().toISOString(),
    database: 'bd_backoffice',
    architecture: 'API uniquement'
  });
});



// Route 404 pour les endpoints inexistants
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint non trouvé',
    available_endpoints: [
      'GET /',
      'GET /health',
      'POST /api/auth/login',
      'POST /api/auth/register',
      'POST /api/auth/logout',
      'GET /api/auth/profile'
    ]
  });
});

async function startServer() {
  try {
    console.log('🚀 Démarrage du serveur VÆG Backend (API uniquement)...');
    
    const db = Database.getInstance();
    const isConnected = await db.testConnection();
    
    if (!isConnected) {
      throw new Error('Impossible de se connecter à bd_backoffice');
    }

    await db.initializeDatabase();

    app.listen(PORT, () => {
      console.log('\n🎉 Serveur API démarré avec succès !');
      console.log('==========================================');
      console.log(`🌐 API Backend: http://localhost:${PORT}`);
      console.log(`🔐 Endpoint Auth: http://localhost:${PORT}/api/auth`);
      console.log(`🏥 Health check: http://localhost:${PORT}/health`);
      console.log(`📋 Architecture: Backend API + Frontend séparé`);
      console.log('==========================================\n');
      console.log('💡 Pour tester le frontend:');
      console.log('   1. Ouvrez public/index.html dans un navigateur');
      console.log('   2. Ou utilisez Live Server sur le dossier public/');
      console.log('   3. L\'API backend doit être accessible sur http://localhost:5000');
    });
  } catch (error) {
    console.error('❌ Erreur démarrage serveur:', error);
    process.exit(1);
  }
}

startServer();

