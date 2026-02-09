const express = require('express');
const router = express.Router();
const solucaoController = require('../controllers/solucaoController');
const { authMiddleware, tecnicoMiddleware } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

// Rotas públicas
router.get('/', solucaoController.listarSolucoes);
router.get('/:id', solucaoController.buscarSolucao);

// Rotas protegidas
router.post('/',
  authMiddleware,
  tecnicoMiddleware,
  upload.array('imagens', 5),
  solucaoController.criarSolucao
);

router.put('/:id',
  authMiddleware,
  tecnicoMiddleware,
  solucaoController.atualizarSolucao
);

router.delete('/:id',
  authMiddleware,
  tecnicoMiddleware,
  solucaoController.excluirSolucao
);

router.post('/:id/salvar',
  authMiddleware,
  solucaoController.salvarMinhaSolucao
);

module.exports = router;