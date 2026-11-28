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
