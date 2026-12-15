if (typeof document !== "undefined") {
  import("./style.css").then(() => {
    const app = document.querySelector<HTMLParagraphElement>("#app");
    if (app) {
      app.textContent = "If you can see this, Tailwind is working.";
    }
  });
}

// Funcion que me genera la Matrix del tamaño Row x Col
function createScreen (row : number, col : number) {
  const screen = [];
  for (let i = 0; i < row; i++) {
    const rowArray = [];
    for (let j = 0; j < col; j++) {
      rowArray.push(0);
    }
    screen.push(rowArray);
  }
  return screen;
}

// Funcion que me genera una Matrix asientos ocupados aleatoriamente
function createOccupiedScreen(screen : number[][]) {
  const occupiedScreen = screen.map(row => row.map(seat => Math.random() < 0.5 ? 1 : 0));
  return occupiedScreen;
}
// Funcion que imprime la Matrix de asientos ocupados y libres: X para ocupado, L para libre
function printScreen(screen : number[][]) {
  const screenToPrint = screen.map(row => row.map(seat => seat ? "X" : "L" ))
  return console.table(screenToPrint);
}

// Funcion para reservar un asiento en la Matrix de asientos ocupados
function reserveSeat(screen : number[][], row : number, col : number) {
  let availableSeats = countSeats(screen).free;
  if (availableSeats === 0) {
    return `Sala llena: no hay asientos disponibles para reservar`;
  }
  if (screen[row][col] === 0) {
    screen[row][col] = 1;
    return `Asiento (Fila:${row}, asiento:${col}) reservado correctamente`;
  }
  return `El asiento (Fila:${row}, asiento:${col}) ya está ocupado: por favor elige otro.`;
}

// Funcion contabilizar el numero de asientos ocupados y libres
function countSeats(screen : number[][]) {
  let occupied = 0;
  let free = 0;
  for (const row of screen) {
    for (const seat of row) {
      if (seat === 1) {
        occupied++;
      } else {
        free++;
      }
    }
  }
  return { occupied, free };
}

// Funcion buscar todos los 2 asientos libres consecutivos en la Matrix de asientos ocupados
function findTwoConsecutiveFreeSeats(screen : number[][]) {
  const consecutiveFreeSeats = [];
  for (let i = 0; i < screen.length; i++) {
    for (let j = 0; j < screen[i].length - 1; j++) {
      if (screen[i][j] === 0 && screen[i][j + 1] === 0) {
        consecutiveFreeSeats.push({ row: i, seats: [j, j + 1] });
      }
    }
  }
  return consecutiveFreeSeats.length > 0 ? consecutiveFreeSeats : "No se encontraron asientos consecutivos libres";
}

// Funcion para seleccion aleatoria de dos asientos libres consecutivos
function selectRandomTwoConsecutiveFreeSeats(screen : number[][]) {
  const consecutiveFreeSeats = findTwoConsecutiveFreeSeats(screen);
  if (Array.isArray(consecutiveFreeSeats) && consecutiveFreeSeats.length > 0) {
    const randomIndex = Math.floor(Math.random() * consecutiveFreeSeats.length);
    return consecutiveFreeSeats[randomIndex];
  }
  return "No hay asientos consecutivos libres disponibles para seleccionar";
}

// funcion para generar sala llena
function createFullScreen(screen : number[][]) {
  return screen.map(row => row.map(seat => 1));
}


const rowScreen = 8;
const colScreen = 10;
/*
const seatToReserve = { row: 4, col: 5 };

const screenOne = createScreen(rowScreen, colScreen);
const occupiedScreenOne = createOccupiedScreen(screenOne);
console.table(occupiedScreenOne);
printScreen(occupiedScreenOne);
console.log("BEFORE: reserving seat", seatToReserve)
console.log(countSeats(occupiedScreenOne));
console.log("Current screen state:");
printScreen(occupiedScreenOne);
console.log(reserveSeat(occupiedScreenOne, seatToReserve.row, seatToReserve.col));
console.log("AFTER: reserving seat", seatToReserve)
console.log("Current screen state:");
printScreen(occupiedScreenOne);
console.log(countSeats(occupiedScreenOne));
console.log("Finding two consecutive free seats:");
console.table(findTwoConsecutiveFreeSeats(occupiedScreenOne));
console.log("Selecting random two consecutive free seats:");
console.table(selectRandomTwoConsecutiveFreeSeats(occupiedScreenOne));
console.log("Creating full screen:");
const fullScreen = createFullScreen(screenOne);
console.table(fullScreen);
printScreen(fullScreen);

console.log("Counting seats in full screen:");
console.log(countSeats(fullScreen));
console.log("booking a seat in full screen");
console.log(reserveSeat(fullScreen, seatToReserve.row, seatToReserve.col));
console.log("Finding two consecutive free seats in full screen:");
console.table(findTwoConsecutiveFreeSeats(fullScreen)); 
console.log("Selecting random two consecutive free seats in full screen:");
console.table(selectRandomTwoConsecutiveFreeSeats(fullScreen));

*/

export {
  createScreen,
  createOccupiedScreen,
  reserveSeat,
  countSeats,
  selectRandomTwoConsecutiveFreeSeats,
  rowScreen,
  colScreen,
};
