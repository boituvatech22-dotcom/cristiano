const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authMiddleware } = require('../middlewares/auth');

// Validações
const validarLogin = [
  body('email').isEmail().normalizeEmail(),
  body('senha').isLength({ min: 6 })
];

const validarRegistro = [
  body('nome').trim().isLength({ min: 3 }),
  body('email').isEmail().normalizeEmail(),
  body('senha').isLength({ min: 6 }),
  body('tipo').optional().isIn(['admin', 'tecnico', 'assistente'])
];

// Rotas públicas
router.post('/login', validarLogin, authController.login);
router.post('/registrar', validarRegistro, authController.registrar);

// Rotas protegidas
router.get('/perfil', authMiddleware, authController.perfil);
router.put('/perfil', authMiddleware, authController.atualizarPerfil);

module.exports = router;