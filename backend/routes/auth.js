"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authController_1 = require("../controllers/authController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
const authController = new authController_1.AuthController();
router.post('/login', authController.login.bind(authController));
router.post('/register', authController.register.bind(authController));
router.use(auth_1.authMiddleware);
router.post('/logout', authController.logout.bind(authController));
router.get('/profile', authController.getProfile.bind(authController));
exports.default = router;
//# sourceMappingURL=auth.js.map