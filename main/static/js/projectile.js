        const canvas = document.getElementById('projectileCanvas');
        const ctx = canvas.getContext('2d');
        
        // Размеры (увеличенные)
        const WIDTH = 1000;
        const HEIGHT = 600;
        const GROUND_Y = HEIGHT - 60;
        
        // Параметры
        let angle = 45;
        let speed = 30;
        let mass = 1.0;
        let airResistance = 0;
        let G = 9.8;
        
        // Масштаб для отображения дальности (пикселей на метр)
        let pixelPerMeter = 3.5;
        
        // Состояние снаряда
        let projectile = {
            x: 100,
            y: GROUND_Y - 25,
            vx: 0,
            vy: 0,
            active: false,
            trail: []
        };
        
        let showTrajectory = true;
        let trajectoryPoints = [];
        
        // Начальная позиция пушки
        const CANNON_X = 100;
        const CANNON_Y = GROUND_Y - 25;
        
        // Элементы
        const angleSlider = document.getElementById('angleSlider');
        const speedSlider = document.getElementById('speedSlider');
        const massSlider = document.getElementById('massSlider');
        const airSlider = document.getElementById('airSlider');
        
// Адаптивный размер canvas
function resizeCanvas() {
    const container = canvas.parentElement;
    const maxWidth = container.clientWidth - 20;
    if (window.innerWidth < 768) {
        canvas.style.width = '100%';
        canvas.style.height = 'auto';
        // Меняем внутренние размеры для пропорций
        canvas.width = window.innerWidth - 40;
        canvas.height = (canvas.width * 600) / 1000;
    } else {
        canvas.style.width = '';
        canvas.style.height = '';
        canvas.width = 1000;
        canvas.height = 600;
    }
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

        // Обновление параметров
function updateParameters() {
    angle = parseFloat(angleSlider.value);
    speed = parseFloat(speedSlider.value);
    mass = parseFloat(massSlider.value);
    airResistance = parseFloat(airSlider.value);
    
    document.getElementById('angleValue').innerText = angle;
    document.getElementById('speedValue').innerText = speed;
    document.getElementById('massValue').innerText = mass.toFixed(1);
    document.getElementById('airValue').innerText = airResistance.toFixed(3);
    
    if (showTrajectory) {
        calculateTrajectory();
        draw();
    }
    logAction('projectile_update_params', { angle: angle, speed: speed, mass: mass, air: airResistance });
}
        
        // Расчет траектории
function calculateTrajectory() {
    trajectoryPoints = [];
    let rad = angle * Math.PI / 180;
    let vx = speed * Math.cos(rad);
    let vy = -speed * Math.sin(rad);
    let x = CANNON_X;
    let y = CANNON_Y;
    
    for (let t = 0; t < 15; t += 0.05) {
        let currentVx = vx;
        let currentVy = vy;
        let currentX = x;
        let currentY = y;
        
        // Симуляция с учётом сопротивления
        let stepVx = vx;
        let stepVy = vy;
        let stepX = x;
        let stepY = y;
        
        for (let step = 0; step < 1; step += 0.05) {
            // Сопротивление воздуха
            if (airResistance > 0) {
                let speedAbs = Math.hypot(stepVx, stepVy);
                let drag = airResistance * speedAbs / mass;
                stepVx -= stepVx * drag * 0.05;
                stepVy -= stepVy * drag * 0.05;
            }
            
            stepVy += G * 0.05;
            stepX += stepVx * 0.05;
            stepY += stepVy * 0.05;
        }
        
        x = stepX;
        y = stepY;
        vx = stepVx;
        vy = stepVy;
        
        if (y > GROUND_Y) break;
        if (x > WIDTH + 100) break;
        
        trajectoryPoints.push({x: x, y: y});
    }
}
        
        // Выстрел
        function shoot() {
            let rad = angle * Math.PI / 180;
            projectile.vx = speed * Math.cos(rad);
            projectile.vy = -speed * Math.sin(rad);
            projectile.x = CANNON_X;
            projectile.y = CANNON_Y;
            projectile.active = true;
            projectile.trail = [];
            
            document.getElementById('result').innerHTML = '🎯 Летит...';
            logAction('projectile_shoot', { angle: angle, speed: speed, mass: mass, air: airResistance });
        }
        
        // Сброс
        function reset() {
            projectile.active = false;
            projectile.trail = [];
            document.getElementById('result').innerHTML = '🎯 Дальность: -- м | Время полёта: -- с | Макс. высота: -- м';
            draw();
            logAction('projectile_reset', {});

        }
        
        // Показать/скрыть траекторию
        function toggleTrajectory() {
            showTrajectory = !showTrajectory;
            if (showTrajectory) {
                calculateTrajectory();
            } else {
                trajectoryPoints = [];
            }
            draw();
            logAction('projectile_toggle_trajectory', { show: showTrajectory });
        }
        
        // Обновление физики
        function updatePhysics() {
            if (!projectile.active) return;
            
            // Сопротивление воздуха
            if (airResistance > 0) {
                let speedAbs = Math.hypot(projectile.vx, projectile.vy);
                let drag = airResistance * speedAbs / mass;
                projectile.vx -= projectile.vx * drag * 0.05;
                projectile.vy -= projectile.vy * drag * 0.05;
            }
            
            // Гравитация
            projectile.vy += G * 0.05;
            
            // Движение
            projectile.x += projectile.vx * 0.05;
            projectile.y += projectile.vy * 0.05;
            
            // Сохраняем след
            projectile.trail.push({x: projectile.x, y: projectile.y});
            if (projectile.trail.length > 60) {
                projectile.trail.shift();
            }
            
            // Проверка попадания в землю
            if (projectile.y >= GROUND_Y - 8) {
                projectile.active = false;
                
                let distance = (projectile.x - CANNON_X) / pixelPerMeter;
                let time = (projectile.x - CANNON_X) / (speed * Math.cos(angle * Math.PI / 180));
                time = time.toFixed(1);
                
                // Расчет максимальной высоты
                let maxHeight = (Math.pow(speed * Math.sin(angle * Math.PI / 180), 2)) / (2 * G);
                
                document.getElementById('result').innerHTML = `🎯 Дальность: ${Math.floor(distance)} м | Время: ${time} с | Макс. высота: ${maxHeight.toFixed(1)} м`;
            }
            
            // Проверка границ
            if (projectile.x < 0 || projectile.x > WIDTH + 200) {
                projectile.active = false;
            }
        }
        
        // Отрисовка пушки
        function drawCannon() {
            let rad = angle * Math.PI / 180;
            let barrelLength = 50;
            let barrelEndX = CANNON_X + barrelLength * Math.cos(rad);
            let barrelEndY = CANNON_Y + barrelLength * Math.sin(rad);
            
            // Тень пушки
            ctx.shadowBlur = 5;
            ctx.shadowColor = "rgba(0,0,0,0.3)";
            
            // Колеса
            ctx.beginPath();
            ctx.arc(CANNON_X - 20, CANNON_Y + 12, 12, 0, Math.PI * 2);
            ctx.fillStyle = '#333';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(CANNON_X + 10, CANNON_Y + 12, 12, 0, Math.PI * 2);
            ctx.fill();
            
            // Спицы колес
            ctx.beginPath();
            ctx.arc(CANNON_X - 20, CANNON_Y + 12, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#888';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(CANNON_X + 10, CANNON_Y + 12, 5, 0, Math.PI * 2);
            ctx.fill();
            
            // Корпус пушки
            ctx.fillStyle = '#555';
            ctx.fillRect(CANNON_X - 30, CANNON_Y - 18, 50, 30);
            
            // Детали корпуса
            ctx.fillStyle = '#777';
            ctx.fillRect(CANNON_X - 25, CANNON_Y - 10, 40, 8);
            
            // Ствол
            ctx.beginPath();
            ctx.moveTo(CANNON_X, CANNON_Y - 4);
            ctx.lineTo(barrelEndX, barrelEndY - 5);
            ctx.lineTo(barrelEndX, barrelEndY + 8);
            ctx.lineTo(CANNON_X, CANNON_Y + 6);
            ctx.fillStyle = '#666';
            ctx.fill();
            
            // Утолщение на конце ствола
            ctx.beginPath();
            ctx.ellipse(barrelEndX, barrelEndY + 1, 6, 8, rad, 0, Math.PI * 2);
            ctx.fillStyle = '#555';
            ctx.fill();
            
            // Огонь при выстреле
            if (projectile.active && projectile.x < CANNON_X + 30) {
                ctx.beginPath();
                ctx.ellipse(barrelEndX + 5, barrelEndY + 1, 10, 8, rad, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255,100,0,0.7)';
                ctx.fill();
                ctx.beginPath();
                ctx.ellipse(barrelEndX + 12, barrelEndY + 1, 6, 5, rad, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255,200,0,0.5)';
                ctx.fill();
            }
            
            ctx.shadowBlur = 0;
        }
        
        // Отрисовка
        function draw() {
            ctx.clearRect(0, 0, WIDTH, HEIGHT);
            
            // Небо с градиентом
            const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
            skyGrad.addColorStop(0, '#87CEEB');
            skyGrad.addColorStop(1, '#B0E0E6');
            ctx.fillStyle = skyGrad;
            ctx.fillRect(0, 0, WIDTH, GROUND_Y);
            
            // Земля
            ctx.fillStyle = '#6B8E23';
            ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
            
            // Трава
            ctx.fillStyle = '#556B2F';
            ctx.fillRect(0, GROUND_Y - 8, WIDTH, 8);
            
            // Облака
            ctx.fillStyle = 'rgba(255,255,255,0.8)';
            ctx.beginPath();
            ctx.ellipse(200, 70, 50, 35, 0, 0, Math.PI * 2);
            ctx.ellipse(250, 60, 45, 30, 0, 0, Math.PI * 2);
            ctx.ellipse(160, 65, 40, 28, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.beginPath();
            ctx.ellipse(700, 90, 55, 38, 0, 0, Math.PI * 2);
            ctx.ellipse(760, 80, 45, 32, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Солнце
            ctx.beginPath();
            ctx.arc(900, 60, 35, 0, Math.PI * 2);
            ctx.fillStyle = '#FFD700';
            ctx.fill();
            
            // Траектория (пунктирная линия)
            if (showTrajectory && trajectoryPoints.length > 0) {
                ctx.beginPath();
                ctx.setLineDash([8, 8]);
                ctx.moveTo(trajectoryPoints[0].x, trajectoryPoints[0].y);
                for (let point of trajectoryPoints) {
                    ctx.lineTo(point.x, point.y);
                }
                ctx.strokeStyle = 'rgba(0,0,0,0.4)';
                ctx.lineWidth = 2.5;
                ctx.stroke();
                ctx.setLineDash([]);
            }
            
            // След снаряда
            for (let i = 0; i < projectile.trail.length; i++) {
                let alpha = i / projectile.trail.length;
                ctx.beginPath();
                ctx.arc(projectile.trail[i].x, projectile.trail[i].y, 4, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255,80,0,${alpha * 0.4})`;
                ctx.fill();
            }
            
            // Снаряд (крупнее)
            if (projectile.active || (!projectile.active && projectile.trail.length > 0)) {
                ctx.shadowBlur = 8;
                ctx.shadowColor = "rgba(0,0,0,0.3)";
                
                // Свечение
                ctx.beginPath();
                ctx.arc(projectile.x, projectile.y, 9, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255,100,0,0.3)';
                ctx.fill();
                
                // Ядро
                ctx.beginPath();
                ctx.arc(projectile.x, projectile.y, 7, 0, Math.PI * 2);
                ctx.fillStyle = '#e74c3c';
                ctx.fill();
                
                // Блик
                ctx.beginPath();
                ctx.arc(projectile.x - 2, projectile.y - 2, 2, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255,255,255,0.6)';
                ctx.fill();
                
                ctx.shadowBlur = 0;
            }
            
            // Пушка
            drawCannon();
            
            // Мишень (далеко)
            ctx.beginPath();
            ctx.arc(WIDTH - 60, GROUND_Y - 15, 18, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0,0,0,0.15)';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(WIDTH - 60, GROUND_Y - 15, 12, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0,0,0,0.25)';
            ctx.fill();
            ctx.fillStyle = '#e74c3c';
            ctx.beginPath();
            ctx.arc(WIDTH - 60, GROUND_Y - 15, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(WIDTH - 60, GROUND_Y - 15, 2, 0, Math.PI * 2);
            ctx.fill();
            
            // Линия дальности
            ctx.beginPath();
            ctx.moveTo(CANNON_X, GROUND_Y + 5);
            ctx.lineTo(WIDTH - 20, GROUND_Y + 5);
            ctx.strokeStyle = 'rgba(0,0,0,0.2)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
        
        // Выстрел по клику
        function handleCanvasClick(e) {
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const mouseX = (e.clientX - rect.left) * scaleX;
            const mouseY = (e.clientY - rect.top) * scaleY;
            
            let dx = mouseX - CANNON_X;
            let dy = (CANNON_Y - mouseY);
            let clickAngle = Math.atan2(dy, dx) * 180 / Math.PI;
            clickAngle = Math.min(Math.max(clickAngle, 5), 85);
            
            angleSlider.value = Math.floor(clickAngle);
            updateParameters();
            shoot();
            logAction('projectile_click_shoot', { angle: clickAngle, x: mouseX, y: mouseY });
        }
        
        // События
        canvas.addEventListener('click', handleCanvasClick);
        
        angleSlider.addEventListener('input', updateParameters);
        speedSlider.addEventListener('input', updateParameters);
        massSlider.addEventListener('input', updateParameters);
        airSlider.addEventListener('input', updateParameters);
        
        // Анимация
        function animate() {
            updatePhysics();
            draw();
            requestAnimationFrame(animate);
        }
        
        updateParameters();
        calculateTrajectory();
        animate();
        console.log("Симуляция загружена! Используйте кнопки на панели или кликайте по полю.");