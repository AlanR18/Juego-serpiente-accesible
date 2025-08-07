const calendarioBody = document.getElementById("calendario-body");
const encabezado = document.getElementById("mes-anio");

const fechaActual = new Date();
const anio = fechaActual.getFullYear();
const mes = fechaActual.getMonth();

const nombresMeses = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

function generarCalendario(anio, mes) {
  encabezado.textContent = `${nombresMeses[mes]} ${anio}`;
  calendarioBody.innerHTML = ""; // Limpiar antes de generar

  const primerDia = new Date(anio, mes, 1).getDay();
  const totalDias = new Date(anio, mes + 1, 0).getDate();

  let fecha = 1;
  for (let i = 0; i < 6; i++) {
    let fila = document.createElement("tr");

    for (let j = 0; j < 7; j++) {
      let celda = document.createElement("td");

      if (i === 0 && j < primerDia) {
        celda.textContent = "";
      } else if (fecha > totalDias) {
        break;
      } else {
        celda.textContent = fecha;
        if (
          fecha === fechaActual.getDate() &&
          mes === fechaActual.getMonth() &&
          anio === fechaActual.getFullYear()
        ) {
          celda.classList.add("hoy");
        }
        fecha++;
      }

      fila.appendChild(celda);
    }

    calendarioBody.appendChild(fila);
  }
}

generarCalendario(anio, mes);
