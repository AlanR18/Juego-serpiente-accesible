class CalendarioEventos {
  constructor() {
    this.fechaActual = new Date();
    this.eventos = JSON.parse(localStorage.getItem("eventos")) || {};
    this.fechaSeleccionada = null;
    this.editandoEvento = null;

    this.nombresMeses = [
      "Enero",
      "Febrero",
      "Marzo",
      "Abril",
      "Mayo",
      "Junio",
      "Julio",
      "Agosto",
      "Septiembre",
      "Octubre",
      "Noviembre",
      "Diciembre",
    ];

    this.inicializar();
  }

  inicializar() {
    this.renderizarCalendario();
    this.configurarEventListeners();
  }

  configurarEventListeners() {
    // Navegación del calendario
    document
      .getElementById("prevBtn")
      .addEventListener("click", () => this.mesAnterior());
    document
      .getElementById("nextBtn")
      .addEventListener("click", () => this.mesSiguiente());
    document
      .getElementById("todayBtn")
      .addEventListener("click", () => this.irAHoy());

    // Modal de eventos
    document
      .getElementById("createEventBtn")
      .addEventListener("click", () => this.abrirModalEvento());
    document
      .getElementById("eventForm")
      .addEventListener("submit", (e) => this.guardarEvento(e));
    document
      .getElementById("cancelBtn")
      .addEventListener("click", () => this.cerrarModal("eventModal"));
    document
      .getElementById("addEventToDay")
      .addEventListener("click", () => this.agregarEventoAlDia());

    // Cerrar modales
    document.querySelectorAll(".close").forEach((closeBtn) => {
      closeBtn.addEventListener("click", (e) => {
        const modal = e.target.closest(".modal");
        this.cerrarModal(modal.id);
      });
    });

    // Cerrar modal al hacer clic fuera
    window.addEventListener("click", (e) => {
      if (e.target.classList.contains("modal")) {
        this.cerrarModal(e.target.id);
      }
    });
  }

  renderizarCalendario() {
    const año = this.fechaActual.getFullYear();
    const mes = this.fechaActual.getMonth();

    // Actualizar encabezado
    document.getElementById(
      "monthYear"
    ).textContent = `${this.nombresMeses[mes]} ${año}`;

    // Limpiar calendario
    const calendarBody = document.getElementById("calendarBody");
    calendarBody.innerHTML = "";

    // Primer día del mes y total de días
    const primerDia = new Date(año, mes, 1).getDay();
    const totalDias = new Date(año, mes + 1, 0).getDate();
    const totalDiasMesAnterior = new Date(año, mes, 0).getDate();

    let fecha = 1;
    let fechaProximoMes = 1;

    // Generar 6 semanas
    for (let semana = 0; semana < 6; semana++) {
      const fila = document.createElement("tr");

      for (let dia = 0; dia < 7; dia++) {
        const celda = document.createElement("td");
        let fechaCelda,
          esMesActual = true;

        if (semana === 0 && dia < primerDia) {
          // Días del mes anterior
          fechaCelda = totalDiasMesAnterior - (primerDia - dia - 1);
          celda.classList.add("other-month");
          esMesActual = false;
        } else if (fecha > totalDias) {
          // Días del mes siguiente
          fechaCelda = fechaProximoMes++;
          celda.classList.add("other-month");
          esMesActual = false;
        } else {
          // Días del mes actual
          fechaCelda = fecha++;
        }

        celda.textContent = fechaCelda;

        // Marcar día de hoy
        if (esMesActual && this.esHoy(año, mes, fechaCelda)) {
          celda.classList.add("today");
        }

        // Agregar indicador de eventos
        if (esMesActual && this.tieneEventos(año, mes, fechaCelda)) {
          const indicador = document.createElement("div");
          indicador.classList.add("event-indicator");
          celda.appendChild(indicador);
        }

        // Event listener para seleccionar fecha
        if (esMesActual) {
          celda.addEventListener("click", () =>
            this.seleccionarFecha(año, mes, fechaCelda, celda)
          );
        }

        fila.appendChild(celda);
      }

      calendarBody.appendChild(fila);
    }
  }

  esHoy(año, mes, dia) {
    const hoy = new Date();
    return (
      año === hoy.getFullYear() &&
      mes === hoy.getMonth() &&
      dia === hoy.getDate()
    );
  }

  tieneEventos(año, mes, dia) {
    const fechaKey = `${año}-${mes}-${dia}`;
    return this.eventos[fechaKey] && this.eventos[fechaKey].length > 0;
  }

  seleccionarFecha(año, mes, dia, celda) {
    // Remover selección anterior
    document.querySelectorAll(".calendar-table td.selected").forEach((td) => {
      td.classList.remove("selected");
    });

    // Seleccionar nueva fecha
    celda.classList.add("selected");
    this.fechaSeleccionada = { año, mes, dia };

    // Mostrar eventos del día si los hay
    if (this.tieneEventos(año, mes, dia)) {
      this.mostrarEventosDelDia(año, mes, dia);
    }
  }

  mesAnterior() {
    this.fechaActual.setMonth(this.fechaActual.getMonth() - 1);
    this.renderizarCalendario();
  }

  mesSiguiente() {
    this.fechaActual.setMonth(this.fechaActual.getMonth() + 1);
    this.renderizarCalendario();
  }

  irAHoy() {
    this.fechaActual = new Date();
    this.renderizarCalendario();
  }

  abrirModalEvento(evento = null) {
    const modal = document.getElementById("eventModal");
    const modalTitle = document.getElementById("modalTitle");
    const selectedDate = document.getElementById("selectedDate");

    if (evento) {
      // Editando evento existente
      modalTitle.textContent = "Editar Evento";
      this.editandoEvento = evento;
      this.llenarFormularioEvento(evento);
    } else {
      // Creando nuevo evento
      modalTitle.textContent = "Crear Nuevo Evento";
      this.editandoEvento = null;
      document.getElementById("eventForm").reset();
    }

    // Mostrar fecha seleccionada
    if (this.fechaSeleccionada) {
      const { año, mes, dia } = this.fechaSeleccionada;
      selectedDate.textContent = `${dia} de ${this.nombresMeses[mes]} de ${año}`;
    } else {
      selectedDate.textContent = "Selecciona una fecha en el calendario";
    }

    modal.style.display = "block";
  }

  llenarFormularioEvento(evento) {
    document.getElementById("eventTitle").value = evento.titulo;
    document.getElementById("eventTime").value = evento.hora || "";
    document.getElementById("eventDescription").value =
      evento.descripcion || "";
    document.getElementById("eventCategory").value =
      evento.categoria || "personal";
  }

  guardarEvento(e) {
    e.preventDefault();

    if (!this.fechaSeleccionada) {
      alert("Por favor selecciona una fecha en el calendario");
      return;
    }

    const { año, mes, dia } = this.fechaSeleccionada;
    const fechaKey = `${año}-${mes}-${dia}`;

    const evento = {
      id: this.editandoEvento ? this.editandoEvento.id : Date.now(),
      titulo: document.getElementById("eventTitle").value,
      hora: document.getElementById("eventTime").value,
      descripcion: document.getElementById("eventDescription").value,
      categoria: document.getElementById("eventCategory").value,
      fecha: fechaKey,
    };

    if (!this.eventos[fechaKey]) {
      this.eventos[fechaKey] = [];
    }

    if (this.editandoEvento) {
      // Actualizar evento existente
      const index = this.eventos[fechaKey].findIndex(
        (e) => e.id === this.editandoEvento.id
      );
      this.eventos[fechaKey][index] = evento;
    } else {
      // Agregar nuevo evento
      this.eventos[fechaKey].push(evento);
    }

    // Guardar en localStorage
    localStorage.setItem("eventos", JSON.stringify(this.eventos));

    // Cerrar modal y actualizar calendario
    this.cerrarModal("eventModal");
    this.renderizarCalendario();

    alert("Evento guardado exitosamente!");
  }

  mostrarEventosDelDia(año, mes, dia) {
    const fechaKey = `${año}-${mes}-${dia}`;
    const modal = document.getElementById("dayEventsModal");
    const dateHeader = document.getElementById("dayEventsDate");
    const eventsList = document.getElementById("dayEventsList");

    dateHeader.textContent = `${dia} de ${this.nombresMeses[mes]} de ${año}`;

    const eventos = this.eventos[fechaKey] || [];
    eventsList.innerHTML = "";

    if (eventos.length === 0) {
      eventsList.innerHTML =
        '<p style="text-align: center; color: #666;">No hay eventos para este día</p>';
    } else {
      eventos.forEach((evento) => {
        const eventoDiv = document.createElement("div");
        eventoDiv.classList.add("event-item");
        eventoDiv.innerHTML = `
                            <div class="event-title">${evento.titulo}</div>
                            <div class="event-time">${
                              evento.hora ? `🕒 ${evento.hora}` : ""
                            } ${
          evento.categoria ? `📂 ${evento.categoria}` : ""
        }</div>
                            ${
                              evento.descripcion
                                ? `<div style="margin-top: 5px; color: #666;">${evento.descripcion}</div>`
                                : ""
                            }
                            <div class="event-actions">
                                <button class="btn btn-small" onclick="calendario.editarEvento('${
                                  evento.id
                                }', '${fechaKey}')">✏️ Editar</button>
                                <button class="btn btn-small btn-danger" onclick="calendario.eliminarEvento('${
                                  evento.id
                                }', '${fechaKey}')">🗑️ Eliminar</button>
                            </div>
                        `;
        eventsList.appendChild(eventoDiv);
      });
    }

    modal.style.display = "block";
  }

  agregarEventoAlDia() {
    this.cerrarModal("dayEventsModal");
    this.abrirModalEvento();
  }

  editarEvento(eventoId, fechaKey) {
    const evento = this.eventos[fechaKey].find((e) => e.id == eventoId);
    if (evento) {
      this.cerrarModal("dayEventsModal");
      this.abrirModalEvento(evento);
    }
  }

  eliminarEvento(eventoId, fechaKey) {
    if (confirm("¿Estás seguro de que quieres eliminar este evento?")) {
      this.eventos[fechaKey] = this.eventos[fechaKey].filter(
        (e) => e.id != eventoId
      );

      if (this.eventos[fechaKey].length === 0) {
        delete this.eventos[fechaKey];
      }

      localStorage.setItem("eventos", JSON.stringify(this.eventos));
      this.cerrarModal("dayEventsModal");
      this.renderizarCalendario();
      alert("Evento eliminado exitosamente!");
    }
  }

  cerrarModal(modalId) {
    document.getElementById(modalId).style.display = "none";
    this.editandoEvento = null;
  }
}

// Inicializar el calendario cuando se carga la página
let calendario;
document.addEventListener("DOMContentLoaded", () => {
  calendario = new CalendarioEventos();
});
