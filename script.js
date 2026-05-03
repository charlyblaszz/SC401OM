let preguntas = [];
let preguntaActual = 0;
let puntaje = 0;
let respondida = false;

fetch("preguntas.json")
    .then(r => r.json())
    .then(data => {
        preguntas = data;
        mostrarPregunta();
    });

function mostrarPregunta() {
    respondida = false;

    const p = preguntas[preguntaActual];

    document.getElementById("numeroPregunta").innerText =
        `Pregunta ${preguntaActual + 1} de ${preguntas.length}`;

    document.getElementById("textoPregunta").innerText = p.pregunta;

    const opcionesDiv = document.getElementById("opciones");
    opcionesDiv.innerHTML = "";

    // ✅ PREGUNTAS YES / NO (Verdadero / Falso)
    if (p.tipo === "yesno") {
        p.afirmaciones.forEach((af, index) => {
            opcionesDiv.innerHTML += `
                <div style="margin-bottom: 12px;">
                    <strong>${af.texto}</strong><br>
                    <label>
                        <input type="radio" name="af_${index}" value="Sí">
                        Sí
                    </label>
                    <label style="margin-left:15px;">
                        <input type="radio" name="af_${index}" value="No">
                        No
                    </label>
                </div>
            `;
        });
    }
    // ✅ PREGUNTAS DE OPCIÓN MÚLTIPLE (como ya las tenías)
    else {
        for (let key in p.opciones) {
            opcionesDiv.innerHTML += `
                <label>
                    <input type="radio" name="respuesta" value="${key}">
                    ${key}. ${p.opciones[key]}
                </label><br>
            `;
        }
    }

    document.getElementById("resultado").innerText = "";
}

function verificarRespuesta() {
    if (respondida) return;

    const p = preguntas[preguntaActual];

    // ✅ YES / NO
    if (p.tipo === "yesno") {
        let todoCorrecto = true;

        for (let i = 0; i < p.afirmaciones.length; i++) {
            const radios = document.getElementsByName(`af_${i}`);
            let seleccion = "";

            for (let r of radios) {
                if (r.checked) {
                    seleccion = r.value;
                    break;
                }
            }

            if (seleccion === "") {
                document.getElementById("resultado").innerText =
                    "⚠️ Responde todas las afirmaciones.";
                return;
            }

            if (seleccion !== p.afirmaciones[i].respuestaCorrecta) {
                todoCorrecto = false;
            }
        }

        respondida = true;

        if (todoCorrecto) {
            puntaje++;
            document.getElementById("resultado").innerText =
                "✅ Todas las afirmaciones son correctas.";
        } else {
            document.getElementById("resultado").innerText =
                "❌ Hay una o más afirmaciones incorrectas.";
        }

        return;
    }

    // ✅ OPCIÓN MÚLTIPLE (lógica original)
    const opciones = document.getElementsByName("respuesta");
    let respuestaUsuario = "";

    for (let opcion of opciones) {
        if (opcion.checked) {
            respuestaUsuario = opcion.value;
            break;
        }
    }

    if (respuestaUsuario === "") {
        document.getElementById("resultado").innerText =
            "⚠️ Selecciona una respuesta.";
        return;
    }

    respondida = true;

    const correcta = p.respuestaCorrecta;
    const explicacion = p.explicacion;

    if (respuestaUsuario === correcta) {
        puntaje++;
        document.getElementById("resultado").innerText =
            `✅ Correcto\n\n${explicacion}`;
    } else {
        document.getElementById("resultado").innerText =
            `❌ Incorrecto\n\n${explicacion}`;
    }
}

function siguientePregunta() {
    if (!respondida) {
        document.getElementById("resultado").innerText =
            "⚠️ Debes responder la pregunta antes de continuar.";
        return;
    }

    if (preguntaActual < preguntas.length - 1) {
        preguntaActual++;
        mostrarPregunta();
    } else {
        mostrarResultadoFinal();
    }
}
function saltarPregunta() {
    // No suma puntaje
    respondida = true;

    if (preguntaActual < preguntas.length - 1) {
        preguntaActual++;
        mostrarPregunta();
    } else {
        mostrarResultadoFinal();
    }
}

function mostrarResultadoFinal() {
    document.getElementById("numeroPregunta").innerText = "Examen finalizado";
    document.getElementById("textoPregunta").innerText =
        `Tu calificación final es: ${puntaje} de ${preguntas.length}`;

    document.getElementById("opciones").innerHTML = "";

    const porcentaje = Math.round((puntaje / preguntas.length) * 100);

    document.getElementById("resultado").innerText =
        `Resultado: ${porcentaje}%\n` +
        (porcentaje >= 70 ? "🎉 APROBADO" : "❌ NO APROBADO");

    document.getElementById("btnReiniciar").style.display = "inline-block";
}

function reiniciarExamen() {
    preguntaActual = 0;
    puntaje = 0;
    respondida = false;

    document.getElementById("btnReiniciar").style.display = "none";
    document.getElementById("resultado").innerText = "";

    mostrarPregunta();
}