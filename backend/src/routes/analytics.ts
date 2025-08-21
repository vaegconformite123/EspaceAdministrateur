import express from 'express';
import { AnalyticsController } from '../controllers/analyticsController';
import { authMiddleware, requireReadAccess } from '../middleware/auth';

const router = express.Router();
const analyticsController = new AnalyticsController();

// Toutes les routes analytics nécessitent une authentification
router.use(authMiddleware);
router.use(requireReadAccess);

// Routes analytics
router.get('/visitors', analyticsController.getVisitorStats.bind(analyticsController));
router.get('/geographic', analyticsController.getGeographicStats.bind(analyticsController));
router.get('/traffic', analyticsController.getTrafficSources.bind(analyticsController));
router.get('/behavior', analyticsController.getBehaviorStats.bind(analyticsController));
router.get('/performance', analyticsController.getPerformanceStats.bind(analyticsController));
router.get('/timeseries', analyticsController.getTimeSeriesData.bind(analyticsController));

export default router;

