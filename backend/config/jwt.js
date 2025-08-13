"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.JWTConfig = void 0;
const jwt = __importStar(require("jsonwebtoken"));
class JWTConfig {
    static generateAccessToken(payload) {
        return jwt.sign(payload, this.JWT_SECRET, { expiresIn: this.JWT_EXPIRES_IN });
    }
    static verifyAccessToken(token) {
        try {
            return jwt.verify(token, this.JWT_SECRET, {
                issuer: 'vaeg-conformite-backoffice',
                audience: 'vaeg-admin-panel'
            });
        }
        catch (error) {
            throw new Error('Token invalide ou expiré');
        }
    }
    static refreshToken(oldToken) {
        try {
            const decoded = this.verifyAccessToken(oldToken);
            const { iat, exp, ...payload } = decoded;
            return this.generateAccessToken(payload);
        }
        catch (error) {
            throw new Error('Impossible de rafraîchir le token');
        }
    }
    static getTokenExpiration() {
        const expiresIn = this.JWT_EXPIRES_IN;
        if (expiresIn.includes('h')) {
            return parseInt(expiresIn) * 60 * 60 * 1000;
        }
        else if (expiresIn.includes('d')) {
            return parseInt(expiresIn) * 24 * 60 * 60 * 1000;
        }
        return 24 * 60 * 60 * 1000;
    }
}
exports.JWTConfig = JWTConfig;
JWTConfig.JWT_SECRET = process.env.JWT_SECRET || 'vaeg_conformite_secret_2024';
JWTConfig.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
//# sourceMappingURL=jwt.js.map