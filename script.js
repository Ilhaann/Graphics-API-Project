// ============================================================================
// STAGE 1: APPLICATION STAGE
// Handling environment setup, state variables, and user input events.
// ============================================================================

const canvas = document.getElementById('graphicsCanvas');
const ctx = canvas.getContext('2d'); 
const particleCountEl = document.getElementById('particleCount');
const speedModeEl = document.getElementById('speedMode');

const particles = [];
const maxParticles = 150;
let globalSpeedMultiplier = 1;

const mouse = {
    x: null,
    y: null,
    radius: 150
};

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

window.addEventListener('mousemove', (event) => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
});

window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
});

window.addEventListener('click', (event) => {
    for (let i = 0; i < particles.length; i++) {
        const dx = particles[i].x - event.clientX;
        const dy = particles[i].y - event.clientY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 300) {
            const force = (300 - distance) / 20;
            particles[i].vx += (dx / distance) * force;
            particles[i].vy += (dy / distance) * force;
        }
    }
});

window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
        if (globalSpeedMultiplier === 1) {
            globalSpeedMultiplier = 3;
            speedModeEl.innerText = "Hyper Speed";
            speedModeEl.style.color = "#ff0055";
        } else if (globalSpeedMultiplier === 3) {
            globalSpeedMultiplier = 0.2;
            speedModeEl.innerText = "Slow Motion";
            speedModeEl.style.color = "#00bfff";
        } else {
            globalSpeedMultiplier = 1;
            speedModeEl.innerText = "Normal";
            speedModeEl.style.color = "#00ffcc";
        }
    }
});

// OBJECT 1: Star Particles (Circular Primitives)
class StarParticle {
    constructor() {
        this.reset();
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.radius = Math.random() * 3 + 1;
        this.baseSpeedX = (Math.random() * 2 - 1);
        this.baseSpeedY = (Math.random() * 2 - 1);
        this.vx = this.baseSpeedX;
        this.vy = this.baseSpeedY;
        this.color = `hsl(${Math.random() * 60 + 180}, 100%, 70%)`; 
        this.alpha = Math.random() * 0.5 + 0.5;
    }

    update() {
        this.vx += (this.baseSpeedX * globalSpeedMultiplier - this.vx) * 0.05;
        this.vy += (this.baseSpeedY * globalSpeedMultiplier - this.vy) * 0.05;
        this.x += this.vx;
        this.y += this.vy;

        if (mouse.x != null && mouse.y != null) {
            const dx = this.x - mouse.x;
            const dy = this.y - mouse.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < mouse.radius) {
                const force = (mouse.radius - distance) / mouse.radius;
                this.x += (dx / distance) * force * 4;
                this.y += (dy / distance) * force * 4;
            }
        }

        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
            this.reset();
        }
    }
}

// OBJECT 2: Cosmic Dust Core (Rectangular Primitives)
class DustCore {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = canvas.width / 2 + (Math.random() * 200 - 100);
        this.y = canvas.height / 2 + (Math.random() * 200 - 100);
        this.size = Math.random() * 4 + 2;
        this.angle = Math.random() * Math.PI * 2;
        this.orbitalRadius = Math.random() * 150 + 50;
        this.orbitalSpeed = (Math.random() * 0.02 + 0.005) * (Math.random() > 0.5 ? 1 : -1);
        this.color = `hsl(${Math.random() * 40 + 300}, 100%, 60%)`; 
    }

    update() {
        this.angle += this.orbitalSpeed * globalSpeedMultiplier;
        
        let targetCenterX = canvas.width / 2;
        let targetCenterY = canvas.height / 2;

        if (mouse.x != null && mouse.y != null) {
            targetCenterX = mouse.x;
            targetCenterY = mouse.y;
        }

        this.x = targetCenterX + Math.cos(this.angle) * this.orbitalRadius;
        this.y = targetCenterY + Math.sin(this.angle) * this.orbitalRadius;
    }
}

for (let i = 0; i < maxParticles / 2; i++) {
    particles.push(new StarParticle());
    particles.push(new DustCore());
}

// ============================================================================
// STAGE 2: GEOMETRY STAGE
// Calculating spatial logic, coordinate shifts, vectors, and boundary wrapping.
// ============================================================================
function processGeometryStage() {
    for (let i = 0; i < particles.length; i++) {
        particles[i].update(); 
    }
    particleCountEl.innerText = particles.length;
}

// ============================================================================
// STAGE 3: RASTERIZATION AND RENDERING STAGE
// Mapping shapes onto the screen pixel grid and drawing the final output.
// ============================================================================
function processRasterizationStage() {
    ctx.fillStyle = 'rgba(5, 5, 16, 0.2)'; 
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < particles.length; i++) {
        const item = particles[i];

        if (item instanceof StarParticle) {
            // Scan-converting and filling a circular arc primitive
            ctx.beginPath();
            ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2);
            ctx.fillStyle = item.color;
            ctx.globalAlpha = item.alpha;
            ctx.fill(); 
        } 
        else if (item instanceof DustCore) {
            // Scan-converting and filling a rectangular box primitive
            ctx.beginPath();
            ctx.fillStyle = item.color;
            ctx.globalAlpha = 0.8;
            ctx.fillRect(item.x, item.y, item.size, item.size); 
        }
    }
    ctx.globalAlpha = 1.0; 
}

function engineLoop() {
    processGeometryStage();      
    processRasterizationStage();  
    requestAnimationFrame(engineLoop); 
}

engineLoop();