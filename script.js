"use strict";

/* CONFIGURACIÓN */
const ADMIN_USERNAME = "SafeZone";
const ADMIN_PASSWORD = "SafeZone2026";
const STORAGE_KEY = "safezone_reportes_v1";

/* ELEMENTOS */
const paginaPublica = document.getElementById("paginaPublica");
const pantallaLogin = document.getElementById("pantallaLogin");
const panelAdministrador = document.getElementById("panelAdministrador");

const formularioLogin = document.getElementById("formularioLogin");
const formularioReporte = document.getElementById("formularioReporteForm");

const mensajeLogin = document.getElementById("mensajeLogin");
const mensaje = document.getElementById("mensaje");

const tablaReportes = document.getElementById("tablaReportes");

const campoFecha = document.getElementById("fechaReporte");
const campoFoto = document.getElementById("fotoReporte");
const vistaPreviaFoto = document.getElementById("vistaPreviaFoto");
const quitarFoto = document.getElementById("quitarFoto");

let fotografiaSeleccionada = "";

/* FECHAS */
function fechaActual() {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
}

function formatearFecha(fecha) {
  if (!fecha) return "Pendiente";

  // Formato YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    const [anio, mes, dia] = fecha.split("-");
    return `${dia}/${mes}/${anio}`;
  }

  return fecha;
}

function fechaYHoraActual() {
  return new Date().toLocaleString("es-EC");
}

/* ALMACENAMIENTO */
function obtenerReportes() {
  try {
    const datos = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(datos) ? datos : [];

  } catch (error) {
    console.error("Error al leer reportes:", error);
    return [];
  }
}

function guardarReportes(reportes) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(reportes)
    );

    return true;

  } catch (error) {
    console.error("Error al guardar reportes:", error);
    return false;
  }
}

/* MENSAJES */
function mostrarMensaje(elemento, texto, correcto = false) {
  elemento.textContent = texto;
  elemento.className = correcto
    ? "mensaje-exito"
    : "mensaje-error";
}

/* NAVEGACIÓN */
function mostrarLogin() {
  paginaPublica.hidden = true;
  panelAdministrador.hidden = true;
  pantallaLogin.hidden = false;
}

function mostrarPaginaPublica() {
  paginaPublica.hidden = false;
  pantallaLogin.hidden = true;
  panelAdministrador.hidden = true;
}

function mostrarPanel() {
  paginaPublica.hidden = true;
  pantallaLogin.hidden = true;
  panelAdministrador.hidden = false;

  renderizarPanel();
}

document
  .getElementById("abrirLoginAdmin")
  .addEventListener("click", mostrarLogin);

document
  .getElementById("volverInicio")
  .addEventListener("click", mostrarPaginaPublica);

/* INICIO DE SESIÓN */
formularioLogin.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const usuario = document
    .getElementById("usuarioAdmin")
    .value.trim();

  const clave = document
    .getElementById("claveAdmin")
    .value;

  if (
    usuario.toLowerCase() === ADMIN_USERNAME.toLowerCase() &&
    clave === ADMIN_PASSWORD
  ) {
    sessionStorage.setItem(
      "safezone_sesion_admin",
      "activa"
    );

    mensajeLogin.textContent = "";
    formularioLogin.reset();

    mostrarPanel();

  } else {
    mostrarMensaje(
      mensajeLogin,
      "Usuario o contraseña incorrectos."
    );

    document.getElementById("claveAdmin").value = "";
  }
});

/* CERRAR SESIÓN */
document
  .getElementById("cerrarSesion")
  .addEventListener("click", function () {

    sessionStorage.removeItem("safezone_sesion_admin");

    formularioLogin.reset();
    mensajeLogin.textContent = "";

    mostrarPaginaPublica();
  });

/* FECHA AUTOMÁTICA DEL FORMULARIO */
campoFecha.value = fechaActual();

/* FOTOGRAFÍA */
campoFoto.addEventListener("change", function () {
  const archivo = campoFoto.files[0];

  fotografiaSeleccionada = "";
  vistaPreviaFoto.hidden = true;
  quitarFoto.hidden = true;

  if (!archivo) return;

  if (!archivo.type.startsWith("image/")) {
    mostrarMensaje(mensaje, "Selecciona un archivo de imagen.");
    campoFoto.value = "";
    return;
  }

  if (archivo.size > 5 * 1024 * 1024) {
    mostrarMensaje(
      mensaje,
      "La fotografía no puede superar los 5 MB."
    );

    campoFoto.value = "";
    return;
  }

  const lector = new FileReader();

  lector.onload = function (evento) {
    const imagen = new Image();

    imagen.onload = function () {
      const maximo = 1000;
      let ancho = imagen.width;
      let alto = imagen.height;

      if (ancho > maximo || alto > maximo) {
        const escala = Math.min(
          maximo / ancho,
          maximo / alto
        );

        ancho = Math.round(ancho * escala);
        alto = Math.round(alto * escala);
      }

      const canvas = document.createElement("canvas");
      canvas.width = ancho;
      canvas.height = alto;

      const contexto = canvas.getContext("2d");

      contexto.drawImage(
        imagen,
        0,
        0,
        ancho,
        alto
      );

      fotografiaSeleccionada = canvas.toDataURL(
        "image/jpeg",
        0.65
      );

      vistaPreviaFoto.src = fotografiaSeleccionada;
      vistaPreviaFoto.hidden = false;
      quitarFoto.hidden = false;
    };

    imagen.src = evento.target.result;
  };

  lector.readAsDataURL(archivo);
});

quitarFoto.addEventListener("click", function () {
  campoFoto.value = "";
  fotografiaSeleccionada = "";

  vistaPreviaFoto.src = "";
  vistaPreviaFoto.hidden = true;
  quitarFoto.hidden = true;
});

/* REGISTRAR REPORTE */
formularioReporte.addEventListener(
  "submit",
  function (evento) {
    evento.preventDefault();

    const nuevoReporte = {
      id: Date.now().toString(),

      codigo:
        "SZ-" + String(Date.now()).slice(-6),

      fechaReporte: campoFecha.value,

      fechaSolucion: null,

      nombre: document
        .getElementById("nombreReportante")
        .value.trim(),

      curso: document
        .getElementById("cursoReportante")
        .value,

      area: document
        .getElementById("areaReporte")
        .value,

      tipo: document
        .getElementById("tipoReporte")
        .value,

      descripcion: document
        .getElementById("descripcionReporte")
        .value.trim(),

      prioridad: document
        .getElementById("prioridadReporte")
        .value,

      fotografia: fotografiaSeleccionada,

      estado: "Pendiente"
    };

    if (
      !nuevoReporte.nombre ||
      !nuevoReporte.curso ||
      !nuevoReporte.fechaReporte ||
      !nuevoReporte.area ||
      !nuevoReporte.tipo ||
      !nuevoReporte.descripcion ||
      !nuevoReporte.prioridad
    ) {
      mostrarMensaje(
        mensaje,
        "Completa todos los campos obligatorios."
      );

      return;
    }

    const reportes = obtenerReportes();

    reportes.unshift(nuevoReporte);

    if (!guardarReportes(reportes)) {
      mostrarMensaje(
        mensaje,
        "No se pudo guardar el reporte. Revisa el almacenamiento del navegador."
      );

      return;
    }

    formularioReporte.reset();

    fotografiaSeleccionada = "";

    vistaPreviaFoto.src = "";
    vistaPreviaFoto.hidden = true;
    quitarFoto.hidden = true;

    campoFecha.value = fechaActual();

    mostrarMensaje(
      mensaje,
      "¡Reporte registrado correctamente!",
      true
    );
  }
);

/* CREAR CELDAS DE LA TABLA */
function crearCelda(texto) {
  const celda = document.createElement("td");

  celda.textContent = texto || "";

  return celda;
}

/* ESTILO DEL ESTADO */
function claseEstado(estado) {
  if (estado === "En revisión") {
    return "estado-revision";
  }

  if (estado === "Solucionado") {
    return "estado-solucionado";
  }

  return "estado-pendiente";
}

/* MOSTRAR FOTOGRAFÍA */
function crearCeldaFoto(fotografia) {
  const celda = document.createElement("td");

  if (!fotografia) {
    celda.textContent = "Sin fotografía";
    return celda;
  }

  const imagen = document.createElement("img");

  imagen.src = fotografia;
  imagen.alt = "Fotografía del reporte";
  imagen.className = "miniatura-reporte";

  imagen.addEventListener("click", function () {
    const ventana = window.open();

    if (ventana) {
      const imagenGrande = ventana.document.createElement("img");

      imagenGrande.src = fotografia;
      imagenGrande.style.maxWidth = "100%";

      ventana.document.body.appendChild(imagenGrande);
    }
  });

  celda.appendChild(imagen);

  return celda;
}

/* MOSTRAR TABLA */
function renderizarTabla(reportes) {
  tablaReportes.replaceChildren();

  if (reportes.length === 0) {
    const fila = document.createElement("tr");

    const celda = crearCelda(
      "Todavía no hay reportes registrados."
    );

    celda.colSpan = 12;
    celda.className = "vacio";

    fila.appendChild(celda);
    tablaReportes.appendChild(fila);

    return;
  }

  reportes.forEach(function (reporte) {
    const fila = document.createElement("tr");

    // 1. Código
    fila.appendChild(
      crearCelda(reporte.codigo)
    );

    // 2. Fecha del reporte
    fila.appendChild(
      crearCelda(
        formatearFecha(
          reporte.fechaReporte || reporte.fecha
        )
      )
    );

    // 3. Reportante
    fila.appendChild(
      crearCelda(reporte.nombre)
    );

    // 4. Curso
    fila.appendChild(
      crearCelda(reporte.curso)
    );

    // 5. Área
    fila.appendChild(
      crearCelda(reporte.area)
    );

    // 6. Tipo
    fila.appendChild(
      crearCelda(reporte.tipo)
    );

    // 7. Prioridad
    fila.appendChild(
      crearCelda(reporte.prioridad)
    );

    // 8. Descripción
    fila.appendChild(
      crearCelda(reporte.descripcion)
    );

    // 9. Fotografía
    fila.appendChild(
      crearCeldaFoto(reporte.fotografia)
    );

    // 10. Estado
    const celdaEstado = document.createElement("td");

    const etiqueta = document.createElement("span");

    etiqueta.className =
      "estado " + claseEstado(reporte.estado);

    etiqueta.textContent = reporte.estado || "Pendiente";

    celdaEstado.appendChild(etiqueta);
    fila.appendChild(celdaEstado);

    // 11. Fecha de solución
    fila.appendChild(
      crearCelda(
        reporte.fechaSolucion
          ? formatearFecha(reporte.fechaSolucion)
          : "Pendiente de solución"
      )
    );

    // 12. Acción
    const celdaAccion = document.createElement("td");

    const selector = document.createElement("select");

    selector.setAttribute(
      "aria-label",
      "Cambiar estado del reporte " + reporte.codigo
    );

    ["Pendiente", "En revisión", "Solucionado"].forEach(
      function (estado) {
        const opcion = document.createElement("option");

        opcion.value = estado;
        opcion.textContent = estado;
        opcion.selected = estado === reporte.estado;

        selector.appendChild(opcion);
      }
    );

    selector.addEventListener("change", function () {
      actualizarEstado(
        reporte.id,
        selector.value
      );
    });

    celdaAccion.appendChild(selector);
    fila.appendChild(celdaAccion);

    tablaReportes.appendChild(fila);
  });
}

/* ACTUALIZAR ESTADO Y FECHA DE SOLUCIÓN */
function actualizarEstado(id, nuevoEstado) {
  const reportes = obtenerReportes();

  const indice = reportes.findIndex(
    function (reporte) {
      return reporte.id === id;
    }
  );

  if (indice === -1) return;

  const reporte = reportes[indice];

  reporte.estado = nuevoEstado;

  if (nuevoEstado === "Solucionado") {
    if (!reporte.fechaSolucion) {
      reporte.fechaSolucion = fechaActual();
    }
  } else {
    reporte.fechaSolucion = null;
  }

  if (guardarReportes(reportes)) {
    renderizarPanel();
  } else {
    alert("No se pudo guardar el cambio de estado.");
  }
}

/* ACTUALIZAR ESTADÍSTICAS */
function renderizarPanel() {
  const reportes = obtenerReportes();

  document.getElementById("totalReportes").textContent =
    reportes.length;

  document.getElementById("totalPendientes").textContent =
    reportes.filter(function (reporte) {
      return reporte.estado === "Pendiente";
    }).length;

  document.getElementById("totalRevision").textContent =
    reportes.filter(function (reporte) {
      return reporte.estado === "En revisión";
    }).length;

  document.getElementById("totalSolucionados").textContent =
    reportes.filter(function (reporte) {
      return reporte.estado === "Solucionado";
    }).length;

  renderizarTabla(reportes);
}

/* INICIO */
function iniciarAplicacion() {
  pantallaLogin.hidden = true;
  panelAdministrador.hidden = true;
  paginaPublica.hidden = false;

  campoFecha.value = fechaActual();
}

iniciarAplicacion();