from django.contrib import admin
from django.urls import path
from django.contrib.auth import views as auth_views
from main import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', views.index, name='index'),
    path('login/', views.login_view, name='login'),
    path('register/', views.register_view, name='register'),
    path('logout/', auth_views.LogoutView.as_view(next_page='/'), name='logout'),
    path('choose/', views.choose_view, name='choose'),
    path('gravity/', views.gravity_view, name='gravity'),
    path('pendulum/', views.pendulum_view, name='pendulum'),
    path('projectile/', views.projectile_view, name='projectile'),
]