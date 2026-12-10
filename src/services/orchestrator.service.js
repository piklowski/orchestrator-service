//Es el coordinador de todo.

//Establece las rutas de otros servicios a los que debe conectarse.
const ACQUISITION_URL =
    process.env.ACQUISITION_URL || "http://acquisition-service:3001";
const PREDICTION_URL =
    process.env.PREDICTION_URL || "http://prediction-service:3002";

async function execute() {
    //llamada a acquisition-service para obtener los datos de kunna.
    let acqResponse;
    try {
        //fetch va a buscar los datos en acquisition service (concretamente en /samples).

        //fetch abre una conexion http con acquisition-service. Envia la peticion POST para obtener los datos y se queda esperando hasta que acq-service termine y devuelva la respuesta, de la cual luego sacamos los datos como ID y features.

        acqResponse = await fetch(`${ACQUISITION_URL}/samples`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({}),
        });
    } catch (err) {
        const error = new Error("No se pudo conectar con acquisition-service");
        error.status = 502;
        throw error;
    }

    if (!acqResponse.ok) {
        const error = new Error(
            `Error en acquisition-service: ${acqResponse.status}`,
        );
        error.status = 502;
        throw error;
    }

    const sampleData = await acqResponse.json();
    const dataId = sampleData.dataId;
    const features = sampleData.features;

    //comporbacion que el acquisition-service cumple el contrato (devuelve todo lo que tiene que devolver y en su formato).
    if (!dataId || !Array.isArray(features)) {
        const error = new Error(
            "Datos invalidos recibidos de acquisition-service",
        );
        error.status = 502;
        throw error;
    }

    //llamada a prediction-service.
    let predResponse;
    try {
        //se hace fetch igual que en el caso anterior pero ahora se requiere calcular la prediccion.
        predResponse = await fetch(`${PREDICTION_URL}/predictions`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                features: features,
                meta: {
                    dataId: dataId,
                    source: "orchestrator",
                },
            }),
        });
    } catch (err) {
        const error = new Error("No se pudo conectar con prediction-service");
        error.status = 502;
        throw error;
    }

    if (!predResponse.ok) {
        const error = new Error(
            `Error en prediction-service: ${predResponse.status}`,
        );
        error.status = 502;
        throw error;
    }

    //se espera los resultados de la prediccion.
    const predictionData = await predResponse.json();

    //montamos el json de respuesta y lo devolvemos.
    return {
        dataId: dataId,
        predictionId: predictionData.predictionId,
        prediction: predictionData.prediction,
        timestamp: predictionData.timestamp,
    };
}

module.exports = {
    execute,
};
