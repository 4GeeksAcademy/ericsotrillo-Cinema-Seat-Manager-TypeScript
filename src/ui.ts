import "./style.css";
import {
  createScreen,
  createOccupiedScreen,
  reserveSeat,
  countSeats,
  selectRandomTwoConsecutiveFreeSeats,
  rowScreen,
  colScreen,
} from "./main";

type Selection = { row: number; cols: number[] };

const SEAT_BASE = "size-12 rounded-lg border-2 text-sm font-bold transition hover:scale-105 cursor-pointer";
const SEAT_FREE = "border-emerald-400 bg-emerald-50 text-emerald-800";
const SEAT_OCCUPIED = "border-red-300 bg-red-50 text-red-700";
const SEAT_SELECTED = "border-amber-500 bg-amber-300 text-amber-900 ring-2 ring-amber-500 ring-offset-2";

const TOAST_MS = 4000;
const TOAST_STYLES = {
  success: { icon: "bg-emerald-100 text-emerald-600", bar: "bg-emerald-500", path: "M5 12l5 5L19 7" },
  error: { icon: "bg-red-100 text-red-600", bar: "bg-red-500", path: "M6 6l12 12M18 6L6 18" },
};

const screen = createOccupiedScreen(createScreen(rowScreen, colScreen));
let selection: Selection | null = null;
let toastTimer: number | undefined;

const seatMap = document.querySelector<HTMLDivElement>("#seat-map")!;
const stats = document.querySelector<HTMLParagraphElement>("#stats")!;
const toast = document.querySelector<HTMLDivElement>("#toast")!;
const toastTitle = document.querySelector<HTMLParagraphElement>("#toast-title")!;
const toastMessages = document.querySelector<HTMLUListElement>("#toast-messages")!;
const toastIcon = document.querySelector<HTMLSpanElement>("#toast-icon")!;
const toastBar = document.querySelector<HTMLDivElement>("#toast-bar")!;

/** Returns true if the seat is part of the current selection. */
function isSelected(row: number, col: number) {
  return selection?.row === row && selection.cols.includes(col);
}

/** Tailwind classes for a seat according to its state. */
function seatClass(seat: number, row: number, col: number) {
  if (isSelected(row, col)) return `${SEAT_BASE} ${SEAT_SELECTED}`;
  return `${SEAT_BASE} ${seat ? SEAT_OCCUPIED : SEAT_FREE}`;
}

/** Row/column number label. */
function axisLabel(text: string) {
  const el = document.createElement("span");
  el.className = "text-center text-sm text-slate-500";
  el.textContent = text;
  return el;
}

/** Clickable seat that becomes the current selection. */
function seatButton(seat: number, row: number, col: number) {
  const button = document.createElement("button");
  button.className = seatClass(seat, row, col);
  button.textContent = seat ? "X" : "L";
  button.title = `Fila ${row}, asiento ${col}`;
  button.addEventListener("click", () => {
    selection = { row, cols: [col] };
    render();
  });
  return button;
}

/** Redraws the seat map and the seat counters. */
function render() {
  seatMap.style.gridTemplateColumns = `2rem repeat(${colScreen}, auto)`;
  seatMap.replaceChildren(axisLabel(""));
  for (let col = 0; col < colScreen; col++) seatMap.append(axisLabel(String(col)));
  screen.forEach((rowSeats, row) => {
    seatMap.append(axisLabel(String(row)));
    rowSeats.forEach((seat, col) => seatMap.append(seatButton(seat, row, col)));
  });
  const { free, occupied } = countSeats(screen);
  stats.textContent = `Libres: ${free}  |  Ocupados: ${occupied}`;
}

/** Hides the notification. */
function hideToast() {
  clearTimeout(toastTimer);
  toast.classList.add("hidden");
}

/** Ticket-style tag showing a seat's row and number. */
function seatTag(row: number, col: number) {
  const tag = document.createElement("span");
  tag.className =
    "mr-1.5 inline-flex overflow-hidden rounded-md border border-slate-300 bg-white align-middle text-xs font-bold text-slate-800";
  tag.innerHTML =
    `<span class="bg-slate-100 px-2 py-0.5">Fila ${row}</span>` +
    `<span class="border-l-2 border-dashed border-slate-300 px-2 py-0.5">Asiento ${col}</span>`;
  return tag;
}

/** One notification line built from text and elements. */
function toastLine(...parts: (string | Node)[]) {
  const li = document.createElement("li");
  li.append(...parts);
  return li;
}

/** Shows a notification with the given lines and a countdown bar. */
function showToast(title: string, lines: HTMLLIElement[], kind: "success" | "error") {
  const style = TOAST_STYLES[kind];
  toastIcon.className = `grid size-9 shrink-0 place-items-center rounded-full ${style.icon}`;
  toastIcon.innerHTML = `<svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="${style.path}"/></svg>`;
  toastBar.className = `h-1 ${style.bar}`;
  toastTitle.textContent = title;
  toastMessages.replaceChildren(...lines);

  toast.classList.remove("hidden");
  toast.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], {
    duration: 200,
    easing: "ease-out",
  });
  toastBar.animate([{ width: "100%" }, { width: "0%" }], { duration: TOAST_MS, easing: "linear" });

  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, TOAST_MS);
}

/** Selects a random pair of free consecutive seats. */
function findPair() {
  const pair = selectRandomTwoConsecutiveFreeSeats(screen);
  if (typeof pair === "string") {
    selection = null;
    render();
    showToast("Sin asientos consecutivos", [toastLine(pair)], "error");
    return;
  }
  selection = { row: pair.row, cols: pair.seats };
  render();
}

/** Reserves every seat in the current selection. */
function reserveSelection() {
  if (!selection) {
    showToast("Ningún asiento seleccionado", [toastLine("Haz clic en un asiento o busca 2 consecutivos.")], "error");
    return;
  }
  const { row, cols } = selection;
  const reserved = cols.map((col) => reserveSeat(screen, row, col).includes("correctamente"));
  const ok = reserved.every(Boolean);
  selection = null;
  render();
  const lines = cols.map((col, i) =>
    toastLine(seatTag(row, col), reserved[i] ? "reservado correctamente" : "ya está ocupado. Por favor elige otro."),
  );
  const title = cols.length > 1 ? "Asientos reservados" : "Asiento reservado";
  showToast(ok ? title : "Asiento ocupado", lines, ok ? "success" : "error");
}

document.querySelector("#toast-close")!.addEventListener("click", hideToast);
document.querySelector("#find-pair")!.addEventListener("click", findPair);
document.querySelector("#reserve")!.addEventListener("click", reserveSelection);
render();
