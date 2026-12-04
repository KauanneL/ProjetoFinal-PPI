const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const controller = require('../controllers/itens.controller');
const autenticar = require('../middleware/auth.middleware');
const router = express.Router();

// Pasta das fotos: backend/uploads (criada automaticamente se não existir)
const pastaUploads = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(pastaUploads, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, pastaUploads),
  filename: (req, file, cb) => {
    const nomeUnico = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, nomeUnico + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // máximo 5 MB
  fileFilter: (req, file, cb) => {
    const permitidos = ['image/jpeg', 'image/png', 'image/webp'];
    cb(null, permitidos.includes(file.mimetype));
  }
});

// Operações públicas
router.get('/devolucoes', autenticar, controller.listarDevolucoes);
router.get('/', controller.listar);
router.get('/:id', controller.buscarPorId);

// Operações exclusivas dos funcionários
router.post('/', autenticar, upload.single('foto'), controller.criar);

router.put('/:id', autenticar, upload.single('foto'), controller.atualizar);

router.patch('/:id/situacao', autenticar, controller.atualizarSituacao);

router.post('/:id/devolucao', autenticar, controller.registrarDevolucao);

router.delete('/:id', autenticar, controller.excluir);
module.exports = router;