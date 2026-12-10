//El orquestador se arranca directamente.

const app = require("./src/app");

const PORT = process.env.PORT || 8080;

async function iniciar() {
    //Lee el puerto y esta esperando las peticiones.
    app.listen(PORT, () => {
        console.log(`Servidor en http://localhost:${PORT}`);
    });
}

iniciar().catch((error) => {
    console.error("Error al iniciar el servidor:", error);
    process.exit(1);
});
