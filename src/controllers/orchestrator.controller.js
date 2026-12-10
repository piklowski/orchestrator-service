//Para cada endpoint que ofrece, lo traduce a model HTTP.

const orchestratorService = require("../services/orchestrator.service");

// GET /health
function health(req, res) {
    res.status(200).json({
        status: "ok",
        service: "orchestrator-service",
    });
}

// POST /executions
async function execution(req, res) {
    try {
        //Recibe el json combinado con la respuesta. Si todo salbe bien -> OK.
        const resultado = await orchestratorService.execute();
        res.status(200).json(resultado);
    } catch (error) {
        //Si no, lanza error.
        console.error("Error en orchestrator:", error.message);
        const status = error.status || 500;
        res.status(status).json({
            error: error.message,
        });
    }
}

module.exports = {
    health,
    execution,
};
