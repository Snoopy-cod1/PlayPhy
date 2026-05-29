        const canvas = document.getElementById('pendulumCanvas');
        const ctx = canvas.getContext('2d');
        
        // Размеры
        const WIDTH = 700;
        const HEIGHT = 500;
        const PIVOT_X = WIDTH / 2;
        const PIVOT_Y = 70;
        
        // Состояние маятника
        let angle = 0.5;  // радианы
        let angularVel = 0;
        let length = 2.0;
        let mass = 1.0;
        let damping = 0.002;
        let G = 9.8;
        
        let dragging = false;
        let paused = false;
        
        // Масштаб
        const SCALE = 65;
        
        // Элементы управления
        const lengthSlider = document.getElementById('lengthSlider');
        const massSlider = document.getElementById('massSlider');
        const dampingSlider = document.getElementById('dampingSlider');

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
        
        // Обновление параметров
        function updateParameters() {
            length = parseFloat(lengthSlider.value);
            mass = parseFloat(massSlider.value);
            damping = parseFloat(dampingSlider.value);
            
            document.getElementById('lengthValue').innerText = length.toFixed(2);
            document.getElementById('massValue').innerText = mass.toFixed(2);
            document.getElementById('dampingValue').innerText = damping.toFixed(4);
            
            logAction('pendulum_params', { length: length, mass: mass, damping: damping });
        }
        
        
        // Сброс
        function resetPendulum() {
            angle = 0.5;
            angularVel = 0;
            paused = false;

            logAction('pendulum_reset', { angle: angle });
        }
        
        // Пауза
        function togglePause() {
            paused = !paused;
            logAction('pendulum_pause', { paused: paused });
        }
        
        // Толчок
        function giveImpulse() {
            angularVel += 0.8;
            if (paused) paused = false;
            logAction('pendulum_impulse', { angularVel: angularVel.toFixed(2) });
        }
        
        // Физика
        function updatePhysics() {
            if (paused) return;
            
            // α = -(g/L) * θ
            const angularAcc = -(G / length) * angle;
            
            angularVel += angularAcc * 0.05;
            angle += angularVel * 0.05;
            
            // Затухание
            angularVel *= (1 - damping);
        }
        
        // Отрисовка
        function draw() {
            ctx.clearRect(0, 0, WIDTH, HEIGHT);
            
            // Фон
            ctx.fillStyle = '#1a1a2e';
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
            
            // Звездочки
            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            for(let i = 0; i < 80; i++) {
                if (Math.random() > 0.98) {
                    ctx.fillRect(Math.random() * WIDTH, Math.random() * HEIGHT, 1, 1);
                }
            }
            
            // Позиция грузика
            const bobX = PIVOT_X + length * SCALE * Math.sin(angle);
            const bobY = PIVOT_Y + length * SCALE * Math.cos(angle);
            
            // Нить
            ctx.beginPath();
            ctx.moveTo(PIVOT_X, PIVOT_Y);
            ctx.lineTo(bobX, bobY);
            ctx.strokeStyle = '#c0c0c0';
            ctx.lineWidth = 2.5;
            ctx.stroke();
            
            // Точка подвеса
            ctx.beginPath();
            ctx.arc(PIVOT_X, PIVOT_Y, 7, 0, Math.PI * 2);
            ctx.fillStyle = '#ffd700';
            ctx.fill();
            ctx.shadowBlur = 5;
            
            // Грузик (размер зависит от массы)
            const radius = 15 + mass * 4;
            const gradient = ctx.createRadialGradient(bobX - radius/3, bobY - radius/3, 0, bobX, bobY, radius);
            gradient.addColorStop(0, '#ff6b6b');
            gradient.addColorStop(1, '#8b0000');
            
            ctx.beginPath();
            ctx.arc(bobX, bobY, radius, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            
            // Блик
            ctx.beginPath();
            ctx.arc(bobX - radius/4, bobY - radius/4, radius/5, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            ctx.fill();
            
            ctx.shadowBlur = 0;
            
            // Дуга траектории
            ctx.beginPath();
            const arcRadius = length * SCALE;
            ctx.arc(PIVOT_X, PIVOT_Y, arcRadius, -Math.PI/2.3, Math.PI/2.3);
            ctx.strokeStyle = 'rgba(255,255,255,0.1)';
            ctx.lineWidth = 1;
            ctx.stroke();
            
            // Надпись массы на грузике
            ctx.fillStyle = 'white';
            ctx.font = 'bold 14px Arial';
            ctx.shadowBlur = 0;
            ctx.fillText(`${mass.toFixed(1)}кг`, bobX - 12, bobY + 5);
        }
        
        // Перетаскивание
        function handleMouseDown(e) {
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const mouseX = (e.clientX - rect.left) * scaleX;
            const mouseY = (e.clientY - rect.top) * scaleY;
            
            const bobX = PIVOT_X + length * SCALE * Math.sin(angle);
            const bobY = PIVOT_Y + length * SCALE * Math.cos(angle);
            const dist = Math.hypot(mouseX - bobX, mouseY - bobY);
            
            if (dist < 35) {
                dragging = true;
                canvas.style.cursor = 'grabbing';
                e.preventDefault();
            }
        }
        
        function handleMouseMove(e) {
            if (!dragging) return;
            
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const mouseX = (e.clientX - rect.left) * scaleX;
            const mouseY = (e.clientY - rect.top) * scaleY;
            
            let newAngle = Math.atan2(mouseX - PIVOT_X, mouseY - PIVOT_Y);
            newAngle = Math.min(Math.max(newAngle, -Math.PI / 2.2), Math.PI / 2.2);
            
            angle = newAngle;
            angularVel = 0;
            if (paused) paused = false;
        }
        
        function handleMouseUp() {
            dragging = false;
            canvas.style.cursor = 'grab';
        }
        
        // События
        canvas.addEventListener('mousedown', handleMouseDown);
        canvas.addEventListener('mousemove', handleMouseMove);
        canvas.addEventListener('mouseup', handleMouseUp);
        canvas.style.cursor = 'grab';
        
        // Слайдеры
        lengthSlider.addEventListener('input', updateParameters);
        massSlider.addEventListener('input', updateParameters);
        dampingSlider.addEventListener('input', updateParameters);
        
        // Анимация
        function animate() {
            updatePhysics();
            draw();
            requestAnimationFrame(animate);
        }
        
        updateParameters();
        animate();
        console.log("Симуляция загружена! Используйте кнопки на панели или кликайте по полю.");