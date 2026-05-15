const express = require('express');
const router = express.Router();

const pizzaController = require('../controllers/pizzaController');

router.post('/', pizzaController.registrarPedido);
router.get('/lista', pizzaController.listarPedidos);

module.exports = router;