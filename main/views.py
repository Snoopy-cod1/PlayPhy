from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login
from django.contrib.auth.models import User
from .models import Scenario
import logging
from main.utils.logger import logger

logger = logging.getLogger('physics_game')

def index(request):
    logger.info("Главная страница загружена")
    return render(request, 'index.html')

def login_view(request):
    if request.method == 'POST':
        username = request.POST['username']
        password = request.POST['password']
        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            logger.info(f"Пользователь {username} успешно вошёл в систему")
            return redirect('/choose/')
        else:
            logger.warning(f"Неудачная попытка входа: {username}")
    return render(request, 'login.html')

def register_view(request):
    if request.method == 'POST':
        username = request.POST['username']
        email = request.POST['email']
        password = request.POST['password']
        if User.objects.filter(username=username).exists():
            logger.warning(f"Попытка регистрации существующего пользователя: {username}")
            return render(request, 'register.html', {'error': 'Пользователь уже существует'})
        user = User.objects.create_user(username=username, email=email, password=password)
        user.save()
        logger.info(f"Зарегистрирован новый пользователь: {username}")
        return redirect('/login/')
    return render(request, 'register.html')

def choose_view(request):
    scenarios = Scenario.objects.all()
    logger.info(f"Загружено {scenarios.count()} сценариев")
    return render(request, 'choose.html', {'scenarios': scenarios})

def gravity_view(request):
    return render(request, 'gravity.html')

def pendulum_view(request):
    return render(request, 'pendulum.html')

def projectile_view(request):
    return render(request, 'projectile.html')