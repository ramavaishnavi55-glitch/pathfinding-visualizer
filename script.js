"use strict";

const ROWS = 21;
const COLS = 35;
const gridElement = document.getElementById("grid");
const statusBadge = document.getElementById("statusBadge");
const boardStatus = document.getElementById("boardStatus");
const toastElement = document.getElementById("toast");

const cells = [];
let start = { r: 10, c: 5 };
let goal = { r: 10, c: 29 };
let walls = new Set();
let isRunning = false;
let isDrawing = false;
let drawMode = "wall";
let draggingNode = null;
let comparisonResults = {};
let runCount = 0;

const algorithms = ["bfs", "dfs"];

function createGrid() {
  gridElement.innerHTML = "";
  cells.length = 0;
  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.setAttribute("role", "gridcell");
      cell.setAttribute("aria-label", `Row ${r + 1}, column ${c + 1}`);
      row.push(cell);
      gridElement.appendChild(cell);
    }
    cells.push(row);
  }
  updateSpecialCells();
}

function key(r, c) { return `${r}-${c}`; }
function isStart(r, c) { return r === start.r && c === start.c; }
function isGoal(r, c) { return r === goal.r && c === goal.c; }
function updateSpecialCells() {
  for (const row of cells) for (const cell of row) {
    cell.classList.remove("start", "goal");
  }
  cells[start.r][start.c].classList.add("start");
  cells[goal.r][goal.c].classList.add("goal");
}

function clearPath() {
  for (const row of cells) for (const cell of row) {
    cell.classList.remove("visited-bfs", "visited-dfs", "backtracking", "path");
  }
}

function clearBoard() {
  if (isRunning) return;
  walls.clear();
  start = { r: 10, c: 5 };
  goal = { r: 10, c: 29 };
  for (const row of cells) for (const cell of row) {
    cell.className = "cell";
  }
  updateSpecialCells();
  comparisonResults = {};
  runCount = 0;
  updateComparison();
  boardStatus.textContent = "Maze ready";
}

function resetBoard() { clearBoard(); }

function clearWalls() {
  if (isRunning) return;
  walls.clear();
  for (const row of cells) for (const cell of row) {
    cell.classList.remove("wall");
  }
  clearPath();
  comparisonResults = {};
  runCount = 0;
  updateComparison();
  boardStatus.textContent = "Walls cleared";
}

function getNeighbors(r, c) {
  const candidates = [
    { r: r - 1, c, dir: "up" },
    { r, c: c + 1, dir: "right" },
    { r: r + 1, c, dir: "down" },
    { r, c: c - 1, dir: "left" }
  ];
  return candidates.filter(n => n.r >= 0 && n.r < ROWS && n.c >= 0 && n.c < COLS && !walls.has(key(n.r, n.c)));
}

function bfs() {
  // Queue (FIFO) stores cells in discovery order, creating level-wise exploration.
  const queue = [{ r: start.r, c: start.c }];
  const visited = new Set([key(start.r, start.c)]);
  const parent = new Map();
  const visitedOrder = [];

  while (queue.length) {
    const node = queue.shift();
    visitedOrder.push(node);
    if (isGoal(node.r, node.c)) break;
    for (const next of getNeighbors(node.r, node.c)) {
      const nextKey = key(next.r, next.c);
      if (!visited.has(nextKey)) {
        visited.add(nextKey);
        parent.set(nextKey, key(node.r, node.c));
        queue.push({ r: next.r, c: next.c }); // enqueued for next BFS level
      }
    }
  }
  const path = reconstructPath(parent);
  return { visitedOrder, path, algorithm: "BFS", shortest: path.length > 0 };
}

function dfs() {
  // Stack (LIFO) pushes neighbors and explores the newest branch first.
  // Up, Right, Down, Left is achieved by pushing in reverse discovery order.
  const stack = [{ r: start.r, c: start.c }];
  const visited = new Set([key(start.r, start.c)]);
  const parent = new Map();
  const visitedOrder = [];
  const backtrackOrder = [];

  while (stack.length) {
    const node = stack.pop();
    visitedOrder.push(node);
    if (isGoal(node.r, node.c)) break;

    const neighbors = getNeighbors(node.r, node.c);
    let pushed = 0;
    for (let i = neighbors.length - 1; i >= 0; i--) {
      const next = neighbors[i];
      const nextKey = key(next.r, next.c);
      if (!visited.has(nextKey)) {
        visited.add(nextKey);
        parent.set(nextKey, key(node.r, node.c));
        stack.push({ r: next.r, c: next.c });
        pushed++;
      }
    }
    if (pushed === 0 && !isStart(node.r, node.c) && !isGoal(node.r, node.c)) {
      backtrackOrder.push(node);
    }
  }
  const path = reconstructPath(parent);
  return { visitedOrder, backtrackOrder, path, algorithm: "DFS", shortest: false };
}

function reconstructPath(parent) {
  const startKey = key(start.r, start.c);
  const goalKey = key(goal.r, goal.c);
  if (!parent.has(goalKey) && startKey !== goalKey) return [];
  if (startKey === goalKey) return [{ r: start.r, c: start.c }];

  const path = [];
  let current = goalKey;
  while (current) {
    const [r, c] = current.split("-").map(Number);
    path.push({ r, c });
    if (current === startKey) break;
    current = parent.get(current);
  }
  path.reverse();
  return path.length && key(path[0].r, path[0].c) === startKey ? path : [];
}

function getSpeed() {
  const value = Number(document.getElementById("speedSlider").value);
  return [45, 22, 7, 0][value];
}

function wait(ms) { return ms ? new Promise(resolve => setTimeout(resolve, ms)) : Promise.resolve(); }

async function animateVisited(result, colorClass) {
  const delay = getSpeed();
  for (const node of result.visitedOrder) {
    if (!isStart(node.r, node.c) && !isGoal(node.r, node.c)) {
      cells[node.r][node.c].classList.add(colorClass);
      await wait(delay);
    }
  }
  if (result.backtrackOrder) {
    for (const node of result.backtrackOrder) {
      if (!isStart(node.r, node.c) && !isGoal(node.r, node.c)) {
        cells[node.r][node.c].classList.add("backtracking");
        await wait(delay);
      }
    }
  }
}

async function animatePath(path) {
  const delay = getSpeed();
  for (const node of path) {
    if (!isStart(node.r, node.c) && !isGoal(node.r, node.c)) {
      cells[node.r][node.c].classList.remove("visited-bfs", "visited-dfs", "backtracking");
      cells[node.r][node.c].classList.add("path");
      await wait(delay);
    }
  }
}

function setRunning(running) {
  isRunning = running;
  statusBadge.textContent = running ? "Running" : "Ready";
  statusBadge.classList.toggle("running", running);
  boardStatus.textContent = running ? "Algorithm running…" : "Maze ready";
  document.querySelectorAll("button").forEach(button => {
    if (button.id !== "speedSlider") button.disabled = running;
  });
  gridElement.style.pointerEvents = running ? "none" : "auto";
}

async function runAlgorithm(type, shouldClear = true) {
  if (isRunning) return null;
  setRunning(true);
  if (shouldClear) clearPath();
  const started = performance.now();
  const result = type === "bfs" ? bfs() : dfs();
  await animateVisited(result, type === "bfs" ? "visited-bfs" : "visited-dfs");

  if (result.path.length) {
    await animatePath(result.path);
  } else {
    showToast("No path found! Remove some walls.");
  }

  const elapsed = performance.now() - started;
  const stats = {
    name: type.toUpperCase(),
    nodes: result.visitedOrder.length,
    pathLength: result.path.length ? result.path.length - 1 : 0,
    time: elapsed,
    shortest: type === "bfs" ? result.path.length > 0 : result.path.length > 0,
    dataStructure: type === "bfs" ? "Queue (FIFO)" : "Stack / Recursion",
    found: result.path.length > 0
  };
  setRunning(false);
  boardStatus.textContent = stats.found ? `${stats.name} complete · ${stats.nodes} nodes` : "No path found";
  return stats;
}

function showToast(message) {
  toastElement.textContent = message;
  toastElement.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toastElement.classList.remove("show"), 2600);
}

async function visualize(type) {
  const stats = await runAlgorithm(type, true);
  if (!stats) return;
  runCount++;
  comparisonResults[type] = stats;
  updateComparison();
}

async function compareBoth() {
  if (isRunning) return;
  const bfsStats = await runAlgorithm("bfs", true);
  if (!bfsStats) return;
  comparisonResults.bfs = bfsStats;
  clearPath();
  boardStatus.textContent = "Switching to DFS…";
  await wait(180);
  const dfsStats = await runAlgorithm("dfs", false);
  if (!dfsStats) return;
  comparisonResults.dfs = dfsStats;
  runCount += 2;
  updateComparison();
}

function updateComparison() {
  const empty = document.getElementById("emptyComparison");
  const content = document.getElementById("comparisonContent");
  document.getElementById("runCount").textContent = `${runCount} run${runCount === 1 ? "" : "s"}`;

  if (!comparisonResults.bfs && !comparisonResults.dfs) {
    empty.classList.remove("hidden");
    content.classList.add("hidden");
    return;
  }
  empty.classList.add("hidden");
  content.classList.remove("hidden");

  const results = algorithms.map(type => comparisonResults[type]).filter(Boolean);
  const shortestWinners = results.filter(r => r.found);
  let shortestBest = null;
  let fewestNodes = null;
  if (shortestWinners.length) {
    shortestBest = shortestWinners.reduce((best, r) => r.pathLength < best.pathLength ? r : best);
  }
  if (results.length) {
    fewestNodes = results.reduce((best, r) => r.nodes < best.nodes ? r : best);
  }

  document.getElementById("resultCards").innerHTML = results.map(result => {
    const winnerLabels = [
      result === fewestNodes ? "Fewest nodes" : "",
      result === shortestBest ? "Shortest path" : ""
    ].filter(Boolean).map(text => `<span class="winner">${text}</span>`).join(" ");
    return `
      <article class="result-card ${result.name.toLowerCase()}">
        <div class="result-head"><strong>${result.name}</strong><span class="shortest">${result.found ? "Path found" : "No path"}</span></div>
        <div class="metrics">
          <div class="metric"><span>Visited</span><strong>${result.nodes}</strong></div>
          <div class="metric"><span>Path</span><strong>${result.pathLength}</strong></div>
          <div class="metric"><span>Time</span><strong>${result.time.toFixed(1)}ms</strong></div>
        </div>
        <div class="metrics" style="margin-top:7px">
          <div class="metric"><span>Shortest</span><strong>${result.name === "BFS" && result.found ? "Yes" : result.name === "DFS" && result.found ? "Not guaranteed" : "No"}</strong></div>
          <div class="metric" style="grid-column:span 1"><span>Data structure</span><strong>${result.dataStructure}</strong></div>
          <div class="metric"><span>Complexity</span><strong>O(V+E)</strong></div>
        </div>
        ${winnerLabels}
      </article>`;
  }).join("");

  renderBarChart("visitedChart", results, "nodes");
  renderBarChart("pathChart", results, "pathLength");
}

function renderBarChart(containerId, results, field) {
  const max = Math.max(...results.map(r => r[field]), 1);
  document.getElementById(containerId).innerHTML = results.map(r => {
    const width = Math.max(r[field] ? (r[field] / max) * 100 : 2, 2);
    return `<div class="bar-row"><span>${r.name}</span><div class="bar-track"><div class="bar ${r.name.toLowerCase()}" style="width:${width}%"></div></div><strong>${r[field]}</strong></div>`;
  }).join("");
}

function generateMaze() {
  if (isRunning) return;
  clearPath();
  walls.clear();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!isStart(r, c) && !isGoal(r, c) && Math.random() < 0.27) {
        walls.add(key(r, c));
      }
    }
  }

  const reachable = bfs().path.length > 0;
  if (!reachable) {
    walls.clear();
  }
  for (const row of cells) for (const cell of row) {
    cell.classList.remove("wall");
  }
  for (const wallKey of walls) {
    const [r, c] = wallKey.split("-").map(Number);
    cells[r][c].classList.add("wall");
  }
  comparisonResults = {};
  runCount = 0;
  updateComparison();
  boardStatus.textContent = walls.size ? "Random maze generated" : "Maze opened · walls cleared";
  showToast(walls.size ? "Reachable random maze generated." : "Maze was disconnected, so walls were cleared.");
}

function applyPointerAt(event) {
  const rect = gridElement.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const c = Math.floor(x / (rect.width / COLS));
  const r = Math.floor(y / (rect.height / ROWS));
  if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return null;
  return { r, c };
}

gridElement.addEventListener("pointerdown", event => {
  if (isRunning) return;
  gridElement.setPointerCapture?.(event.pointerId);
  const position = applyPointerAt(event);
  if (!position) return;
  if (isStart(position.r, position.c)) draggingNode = "start";
  else if (isGoal(position.r, position.c)) draggingNode = "goal";
  else {
    isDrawing = true;
    drawMode = walls.has(key(position.r, position.c)) ? "erase" : "wall";
    toggleWall(position.r, position.c);
  }
});

gridElement.addEventListener("pointermove", event => {
  if (isRunning) return;
  const position = applyPointerAt(event);
  if (!position) return;

  if (draggingNode) {
    for (const row of cells) for (const cell of row) cell.classList.remove("drag-target");
    cells[position.r][position.c].classList.add("drag-target");
  } else if (isDrawing) {
    toggleWall(position.r, position.c);
  }
});

gridElement.addEventListener("pointerup", event => {
  if (draggingNode) {
    const position = applyPointerAt(event);
    if (position) moveNode(draggingNode, position.r, position.c);
  }
  draggingNode = null;
  isDrawing = false;
  for (const row of cells) for (const cell of row) cell.classList.remove("drag-target");
});

gridElement.addEventListener("pointerleave", () => {
  if (!gridElement.hasPointerCapture?.(1) && !draggingNode) isDrawing = false;
});

function toggleWall(r, c) {
  if (isStart(r, c) || isGoal(r, c)) return;
  const wallKey = key(r, c);
  if (drawMode === "wall") {
    walls.add(wallKey);
    cells[r][c].classList.add("wall");
  } else {
    walls.delete(wallKey);
    cells[r][c].classList.remove("wall");
  }
  clearPath();
}

function moveNode(nodeName, r, c) {
  if (isRunning) return;
  if (walls.has(key(r, c))) return;
  if (nodeName === "start" && isGoal(r, c)) return;
  if (nodeName === "goal" && isStart(r, c)) return;

  if (nodeName === "start") start = { r, c };
  else goal = { r, c };
  clearPath();
  updateSpecialCells();
  comparisonResults = {};
  runCount = 0;
  updateComparison();
  boardStatus.textContent = "Node moved";
}

document.getElementById("bfsBtn").addEventListener("click", () => visualize("bfs"));
document.getElementById("dfsBtn").addEventListener("click", () => visualize("dfs"));
document.getElementById("compareBtn").addEventListener("click", compareBoth);
document.getElementById("mazeBtn").addEventListener("click", generateMaze);
document.getElementById("clearWallsBtn").addEventListener("click", clearWalls);
document.getElementById("clearPathBtn").addEventListener("click", () => {
  if (!isRunning) clearPath();
});
document.getElementById("resetBtn").addEventListener("click", resetBoard);

const speedSlider = document.getElementById("speedSlider");
const speedLabel = document.getElementById("speedLabel");
speedSlider.addEventListener("input", () => {
  speedLabel.textContent = ["Slow", "Medium", "Fast", "Instant"][speedSlider.value];
});

document.addEventListener("keydown", event => {
  if (event.target.matches("input, textarea")) return;
  if (event.key.toLowerCase() === "b") document.getElementById("bfsBtn").click();
  if (event.key.toLowerCase() === "d") document.getElementById("dfsBtn").click();
  if (event.key.toLowerCase() === "c") document.getElementById("compareBtn").click();
});

createGrid();
