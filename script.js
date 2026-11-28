// Preferencias guardadas en localstorage. Se aplican al cargar la página y se actualizan al cambiar el tema o el idioma.
const claves = {
  tema: "tastypay-tema",
  idioma: "tastypay-idioma",
  puntos: "tastypay-puntos",
};

function leerPreferencia(clave, valorInicial) {
  try {
    return localStorage.getItem(clave) ?? valorInicial;
  } catch {
    return valorInicial;
  }
}

function guardarPreferencia(clave, valor) {
  try {
    localStorage.setItem(clave, valor);
  } catch {
    // El cambio sigue visible durante la visita cuando el navegador bloquea el almacenamiento.
  }
}

const raiz = document.documentElement;
const controlTema = document.querySelector("#tema");
const controlIdioma = document.querySelector("#idioma");
let idioma = leerPreferencia(claves.idioma, "es") === "en" ? "en" : "es";

const contenidos = Array.from(
  document.querySelectorAll("[data-en]"),
  (elemento) => ({
    elemento,
    original: Array.from(elemento.childNodes),
  }),
);

const atributos = [
  ["aria-label", "aria"],
  ["alt", "alt"],
  ["placeholder", "placeholder"],
].flatMap(([atributo, clave]) =>
  Array.from(document.querySelectorAll(`[data-${clave}-en]`), (elemento) => ({
    elemento,
    atributo,
    es: elemento.getAttribute(atributo),
    en: elemento.getAttribute(`data-${clave}-en`),
  })),
);

function texto(es, en) {
  return idioma === "en" ? en : es;
}

function aplicarTema(tema) {
  const oscuro = tema === "oscuro";
  raiz.dataset.tema = oscuro ? "oscuro" : "claro";
  controlTema.textContent = oscuro ? "☀" : "☾";
  controlTema.setAttribute("aria-pressed", String(oscuro));
  controlTema.setAttribute(
    "aria-label",
    oscuro
      ? texto("Modo claro", "Light mode")
      : texto("Modo oscuro", "Dark mode"),
  );
}

function aplicarIdioma() {
  raiz.lang = idioma;
  for (const { elemento, original } of contenidos) {
    if (idioma === "en") {
      elemento.textContent = elemento.dataset.en;
    } else {
      elemento.replaceChildren(...original);
    }
  }
  for (const { elemento, atributo, es, en } of atributos) {
    elemento.setAttribute(atributo, texto(es, en));
  }
  controlIdioma.textContent = texto("EN", "ES");
  controlIdioma.setAttribute(
    "aria-label",
    texto("Switch to English", "Cambiar a español"),
  );
  aplicarTema(raiz.dataset.tema);
  mostrarMovimientos();
  mostrarEstadoRegistro();
}
// Selección de filtros, filtrado de establecimientos por categoría, actualización de los botones seleccionados.
const filtros = document.querySelectorAll("[data-filtro]");
const locales = document.querySelectorAll("[data-categoria]");

for (const filtro of filtros) {
  filtro.addEventListener("click", () => {
    const categoria = filtro.dataset.filtro;
    for (const boton of filtros) {
      boton.setAttribute("aria-pressed", String(boton === filtro));
    }
    for (const local of locales) {
      local.hidden =
        categoria !== "todos" && local.dataset.categoria !== categoria;
    }
  });
}
// Saldo de puntos. historial de movimientos, agregar puntos, compartir puntos, límite diario, guardado de saldo en localstorage. Se puede ajustar el saldo inicial, los movimientos y el límite diario en la constante movimientosIniciales.
const saldo = document.querySelector("#saldo");
const historial = document.querySelector("#historial");
const movimientosIniciales = [
  ["⊕ Agregaste 30 puntos", "⊕ You added 30 points"],
  ["⇄ Compartiste 10 puntos", "⇄ You shared 10 points"],
  ["⊕ Sumaste 30 puntos", "⊕ You earned 30 points"],
];
const puntosIniciales = { saldo: 100, historial: [], ultimaVez: "" };
let puntos = puntosIniciales;
try {
  const guardado = JSON.parse(leerPreferencia(claves.puntos, "null"));
  if (
    Number.isSafeInteger(guardado?.saldo) &&
    guardado.saldo >= 0 &&
    Array.isArray(guardado.historial)
  ) {
    puntos = guardado;
  }
} catch {
  // Si el saldo guardado está dañado, el demo vuelve al saldo inicial.
}

function mostrarMovimientos() {
  if (!historial) return;
  saldo.value = puntos.saldo;
  const recientes = [...puntos.historial, ...movimientosIniciales].slice(0, 5);
  historial.replaceChildren(
    ...recientes.map(([es, en]) => {
      const item = document.createElement("li");
      item.textContent = texto(es, en);
      return item;
    }),
  );
}

function actualizarPuntos(accion) {
  const comparte = accion === "compartir";
  const hoy = new Date().toDateString();
  if (comparte && (puntos.ultimaVez === hoy || puntos.saldo < 10)) {
    abrirDialogo("limite");
    return;
  }

  const movimiento = comparte
    ? ["⇄ Compartiste 10 puntos", "⇄ You shared 10 points"]
    : ["⊕ Agregaste 30 puntos", "⊕ You added 30 points"];
  puntos = {
    saldo: puntos.saldo + (comparte ? -10 : 30),
    ultimaVez: comparte ? hoy : puntos.ultimaVez,
    historial: [movimiento, ...puntos.historial].slice(0, 5),
  };
  guardarPreferencia(claves.puntos, JSON.stringify(puntos));
  mostrarMovimientos();
}

for (const boton of document.querySelectorAll("[data-puntos]")) {
  boton.addEventListener("click", () => actualizarPuntos(boton.dataset.puntos));
}
// Ventanas informativas. Coloca aquí los mensajes de acciones del prototipo.
// Cuando existan URL oficiales de la app o de acceso, Daniela y Thais pueden reemplazar los botones correspondientes en el HTML por enlaces reales.
const dialogo = document.querySelector("#dialogo");
const mensajes = {
  app: [
    ["Descarga TastyPay", "Download TastyPay"],
    [
      "La descarga aún no está disponible en este prototipo.",
      "Downloads are not yet available in this prototype.",
    ],
  ],
  sesion: [
    ["Iniciar sesión", "Sign in"],
    [
      "El inicio de sesión estará disponible cuando se conecte el sistema de cuentas.",
      "Sign-in will be available when the account system is connected.",
    ],
  ],
  limite: [
    ["No se pudieron compartir los puntos", "Points could not be shared"],
    [
      "Necesitas al menos 10 puntos y solo puedes compartir 10 por día en esta demostración.",
      "You need at least 10 points and can share up to 10 per day in this demo.",
    ],
  ],
  estadisticas: [
    ["Tus estadísticas", "Your stats"],
    () => [
      `Tienes ${puntos.saldo} puntos disponibles en este navegador.`,
      `You have ${puntos.saldo} points available in this browser.`,
    ],
  ],
};

function abrirDialogo(clave) {
  const [titulo, detalle] = mensajes[clave];
  dialogo.querySelector("#dialogo-titulo").textContent = texto(...titulo);
  dialogo.querySelector("#dialogo-texto").textContent = texto(
    ...(typeof detalle === "function" ? detalle() : detalle),
  );
  dialogo.showModal();
}

for (const boton of document.querySelectorAll("[data-dialogo]")) {
  boton.addEventListener("click", () => abrirDialogo(boton.dataset.dialogo));
}
// Registro. El navegador valida los campos obligatorios, correo, teléfono y consentimiento. El prototipo muestra el resultado sin enviar datos.
const formulario = document.querySelector("#formulario-registro");
const estadoRegistro = document.querySelector("#estado-registro");

function mostrarEstadoRegistro() {
  if (!estadoRegistro || estadoRegistro.hidden) return;
  estadoRegistro.textContent = texto(
    "Datos válidos. Esta demostración no envía el registro.",
    "Your details are valid. This demo does not submit your registration.",
  );
}

formulario?.addEventListener("submit", (evento) => {
  evento.preventDefault();
  estadoRegistro.hidden = false;
  mostrarEstadoRegistro();
});

formulario?.addEventListener("input", () => {
  estadoRegistro.hidden = true;
});

controlTema.addEventListener("click", () => {
  const siguienteTema = raiz.dataset.tema === "oscuro" ? "claro" : "oscuro";
  aplicarTema(siguienteTema);
  guardarPreferencia(claves.tema, siguienteTema);
});

controlIdioma.addEventListener("click", () => {
  idioma = idioma === "es" ? "en" : "es";
  guardarPreferencia(claves.idioma, idioma);
  aplicarIdioma();
});

raiz.dataset.tema = leerPreferencia(claves.tema, "claro");
aplicarIdioma();
