// Настройки canvas
const canvas = document.getElementById('simulationCanvas');
const ctx = canvas.getContext('2d');
const WIDTH = 1100;
const HEIGHT = 650;
const GROUND_Y = HEIGHT - 50;

// Физические параметры
let GRAVITY = 0.8;
let ELASTICITY = 0.7;
let FRICTION = 0.99;

// Массив объектов
window.objects = [];

// Обработка переключателя гравитации
const gravityToggle = document.getElementById('gravityToggle');
if (gravityToggle) {
    gravityToggle.addEventListener('change', (e) => {
        GRAVITY = e.target.checked ? 0.8 : 0;
        console.log("Гравитация:", GRAVITY === 0 ? "Выключена" : "Включена");
    });
}

function resizeCanvas() {
    if (window.innerWidth < 768) {
        canvas.style.width = '100%';
        canvas.style.height = 'auto';
        canvas.width = window.innerWidth - 40;
        canvas.height = (canvas.width * 650) / 1100;
    } else {
        canvas.style.width = '';
        canvas.style.height = '';
        canvas.width = 1100;
        canvas.height = 650;
    }
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Получить значение массы из поля ввода (если пусто - вернуть null)
function getCustomMass() {
    const input = document.getElementById('customMass');
    if (input && input.value !== '') {
        let mass = parseFloat(input.value);
        if (isNaN(mass)) return null;
        mass = Math.min(Math.max(mass, 0.5), 50);
        return mass;
    }
    return null;
}

// Вычислить радиус на основе массы (для шаров)
function getRadiusFromMass(mass) {
    return Math.sqrt(mass * 100 / Math.PI);
}

// Размер кубика от массы
function getCubeSizeFromMass(mass) {
    return 20 + (mass - 0.5) * 1.5;
}

// Класс физического объекта
class PhysicsObject {
    constructor(x, y, radius, type = 'ball', color = null) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.type = type;
        this.mass = 1.0;
        this.vx = (Math.random() - 0.5) * 5;
        this.vy = (Math.random() - 0.5) * 3;
        
        if (color) {
            this.color = color;
        } else if (type === 'cube') {
            this.color = `hsl(${Math.random() * 360}, 70%, 60%)`;
        } else {
            this.color = `hsl(${Math.random() * 360}, 80%, 55%)`;
        }
        
        this.angle = 0;
        this.angularVelocity = (Math.random() - 0.5) * 0.1;
        this.size = 40;
    }
    
    collidesWith(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        let r1 = this.type === 'cube' ? this.size / 2 : this.radius;
        let r2 = other.type === 'cube' ? other.size / 2 : other.radius;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < r1 + r2;
    }
    
    resolveCollision(other) {
        const dx = other.x - this.x;
        const dy = other.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        let r1 = this.type === 'cube' ? this.size / 2 : this.radius;
        let r2 = other.type === 'cube' ? other.size / 2 : other.radius;
        const minDistance = r1 + r2;
        
        if (distance < minDistance) {
            const overlap = minDistance - distance;
            const angle = Math.atan2(dy, dx);
            
            const move1 = overlap * (other.mass / (this.mass + other.mass));
            const move2 = overlap * (this.mass / (this.mass + other.mass));
            
            this.x -= Math.cos(angle) * move1;
            this.y -= Math.sin(angle) * move1;
            other.x += Math.cos(angle) * move2;
            other.y += Math.sin(angle) * move2;
            
            const nx = dx / distance;
            const ny = dy / distance;
            const vrelx = other.vx - this.vx;
            const vrely = other.vy - this.vy;
            const velAlong = vrelx * nx + vrely * ny;
            
            if (velAlong < 0) {
                const e = ELASTICITY;
                const impulse = (1 + e) * velAlong / (this.mass + other.mass);
                
                this.vx += impulse * other.mass * nx;
                this.vy += impulse * other.mass * ny;
                other.vx -= impulse * this.mass * nx;
                other.vy -= impulse * this.mass * ny;
            }
        }
    }
    
    update() {
        this.vy += GRAVITY;
        this.x += this.vx;
        this.y += this.vy;
        
        if (this.type === 'cube') {
            this.angle += this.angularVelocity;
        }
        
        this.vx *= 0.998;
        this.vy *= 0.998;
        
        let r = this.type === 'cube' ? this.size / 2 : this.radius;
        
        if (this.y + r > GROUND_Y) {
            this.y = GROUND_Y - r;
            if (Math.abs(this.vy) > 1) {
                this.vy = -this.vy * ELASTICITY;
            } else {
                this.vy = 0;
            }
            this.vx *= FRICTION;
        }
        
        if (this.x - r < 0) {
            this.x = r;
            this.vx = -this.vx * ELASTICITY;
        }
        if (this.x + r > WIDTH) {
            this.x = WIDTH - r;
            this.vx = -this.vx * ELASTICITY;
        }
        if (this.y - r < 0) {
            this.y = r;
            this.vy = -this.vy * ELASTICITY;
        }
    }
    
    draw() {
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = "rgba(0,0,0,0.3)";
        
        if (this.type === 'cube') {
            ctx.translate(this.x, this.y);
            ctx.rotate(this.angle);
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2;
            ctx.strokeRect(-this.size / 2, -this.size / 2, this.size, this.size);
            ctx.setTransform(1, 0, 0, 1, 0, 0);
        } else {
            const gradient = ctx.createRadialGradient(
                this.x - this.radius / 3,
                this.y - this.radius / 3,
                0,
                this.x,
                this.y,
                this.radius
            );
            gradient.addColorStop(0, this.color);
            gradient.addColorStop(1, `rgba(0,0,0,0.3)`);
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2;
            ctx.stroke();
        }
        
        ctx.restore();
        
        ctx.fillStyle = 'white';
        ctx.font = 'bold 12px Arial';
        ctx.shadowBlur = 0;
        let yOffset = this.type === 'cube' ? this.size / 2 + 5 : this.radius + 5;
        ctx.fillText(`${this.mass.toFixed(1)}кг`, this.x - 12, this.y - yOffset);
    }
}

// Глобальные функции
window.addCube = function() {
    let customMass = getCustomMass();
    let mass;
    let size;
    
    if (customMass !== null) {
        mass = customMass;
        size = getCubeSizeFromMass(mass);
        size = Math.min(Math.max(size, 20), 100);
    } else {
        // Случайная масса от 0.5 до 30 кг
        mass = Math.random() * 29.5 + 0.5;
        size = 20 + (mass - 0.5) * 2.5;
        size = Math.min(Math.max(size, 20), 90);
    }
    
    const x = Math.random() * (WIDTH - size) + size / 2;
    const y = Math.random() * 200 + 50;
    
    const obj = new PhysicsObject(x, y, size / 2, 'cube', null);
    obj.mass = mass;
    obj.size = size;
    window.objects.push(obj);
    updateStats();
    console.log("Добавлен кубик! Масса:", mass.toFixed(2) + "кг");
    logAction('gravity_add_cube', { mass: mass });
}

window.addBall = function() {
    let customMass = getCustomMass();
    let mass;
    let radius;
    
    if (customMass !== null) {
        mass = customMass;
        radius = getRadiusFromMass(mass);
        radius = Math.min(Math.max(radius, 8), 40);
    } else {
        // Случайная масса от 0.5 до 30 кг
        mass = Math.random() * 29.5 + 0.5;
        radius = 12 + (mass - 0.5) * 1.2;
        radius = Math.min(Math.max(radius, 12), 45);
    }
    
    const x = Math.random() * (WIDTH - 2 * radius) + radius;
    const y = Math.random() * 200 + 50;
    
    const obj = new PhysicsObject(x, y, radius, 'ball', null);
    obj.mass = mass;
    window.objects.push(obj);
    updateStats();
    console.log("Добавлен шар! Масса:", mass.toFixed(2) + "кг");
    logAction('gravity_add_ball', { mass: mass.toFixed(2) });
}

window.clearAll = function() {
    window.objects = [];
    updateStats();
    console.log("Все объекты удалены!");
    logAction('gravity_clear', { count: 0 });
}

function drawEnvironment() {
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
    
    ctx.fillStyle = '#5a5a5a';
    for (let i = 0; i < WIDTH; i += 40) {
        ctx.fillRect(i, GROUND_Y - 3, 20, 6);
    }
    
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(0, 0, 5, HEIGHT);
    ctx.fillRect(WIDTH - 5, 0, 5, HEIGHT);
}

function updateStats() {
    const countEl = document.getElementById('objectCount');
    if (countEl) countEl.innerText = window.objects.length;
}

function animate() {
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    
    drawEnvironment();
    
    for (let i = 0; i < window.objects.length; i++) {
        for (let j = i + 1; j < window.objects.length; j++) {
            if (window.objects[i].collidesWith(window.objects[j])) {
                window.objects[i].resolveCollision(window.objects[j]);
            }
        }
    }
    
    for (let i = 0; i < window.objects.length; i++) {
        window.objects[i].update();
        window.objects[i].draw();
    }
    
    updateStats();
    
    requestAnimationFrame(animate);
}

// Обработчик клика по canvas
canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;
    
    const type = Math.random() > 0.5 ? 'ball' : 'cube';
    let customMass = getCustomMass();
    let mass;
    
    if (customMass !== null) {
        mass = customMass;
    } else {
        // Случайная масса от 0.5 до 30 кг
        mass = Math.random() * 29.5 + 0.5;
    }
    
    if (type === 'cube') {
        let size = getCubeSizeFromMass(mass);
        size = Math.min(Math.max(size, 20), 100);
        const obj = new PhysicsObject(mouseX, mouseY, size / 2, 'cube', null);
        obj.mass = mass;
        obj.size = size;
        window.objects.push(obj);
    } else {
        let radius = getRadiusFromMass(mass);
        radius = Math.min(Math.max(radius, 8), 40);
        const obj = new PhysicsObject(mouseX, mouseY, radius, 'ball', null);
        obj.mass = mass;
        window.objects.push(obj);
    }
    updateStats();
    console.log("Добавлен объект! Масса:", mass.toFixed(2) + "кг");
    logAction('gravity_click_add', { type: type, mass: mass.toFixed(2), x: mouseX, y: mouseY });
});

canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;
    
    let closest = null;
    let minDist = 50;
    for (let i = 0; i < window.objects.length; i++) {
        let obj = window.objects[i];
        let r = obj.type === 'cube' ? obj.size / 2 : obj.radius;
        const dx = obj.x - mouseX;
        const dy = obj.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minDist && dist < r + 10) {
            minDist = dist;
            closest = i;
        }
    }
    if (closest !== null) {
        window.objects.splice(closest, 1);
        updateStats();
        console.log("Объект удален!");
    }
    if (closest !== null) {
        logAction('gravity_remove', { index: closest });
    }
});

// Стартовые объекты
for (let i = 0; i < 3; i++) {
    window.addBall();
}
for (let i = 0; i < 2; i++) {
    window.addCube();
}
updateStats();

// Запуск
animate();

console.log("Симуляция гравитации загружена!");