const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d', { alpha: false });

let lastTime = 0;

const keys = {
    w: false, a: false, s: false, d: false
};

const player = {
    x: 1000,
    y: 1000,
    speed: 250, // pixels per second
    dir: 'S', // N, NE, E, SE, S, SW, W, NW
    state: 'idle', // idle, walk
    time: 0 // procedural animation timer
};

window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (keys.hasOwnProperty(k)) keys[k] = true;
});

window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (keys.hasOwnProperty(k)) keys[k] = false;
});

function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas(); // Initial size

function update(dt) {
    let dx = 0;
    let dy = 0;
    if (keys.w) dy -= 1;
    if (keys.s) dy += 1;
    if (keys.a) dx -= 1;
    if (keys.d) dx += 1;

    // Normalize diagonal movement
    if (dx !== 0 && dy !== 0) {
        const length = Math.sqrt(dx * dx + dy * dy);
        dx /= length;
        dy /= length;
    }

    player.x += dx * player.speed * dt;
    player.y += dy * player.speed * dt;

    if (dx !== 0 || dy !== 0) {
        player.state = 'walk';
        player.time += dt * 12; // animation speed
        
        // Determine 8-way direction
        if (dy < 0 && dx === 0) player.dir = 'N';
        else if (dy > 0 && dx === 0) player.dir = 'S';
        else if (dx > 0 && dy === 0) player.dir = 'E';
        else if (dx < 0 && dy === 0) player.dir = 'W';
        else if (dy < 0 && dx > 0) player.dir = 'NE';
        else if (dy < 0 && dx < 0) player.dir = 'NW';
        else if (dy > 0 && dx > 0) player.dir = 'SE';
        else if (dy > 0 && dx < 0) player.dir = 'SW';
    } else {
        player.state = 'idle';
        player.time += dt * 3; // slow breathing when idle
    }
}

function drawInfiniteGrid(camX, camY, width, height) {
    const gridSize = 50;
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1.5;

    // Modulo arithmetic for scrolling grid effect
    const offsetX = -(camX % gridSize);
    const offsetY = -(camY % gridSize);

    ctx.beginPath();
    for (let x = offsetX; x < width; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
    }
    for (let y = offsetY; y < height; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
    }
    ctx.stroke();
}

function drawReaper(p) {
    const dpr = window.devicePixelRatio || 1;
    const centerX = (canvas.width / dpr) / 2;
    const centerY = (canvas.height / dpr) / 2;
    
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(3.5, 3.5); 

    // Mirroring for West directions
    let isMirrored = false;
    let renderDir = p.dir;
    if (p.dir === 'W') { renderDir = 'E'; isMirrored = true; }
    if (p.dir === 'NW') { renderDir = 'NE'; isMirrored = true; }
    if (p.dir === 'SW') { renderDir = 'SE'; isMirrored = true; }

    if (isMirrored) {
        ctx.scale(-1, 1);
    }

    // Procedural animation
    const bobbing = p.state === 'walk' ? Math.abs(Math.sin(p.time)) * 1.5 : Math.sin(p.time) * 0.3;
    const legSwing = p.state === 'walk' ? Math.sin(p.time) : 0;

    // Global style
    ctx.lineWidth = 1.2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000000';

    // Drop Shadow (remains on ground)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.beginPath();
    ctx.ellipse(0, 18, 10, 3.5, 0, 0, Math.PI * 2); 
    ctx.fill();

    // Bob body
    ctx.translate(0, -bobbing);

    if (renderDir === 'S') drawFront(legSwing);
    else if (renderDir === 'N') drawBack(legSwing);
    else if (renderDir === 'E') drawSide(legSwing);
    else if (renderDir === 'SE') drawThreeQuarterFront(legSwing);
    else if (renderDir === 'NE') drawThreeQuarterBack(legSwing);

    ctx.restore();
}

function drawFront(legSwing) {
    ctx.fillStyle = '#111111'; 
    const lSwingY = legSwing * 2;
    const rSwingY = -legSwing * 2;
    
    // Legs
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-5, 14 - lSwingY); ctx.lineTo(-1.5, 14 - lSwingY); ctx.lineTo(0, 0); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(5, 14 - rSwingY); ctx.lineTo(1.5, 14 - rSwingY); ctx.lineTo(0, 0); ctx.fill(); ctx.stroke();
    
    // Boots
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(-7, 14 - lSwingY, 6, 4); ctx.strokeRect(-7, 14 - lSwingY, 6, 4);
    ctx.fillRect(1, 14 - rSwingY, 6, 4); ctx.strokeRect(1, 14 - rSwingY, 6, 4);

    // Torso
    const cloakGrad = ctx.createLinearGradient(0, -12, 0, 12);
    cloakGrad.addColorStop(0, '#2a2a2a'); cloakGrad.addColorStop(1, '#0a0a0a');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(-8, -12); ctx.lineTo(8, -12); ctx.lineTo(10, 12);
    ctx.lineTo(7, 9); ctx.lineTo(4, 13); ctx.lineTo(1, 10); ctx.lineTo(-2, 12); ctx.lineTo(-6, 9); ctx.lineTo(-10, 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Belt
    ctx.strokeStyle = '#795548'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-8, -2); ctx.quadraticCurveTo(0, 0, 8, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -1); ctx.quadraticCurveTo(5, 6, 3, 11); ctx.stroke();
    ctx.strokeStyle = '#000000'; ctx.lineWidth = 1.2;

    // Right Arm
    ctx.fillStyle = '#1c1c1c'; 
    ctx.beginPath(); ctx.moveTo(8, -12); ctx.quadraticCurveTo(14, -2, 14, 8); ctx.lineTo(8, 6); ctx.lineTo(6, -12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0e0e0'; ctx.beginPath(); ctx.arc(11, 7, 1.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    
    // Left Arm
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath(); ctx.moveTo(-8, -12); ctx.quadraticCurveTo(-14, -2, -14, 8); ctx.lineTo(-8, 6); ctx.lineTo(-6, -12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0e0e0'; ctx.beginPath(); ctx.arc(-11, 7, 1.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Hood
    ctx.fillStyle = '#2a2a2a'; 
    ctx.beginPath(); ctx.arc(0, -16, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-10, -16); ctx.quadraticCurveTo(0, -28, 10, -16); ctx.quadraticCurveTo(14, 0, 0, 6); ctx.quadraticCurveTo(-14, 0, -10, -16); ctx.fill(); ctx.stroke();
    
    // Void
    ctx.fillStyle = '#000000';
    ctx.beginPath(); ctx.moveTo(-8, -13); ctx.quadraticCurveTo(0, -22, 8, -13); ctx.quadraticCurveTo(8, -2, 0, 4); ctx.quadraticCurveTo(-8, -2, -8, -13); ctx.fill();
}

function drawBack(legSwing) {
    ctx.fillStyle = '#111111'; 
    const lSwingY = -legSwing * 2;
    const rSwingY = legSwing * 2;
    
    // Legs
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-5, 14 - lSwingY); ctx.lineTo(-1.5, 14 - lSwingY); ctx.lineTo(0, 0); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(5, 14 - rSwingY); ctx.lineTo(1.5, 14 - rSwingY); ctx.lineTo(0, 0); ctx.fill(); ctx.stroke();
    
    // Boots
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(-7, 14 - lSwingY, 6, 4); ctx.strokeRect(-7, 14 - lSwingY, 6, 4);
    ctx.fillRect(1, 14 - rSwingY, 6, 4); ctx.strokeRect(1, 14 - rSwingY, 6, 4);

    // Arms
    ctx.fillStyle = '#1c1c1c'; 
    ctx.beginPath(); ctx.moveTo(8, -12); ctx.quadraticCurveTo(14, -2, 14, 8); ctx.lineTo(8, 6); ctx.lineTo(6, -12); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -12); ctx.quadraticCurveTo(-14, -2, -14, 8); ctx.lineTo(-8, 6); ctx.lineTo(-6, -12); ctx.fill(); ctx.stroke();

    // Torso (Back, darker)
    const cloakGrad = ctx.createLinearGradient(0, -12, 0, 12);
    cloakGrad.addColorStop(0, '#252525'); cloakGrad.addColorStop(1, '#050505');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(-8, -12); ctx.lineTo(8, -12); ctx.lineTo(10, 12);
    ctx.lineTo(7, 9); ctx.lineTo(4, 13); ctx.lineTo(1, 10); ctx.lineTo(-2, 12); ctx.lineTo(-6, 9); ctx.lineTo(-10, 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Hood Back
    ctx.fillStyle = '#2a2a2a'; 
    ctx.beginPath(); ctx.arc(0, -16, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-10, -16); ctx.quadraticCurveTo(0, -28, 10, -16); ctx.quadraticCurveTo(0, -5, -10, -16); ctx.fill(); ctx.stroke();
}

function drawSide(legSwing) {
    const leg1SwingX = legSwing * 4;
    const leg1SwingY = -Math.abs(legSwing) * 2;
    const leg2SwingX = -legSwing * 4;
    const leg2SwingY = -Math.abs(legSwing) * 2 + 2; 

    // Back leg
    ctx.fillStyle = '#0a0a0a'; 
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-2 + leg2SwingX, 14 + leg2SwingY); ctx.lineTo(2 + leg2SwingX, 14 + leg2SwingY); ctx.fill(); ctx.stroke();
    ctx.fillRect(-3 + leg2SwingX, 14 + leg2SwingY, 5, 4); ctx.strokeRect(-3 + leg2SwingX, 14 + leg2SwingY, 5, 4);

    // Front leg
    ctx.fillStyle = '#111111'; 
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-2 + leg1SwingX, 14 + leg1SwingY); ctx.lineTo(2 + leg1SwingX, 14 + leg1SwingY); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(-3 + leg1SwingX, 14 + leg1SwingY, 5, 4); ctx.strokeRect(-3 + leg1SwingX, 14 + leg1SwingY, 5, 4);

    // Cloak Profile
    const cloakGrad = ctx.createLinearGradient(0, -12, 0, 12);
    cloakGrad.addColorStop(0, '#2a2a2a'); cloakGrad.addColorStop(1, '#0a0a0a');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(-4, -12); ctx.lineTo(4, -12); ctx.lineTo(6, 12);
    ctx.lineTo(2, 9); ctx.lineTo(0, 13); ctx.lineTo(-2, 10); ctx.lineTo(-5, 12); 
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Side Arm
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(6, -2, 6, 8); ctx.lineTo(1, 6); ctx.lineTo(-2, -12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0e0e0'; ctx.beginPath(); ctx.arc(4, 7, 1.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Head Profile
    ctx.fillStyle = '#2a2a2a'; 
    ctx.beginPath(); ctx.arc(0, -16, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    
    // Beak profile
    ctx.beginPath(); ctx.moveTo(0, -27); ctx.quadraticCurveTo(15, -20, 12, 0); ctx.quadraticCurveTo(8, -12, -4, -16); ctx.fill(); ctx.stroke();

    // Shadow void sliver
    ctx.fillStyle = '#000000';
    ctx.beginPath(); ctx.moveTo(5, -15); ctx.quadraticCurveTo(13, -15, 10, -2); ctx.quadraticCurveTo(6, -10, 5, -15); ctx.fill();
}

function drawThreeQuarterFront(legSwing) {
    ctx.scale(0.85, 1); // Squeeze
    
    ctx.fillStyle = '#111111'; 
    const lSwingY = legSwing * 2;
    const rSwingY = -legSwing * 2;
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(-4, 14 - lSwingY); ctx.lineTo(-0.5, 14 - lSwingY); ctx.lineTo(0, 0); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(6, 14 - rSwingY); ctx.lineTo(2.5, 14 - rSwingY); ctx.lineTo(0, 0); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(-6, 14 - lSwingY, 6, 4); ctx.strokeRect(-6, 14 - lSwingY, 6, 4);
    ctx.fillRect(2, 14 - rSwingY, 6, 4); ctx.strokeRect(2, 14 - rSwingY, 6, 4);

    const cloakGrad = ctx.createLinearGradient(0, -12, 0, 12);
    cloakGrad.addColorStop(0, '#2a2a2a'); cloakGrad.addColorStop(1, '#0a0a0a');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(-6, -12); ctx.lineTo(10, -12); ctx.lineTo(12, 12);
    ctx.lineTo(9, 9); ctx.lineTo(6, 13); ctx.lineTo(3, 10); ctx.lineTo(0, 12); ctx.lineTo(-4, 9); ctx.lineTo(-8, 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = '#795548'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(2, 0, 10, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -1); ctx.quadraticCurveTo(7, 6, 5, 11); ctx.stroke();
    ctx.strokeStyle = '#000000'; ctx.lineWidth = 1.2;

    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath(); ctx.moveTo(-6, -12); ctx.quadraticCurveTo(-12, -2, -12, 8); ctx.lineTo(-6, 6); ctx.lineTo(-4, -12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0e0e0'; ctx.beginPath(); ctx.arc(-9, 7, 1.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#1c1c1c'; 
    ctx.beginPath(); ctx.moveTo(10, -12); ctx.quadraticCurveTo(16, -2, 16, 8); ctx.lineTo(10, 6); ctx.lineTo(8, -12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0e0e0'; ctx.beginPath(); ctx.arc(13, 7, 1.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#2a2a2a'; 
    ctx.beginPath(); ctx.arc(2, -16, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -16); ctx.quadraticCurveTo(4, -28, 14, -16); ctx.quadraticCurveTo(16, 0, 4, 6); ctx.quadraticCurveTo(-10, 0, -6, -16); ctx.fill(); ctx.stroke();
    
    ctx.fillStyle = '#000000';
    ctx.beginPath(); ctx.moveTo(-2, -13); ctx.quadraticCurveTo(6, -22, 12, -13); ctx.quadraticCurveTo(12, -2, 4, 4); ctx.quadraticCurveTo(-2, -2, -2, -13); ctx.fill();
}

function drawThreeQuarterBack(legSwing) {
    ctx.scale(0.85, 1); // Squeeze
    
    ctx.fillStyle = '#111111'; 
    const lSwingY = -legSwing * 2;
    const rSwingY = legSwing * 2;
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(-4, 14 - lSwingY); ctx.lineTo(-0.5, 14 - lSwingY); ctx.lineTo(0, 0); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(6, 14 - rSwingY); ctx.lineTo(2.5, 14 - rSwingY); ctx.lineTo(0, 0); ctx.fill(); ctx.stroke();
    
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(-6, 14 - lSwingY, 6, 4); ctx.strokeRect(-6, 14 - lSwingY, 6, 4);
    ctx.fillRect(2, 14 - rSwingY, 6, 4); ctx.strokeRect(2, 14 - rSwingY, 6, 4);

    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath(); ctx.moveTo(10, -12); ctx.quadraticCurveTo(16, -2, 16, 8); ctx.lineTo(10, 6); ctx.lineTo(8, -12); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -12); ctx.quadraticCurveTo(-12, -2, -12, 8); ctx.lineTo(-6, 6); ctx.lineTo(-4, -12); ctx.fill(); ctx.stroke();

    const cloakGrad = ctx.createLinearGradient(0, -12, 0, 12);
    cloakGrad.addColorStop(0, '#252525'); cloakGrad.addColorStop(1, '#080808');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(-6, -12); ctx.lineTo(10, -12); ctx.lineTo(12, 12);
    ctx.lineTo(9, 9); ctx.lineTo(6, 13); ctx.lineTo(3, 10); ctx.lineTo(0, 12); ctx.lineTo(-4, 9); ctx.lineTo(-8, 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#2a2a2a'; 
    ctx.beginPath(); ctx.arc(2, -16, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -16); ctx.quadraticCurveTo(4, -28, 14, -16); ctx.quadraticCurveTo(4, -2, -6, -16); ctx.fill(); ctx.stroke();
}

function gameLoop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = (timestamp - lastTime) / 1000;
    lastTime = timestamp;

    update(dt);

    const dpr = window.devicePixelRatio || 1;
    ctx.fillStyle = '#0a0a0a'; 
    ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr);

    drawInfiniteGrid(player.x, player.y, canvas.width / dpr, canvas.height / dpr);
    drawReaper(player);

    requestAnimationFrame(gameLoop);
}

// Start Game Loop
requestAnimationFrame(gameLoop);
