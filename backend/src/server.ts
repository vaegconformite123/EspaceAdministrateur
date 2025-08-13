
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import Database from './config/database';
import authRoutes from './routes/auth';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares de sécurité
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Configuration CORS pour le frontend séparé
app.use(cors({
  origin: [
    'http://localhost:3000',    // Frontend React (si utilisé)
    'http://localhost:5500',    // Live Server pour HTML
    'http://127.0.0.1:5500',   // Alternative Live Server
    'http://localhost:8080',    // Autre port possible
    'http://127.0.0.1:8080'    // Alternative
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.set('trust proxy', 1);

// Routes API uniquement
app.use('/api/auth', authRoutes);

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
      console.log('   1. Ouvrez admin-frontend/Public/index.html dans un navigateur');
      console.log('   2. Ou utilisez Live Server sur le dossier admin-frontend/Public/');
      console.log('   3. L\'API backend doit être accessible sur http://localhost:5000');
    });
  } catch (error) {
    console.error('❌ Erreur démarrage serveur:', error);
    process.exit(1);
  }
}

startServer();
