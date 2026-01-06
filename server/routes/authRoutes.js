import express from 'express';
import { signup, login } from '../controllers/authController.js';

const router = express.Router();

// ✅ Only include routes actively used in your project
router.post('/signup', signup);   // For Secretary and Division Signup
router.post('/login', login);     // For Secretary and Division Login

export default router;
