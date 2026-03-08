// Boilerplate routes for Sweet Bonanza game

const express = require('express');

// Dependencies (controller, service, model) are wired here so that
// the rest of the app can simply mount this router.
const SweetBonanzaModel = require('../models/sweetBonanzaModel');
const SweetBonanzaService = require('../services/sweetBonanzaService');
const SweetBonanzaController = require('../controllers/sweetBonanzaController');

const router = express.Router();

const sweetBonanzaModel = new SweetBonanzaModel();
const sweetBonanzaService = new SweetBonanzaService(sweetBonanzaModel);
const sweetBonanzaController = new SweetBonanzaController(sweetBonanzaService);

// TODO: register controller methods as route handlers
// e.g. router.post('/start', (req, res, next) => sweetBonanzaController.start(req, res, next));

module.exports = router;
