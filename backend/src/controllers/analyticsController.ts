import { Response, NextFunction } from 'express';
import Database from '../config/database';
import { AuthRequest } from '../types/auth';
import { RowDataPacket } from 'mysql2';

export class AnalyticsController {
  private db = Database.getInstance().getPool();

  // Statistiques générales des visiteurs
  async getVisitorStats(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // Statistiques globales
      const [visitorsCount] = await this.db.execute<RowDataPacket[]>(
        'SELECT COUNT(DISTINCT id_visiteur) as total_visitors FROM visiteurs WHERE statut = "actif"'
      );

      const [pagesCount] = await this.db.execute<RowDataPacket[]>(
        'SELECT COUNT(*) as total_pages FROM pages_vues'
      );

      const [sessionsCount] = await this.db.execute<RowDataPacket[]>(
        'SELECT COUNT(*) as total_sessions FROM sessions'
      );

      // Calcul du taux de rebond (sessions avec 1 seule page)
      const [bounceRate] = await this.db.execute<RowDataPacket[]>(
        'SELECT (COUNT(CASE WHEN nb_pages_vues <= 1 THEN 1 END) * 100.0 / COUNT(*)) as bounce_rate FROM sessions'
      );

      // Durée moyenne des sessions
      const [avgDuration] = await this.db.execute<RowDataPacket[]>(
        'SELECT AVG(duree_session) as avg_duration FROM sessions WHERE duree_session > 0'
      );

      // Évolution par rapport à la période précédente (simulation)
      const currentStats = {
        totalVisitors: visitorsCount[0].total_visitors,
        totalPages: pagesCount[0].total_pages,
        totalSessions: sessionsCount[0].total_sessions,
        bounceRate: Math.round(bounceRate[0].bounce_rate || 0),
        avgDuration: Math.round(avgDuration[0].avg_duration || 0),
        
        // Tendances simulées (à remplacer par de vrais calculs)
        visitorsTrend: '+12%',
        pagesTrend: '+8%',
        sessionsTrend: '+15%',
        bounceTrend: '+2%'
      };

      res.json({
        success: true,
        data: currentStats
      });

    } catch (error) {
      console.error('Erreur récupération stats visiteurs:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des statistiques'
      });
    }
  }

  // Analyse géographique
  async getGeographicStats(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // Top des pays
      const [topCountries] = await this.db.execute<RowDataPacket[]>(
        `SELECT pays, COUNT(DISTINCT id_visiteur) as visitors_count 
         FROM visiteurs 
         WHERE statut = 'actif' 
         GROUP BY pays 
         ORDER BY visitors_count DESC 
         LIMIT 5`
      );

      // Top des villes
      const [topCities] = await this.db.execute<RowDataPacket[]>(
        `SELECT ville, pays, COUNT(DISTINCT id_visiteur) as visitors_count 
         FROM visiteurs 
         WHERE statut = 'actif' 
         GROUP BY ville, pays 
         ORDER BY visitors_count DESC 
         LIMIT 10`
      );

      // Répartition par type d'appareil
      const [deviceStats] = await this.db.execute<RowDataPacket[]>(
        `SELECT type_appareil, COUNT(DISTINCT id_visiteur) as count 
         FROM visiteurs 
         WHERE statut = 'actif' 
         GROUP BY type_appareil`
      );

      // Utilisateurs mobiles pourcentage
      const [mobilePercentage] = await this.db.execute<RowDataPacket[]>(
        `SELECT 
           (COUNT(CASE WHEN type_appareil = 'mobile' THEN 1 END) * 100.0 / COUNT(*)) as mobile_percentage
         FROM visiteurs 
         WHERE statut = 'actif'`
      );

      res.json({
        success: true,
        data: {
          topCountries,
          topCities,
          deviceStats,
          mobilePercentage: Math.round(mobilePercentage[0].mobile_percentage || 0)
        }
      });

    } catch (error) {
      console.error('Erreur récupération stats géographiques:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des données géographiques'
      });
    }
  }

  // Sources de trafic
  async getTrafficSources(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // Sources de trafic
      const [trafficSources] = await this.db.execute<RowDataPacket[]>(
        `SELECT source_acquisition, COUNT(DISTINCT id_visiteur) as visitors_count 
         FROM visiteurs 
         WHERE statut = 'actif' AND source_acquisition IS NOT NULL
         GROUP BY source_acquisition 
         ORDER BY visitors_count DESC`
      );

      // Pages les plus consultées
      const [topPages] = await this.db.execute<RowDataPacket[]>(
        `SELECT url_page, COUNT(*) as views_count 
         FROM pages_vues 
         GROUP BY url_page 
         ORDER BY views_count DESC 
         LIMIT 10`
      );

      res.json({
        success: true,
        data: {
          trafficSources,
          topPages
        }
      });

    } catch (error) {
      console.error('Erreur récupération sources trafic:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des sources de trafic'
      });
    }
  }

  // Analyse comportementale
  async getBehaviorStats(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // Interactions par type
      const [interactionTypes] = await this.db.execute<RowDataPacket[]>(
        `SELECT type_interaction, COUNT(*) as count 
         FROM interactions 
         GROUP BY type_interaction 
         ORDER BY count DESC`
      );

      // Profondeur de scroll moyenne
      const [scrollStats] = await this.db.execute<RowDataPacket[]>(
        'SELECT AVG(profondeur_scroll) as avg_scroll FROM pages_vues WHERE profondeur_scroll > 0'
      );

      // Temps passé moyen par page
      const [timeOnPage] = await this.db.execute<RowDataPacket[]>(
        'SELECT AVG(temps_passe_page) as avg_time FROM pages_vues WHERE temps_passe_page > 0'
      );

      // Clics moyens par page
      const [clicksPerPage] = await this.db.execute<RowDataPacket[]>(
        'SELECT AVG(nb_clics_page) as avg_clicks FROM pages_vues WHERE nb_clics_page > 0'
      );

      res.json({
        success: true,
        data: {
          interactionTypes,
          avgScroll: Math.round(scrollStats[0].avg_scroll || 0),
          avgTimeOnPage: Math.round(timeOnPage[0].avg_time || 0),
          avgClicksPerPage: Math.round(clicksPerPage[0].avg_clicks || 0)
        }
      });

    } catch (error) {
      console.error('Erreur récupération stats comportementales:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des données comportementales'
      });
    }
  }

  // Métriques de performance
  async getPerformanceStats(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // Vitesse de chargement moyenne
      const [loadingSpeed] = await this.db.execute<RowDataPacket[]>(
        'SELECT AVG(vitesse_chargement) as avg_loading_speed FROM pages_vues WHERE vitesse_chargement IS NOT NULL'
      );

      // Performance par type d'appareil
      const [performanceByDevice] = await this.db.execute<RowDataPacket[]>(
        `SELECT v.type_appareil, AVG(pv.vitesse_chargement) as avg_speed 
         FROM pages_vues pv 
         JOIN visiteurs v ON pv.id_visiteur = v.id_visiteur 
         WHERE pv.vitesse_chargement IS NOT NULL 
         GROUP BY v.type_appareil`
      );

      // Calcul des scores de performance (simulation basée sur les données réelles)
      const avgSpeed = loadingSpeed[0].avg_loading_speed || 3.0;
      const mobileScore = Math.max(0, Math.min(100, Math.round(100 - (avgSpeed * 15))));
      const desktopScore = Math.max(0, Math.min(100, Math.round(100 - (avgSpeed * 10))));
      const errorRate = Math.round(Math.random() * 2 * 100) / 100; // Simulation

      res.json({
        success: true,
        data: {
          avgLoadingSpeed: Math.round(avgSpeed * 100) / 100,
          mobileScore,
          desktopScore,
          errorRate,
          performanceByDevice,
          trends: {
            loadingSpeed: avgSpeed > 3 ? '+0.2s' : '-0.1s',
            mobileScore: '+5',
            desktopScore: '+3',
            errorRate: '+0.1%'
          }
        }
      });

    } catch (error) {
      console.error('Erreur récupération stats performance:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des métriques de performance'
      });
    }
  }

  // Données pour graphiques temporels
  async getTimeSeriesData(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { period = '7d', metric = 'visitors' } = req.query;

      let dateCondition = '';
      let groupBy = '';
      
      switch (period) {
        case '24h':
          dateCondition = 'DATE(date_premiere_visite) >= DATE_SUB(CURDATE(), INTERVAL 1 DAY)';
          groupBy = 'HOUR(date_premiere_visite)';
          break;
        case '7d':
          dateCondition = 'DATE(date_premiere_visite) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)';
          groupBy = 'DATE(date_premiere_visite)';
          break;
        case '30d':
          dateCondition = 'DATE(date_premiere_visite) >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)';
          groupBy = 'DATE(date_premiere_visite)';
          break;
        default:
          dateCondition = 'DATE(date_premiere_visite) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)';
          groupBy = 'DATE(date_premiere_visite)';
      }

      let query = '';
      switch (metric) {
        case 'visitors':
          query = `SELECT ${groupBy} as period, COUNT(DISTINCT id_visiteur) as value 
                   FROM visiteurs 
                   WHERE ${dateCondition} 
                   GROUP BY ${groupBy} 
                   ORDER BY period`;
          break;
        case 'sessions':
          query = `SELECT ${groupBy.replace('visiteurs', 'sessions').replace('date_premiere_visite', 'date_heure_debut')} as period, COUNT(*) as value 
                   FROM sessions 
                   WHERE ${dateCondition.replace('date_premiere_visite', 'date_heure_debut')} 
                   GROUP BY ${groupBy.replace('visiteurs', 'sessions').replace('date_premiere_visite', 'date_heure_debut')} 
                   ORDER BY period`;
          break;
        case 'pageviews':
          query = `SELECT ${groupBy.replace('visiteurs', 'pages_vues').replace('date_premiere_visite', 'date_heure_vue')} as period, COUNT(*) as value 
                   FROM pages_vues 
                   WHERE ${dateCondition.replace('date_premiere_visite', 'date_heure_vue')} 
                   GROUP BY ${groupBy.replace('visiteurs', 'pages_vues').replace('date_premiere_visite', 'date_heure_vue')} 
                   ORDER BY period`;
          break;
      }

      const [timeSeriesData] = await this.db.execute<RowDataPacket[]>(query);

      res.json({
        success: true,
        data: {
          period,
          metric,
          timeSeries: timeSeriesData
        }
      });

    } catch (error) {
      console.error('Erreur récupération données temporelles:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des données temporelles'
      });
    }
  }
}
