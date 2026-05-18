// 32x32 Chibi Assassin Pixel Art Data
const sprite32 = [
  "................................", // 0
  "............11111111............", // 1
  "..........116666554411..........", // 2
  ".........16655555544441.........", // 3
  "........1655555555444441........", // 4
  ".......165555555554444441.......", // 5
  "......16555555555544444441......", // 6
  "......16555555555544444441......", // 7
  ".....1655555555555444444441.....", // 8
  ".....1655555555555444444441.....", // 9
  ".....1555555555555444444441.....", // 10
  ".....1555555555555444444441.....", // 11
  "....155555111111111111444441....", // 12
  "...15555177771554417777144441...", // 13 (Prominent Beak base)
  "...15541777777154177777713441...", // 14 (Beak mid)
  "...15541778877711777887713441...", // 15 (Beak tip between eyes)
  "...15541778877777777887713441...", // 16 (Eyes)
  "....154411777777777777113441....", // 17
  "....154441111111111111133341....", // 18 (Collar)
  "...15554441111EEEE11113333341...", // 19 (Cloak massively draping over shoulders)
  "..1655554411EEEEEEEE1133333341..", // 20 (Shoulders spread to maximum width)
  "..1655544411BBBBBBBB1133333341..", // 21 (Belt)
  "...155544111BBAAAABB111333341...", // 22 (Buckle)
  "...15544411EEEEEEEEEE11333341...", // 23 (Cloak flows straight down from huge shoulders)
  "...1544411EEEEEEEEEEEE1133341...", // 24 (Stout Zelda-size pants)
  "....144411FFFFFFFFFFFF113341....", // 25 (Boots)
  "....14411FFFFFFFFFFFFFF11341....", // 26
  ".....1111FFFFFFFFFFFFFF1111.....", // 27
  ".....141.11111111111111.131.....", // 28 (Cloak tips pool slightly on sides of boots)
  "................................", // 29
  "................................", // 30
  "................................"  // 31
];

// Color Palette with advanced neutral shading
const palette = {
  '.': null,
  '1': '#09090b', // Deep outline
  '2': '#27272a', // Very Dark Gray (unused)
  '3': '#3f3f46', // Dark Gray (unused)
  '4': '#52525b', // Mid Gray (Shaded side of cloak)
  '5': '#a1a1aa', // Light Gray (Main cloak color)
  '6': '#e4e4e7', // Highlight Gray (Top-left light)
  '7': '#000000', // Face Void (Pitch black for maximum contrast)
  '8': '#ffffff', // Glowing White Eyes
  'A': '#facc15', // Gold Buckle
  'B': '#451a03', // Leather Belt
  'E': '#27272a', // Dark outfit underneath
  'F': '#18181b'  // Dark Boots
};

// Draw to Art Canvas (32x32)
const artCanvas = document.getElementById('artCanvas');
const ctx = artCanvas.getContext('2d');

for (let y = 0; y < 32; y++) {
  for (let x = 0; x < 32; x++) {
    const char = sprite32[y][x];
    if (char && palette[char]) {
      ctx.fillStyle = palette[char];
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

// Draw Grid Overlay
const gridCanvas = document.getElementById('gridCanvas');
const gridCtx = gridCanvas.getContext('2d');
const gridSize = 32;
const cellSize = 640 / gridSize; // 20px per cell visually
let showGrid = true;

function drawGrid() {
  gridCtx.clearRect(0, 0, gridCanvas.width, gridCanvas.height);
  if (!showGrid) return;
  
  gridCtx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  gridCtx.lineWidth = 0.5;
  
  for (let i = 0; i <= gridSize; i++) {
    // Vertical lines
    gridCtx.beginPath();
    gridCtx.moveTo(i * cellSize, 0);
    gridCtx.lineTo(i * cellSize, 640);
    gridCtx.stroke();
    
    // Horizontal lines
    gridCtx.beginPath();
    gridCtx.moveTo(0, i * cellSize);
    gridCtx.lineTo(640, i * cellSize);
    gridCtx.stroke();
  }
}

drawGrid();

// Event Listener for Grid Toggle
document.getElementById('toggleGridBtn').addEventListener('click', () => {
  showGrid = !showGrid;
  drawGrid();
});
