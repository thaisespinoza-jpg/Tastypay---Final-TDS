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
