//Define todos los endpoints que ofrece el servicio de orquestador.

const express = require("express");
const controller = require("../controllers/orchestrator.controller");

const router = express.Router();

// Comprobar el estado del microservicio
router.get("/health", controller.health);

// Adquirir y almacenar una nueva muestra
router.post("/executions", controller.execution); //es ejecucion completa de la app.

module.exports = router;
