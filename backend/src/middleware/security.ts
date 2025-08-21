import { Request, Response, NextFunction } from 'express';

// Middleware de détection d'injection SQL
export const sqlInjectionProtection = (req: Request, res: Response, next: NextFunction): void => {
  const suspiciousPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/gi,
    /(--|\/\*|\*\/|;|'|"|`)/g,
    /(\bOR\s+\d+\s*=\s*\d+|\bAND\s+\d+\s*=\s*\d+)/gi,
    /(\bUNION\s+(ALL\s+)?SELECT)/gi,
    /(\bEXEC\s*\(|\bEXECUTE\s*\()/gi
  ];

  const checkForSQLInjection = (obj: any, path = ''): boolean => {
    if (typeof obj === 'string') {
      return suspiciousPatterns.some(pattern => pattern.test(obj));
    }
    
    if (typeof obj === 'object' && obj !== null) {
      for (const key in obj) {
        if (checkForSQLInjection(obj[key], `${path}.${key}`)) {
          return true;
        }
      }
    }
    
    return false;
  };

  // Vérifier le body, les paramètres et la query string
  if (checkForSQLInjection(req.body) || 
      checkForSQLInjection(req.params) || 
      checkForSQLInjection(req.query)) {
    
    console.warn(`🚨 Tentative d'injection SQL détectée depuis IP: ${req.ip}`);
    console.warn(`📋 URL: ${req.originalUrl}`);
    console.warn(`📋 Body:`, JSON.stringify(req.body, null, 2));
    
    res.status(400).json({
      success: false,
      message: 'Requête non autorisée détectée'
    });
    return;
  }

  next();
};

// Middleware de détection XSS
export const xssProtection = (req: Request, res: Response, next: NextFunction): void => {
  const xssPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /<img[^>]+src[\\s]*=[\\s]*["\']javascript:/gi,
    /<[^>]*\s+on\w+\s*=[^>]*>/gi
  ];

  const checkForXSS = (obj: any): boolean => {
    if (typeof obj === 'string') {
      return xssPatterns.some(pattern => pattern.test(obj));
    }
    
    if (typeof obj === 'object' && obj !== null) {
      for (const key in obj) {
        if (checkForXSS(obj[key])) {
          return true;
        }
      }
    }
    
    return false;
  };

  if (checkForXSS(req.body) || checkForXSS(req.params) || checkForXSS(req.query)) {
    console.warn(`🚨 Tentative XSS détectée depuis IP: ${req.ip}`);
    console.warn(`📋 URL: ${req.originalUrl}`);
    
    res.status(400).json({
      success: false,
      message: 'Contenu non autorisé détecté'
    });
    return;
  }

  next();
};

// Middleware de validation des headers
export const headerValidation = (req: Request, res: Response, next: NextFunction): void => {
  // Vérifier la présence d'un User-Agent valide
  const userAgent = req.get('User-Agent');
  if (!userAgent || userAgent.length < 10) {
    console.warn(`🚨 User-Agent suspect depuis IP: ${req.ip}`);
    res.status(400).json({
      success: false,
      message: 'Requête non valide'
    });
    return;
  }

  // Limiter la taille des headers
  const maxHeaderSize = 8192; // 8KB
  const headersSize = JSON.stringify(req.headers).length;
  if (headersSize > maxHeaderSize) {
    console.warn(`🚨 Headers trop volumineux depuis IP: ${req.ip}`);
    res.status(400).json({
      success: false,
      message: 'Headers trop volumineux'
    });
    return;
  }

  next();
};

// Middleware de logging de sécurité
export const securityLogger = (req: Request, res: Response, next: NextFunction): void => {
  // Logger les requêtes sensibles
  const sensitiveRoutes = ['/api/auth/login', '/api/auth/register', '/api/auth/logout'];
  
  if (sensitiveRoutes.includes(req.path)) {
    console.log(`🔐 ${req.method} ${req.path} depuis IP: ${req.ip} - UA: ${req.get('User-Agent')?.substring(0, 100)}`);
  }

  next();
};
