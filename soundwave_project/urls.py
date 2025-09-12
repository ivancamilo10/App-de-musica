from django.contrib import admin
from django.urls import path
from music.views import home
from music import views

urlpatterns = [
    path('', views.home, name='home'),
    path('playlists/', views.playlists, name='playlists'),
    path('biblioteca/', views.biblioteca, name='biblioteca'),
]
