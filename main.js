const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d', { alpha: false });

function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);
    render();
}
window.addEventListener('resize', resizeCanvas);

function drawGrid(width, height) {
    const gridSize = 50;
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    for (let x = 0; x < width; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
    }
    for (let y = 0; y < height; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
    }
    ctx.stroke();
}

function drawAssassin(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(3.5, 3.5); // Scale character up nicely

    // Global style
    ctx.lineWidth = 1.2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000000'; // Dark outlines

    // --- 1. Drop Shadow ---
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.beginPath();
    ctx.ellipse(0, 18, 10, 3.5, 0, 0, Math.PI * 2); 
    ctx.fill();

    // --- 2. Legs & Boots ---
    ctx.fillStyle = '#171717'; // Pants
    ctx.beginPath();
    // Left Leg
    ctx.moveTo(-4, 0); ctx.lineTo(-5, 14); ctx.lineTo(-1.5, 14); ctx.lineTo(0, 0);
    ctx.fill(); ctx.stroke();
    // Right Leg
    ctx.beginPath();
    ctx.moveTo(4, 0); ctx.lineTo(5, 14); ctx.lineTo(1.5, 14); ctx.lineTo(0, 0);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#0f0f0f'; // Boots
    ctx.fillRect(-7, 14, 6, 4); ctx.strokeRect(-7, 14, 6, 4);
    ctx.fillRect(1, 14, 6, 4); ctx.strokeRect(1, 14, 6, 4);

    // --- 3. Torso & Cloak (Longer, draped down near the boots) ---
    const cloakGrad = ctx.createLinearGradient(0, -12, 0, 12);
    cloakGrad.addColorStop(0, '#404040');
    cloakGrad.addColorStop(1, '#171717');
    
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(-8, -12); // Shoulders
    ctx.lineTo(8, -12);
    ctx.lineTo(10, 12); // Cloak body drops down much lower
    ctx.lineTo(-10, 12);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Neutral Sash
    ctx.fillStyle = '#525252';
    ctx.beginPath();
    ctx.moveTo(-8.5, -4);
    ctx.quadraticCurveTo(0, -1, 8.5, -6);
    ctx.lineTo(9, -2);
    ctx.quadraticCurveTo(0, 3, -9, -1);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // --- 4. Arms & Hands (Both resting, hidden slightly by the long cloak) ---
    ctx.fillStyle = '#262626';
    
    // Left Arm (Resting close)
    ctx.beginPath();
    ctx.moveTo(-8, -12);
    ctx.quadraticCurveTo(-13, -2, -9, 8);
    ctx.lineTo(-5, 6);
    ctx.lineTo(-7, -12);
    ctx.fill(); ctx.stroke();

    // Right Arm (Resting close)
    ctx.beginPath();
    ctx.moveTo(8, -12);
    ctx.quadraticCurveTo(13, -2, 9, 8);
    ctx.lineTo(5, 6);
    ctx.lineTo(7, -12);
    ctx.fill(); ctx.stroke();

    // --- 5. Head & Hood ---
    ctx.fillStyle = '#404040';
    ctx.beginPath();
    ctx.arc(0, -16, 12, 0, Math.PI * 2); 
    ctx.fill(); ctx.stroke();

    // Beak dropping down (Sharp V shape)
    ctx.beginPath();
    ctx.moveTo(-10, -16);
    ctx.quadraticCurveTo(0, -28, 10, -16);
    ctx.quadraticCurveTo(14, 0, 0, 6); // Sharp point of the hood drops down
    ctx.quadraticCurveTo(-14, 0, -10, -16);
    ctx.fill(); ctx.stroke();

    // Shadow Void inside hood (Completely hides the face)
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.moveTo(-8, -13);
    ctx.quadraticCurveTo(0, -22, 8, -13);
    ctx.quadraticCurveTo(8, -2, 0, 4); // Sharp shadow point fills the beak
    ctx.quadraticCurveTo(-8, -2, -8, -13);
    ctx.fill();

    ctx.restore();
}

function render() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    ctx.fillStyle = '#0a0a0a'; 
    ctx.fillRect(0, 0, width, height);
    
    drawGrid(width, height);
    
    const centerX = width / 2;
    const centerY = height / 2;
    
    drawAssassin(centerX, centerY);
}

// Initial setup and render
resizeCanvas();
