from django.urls import path
from . import views

app_name = 'music'

urlpatterns = [
    path('', views.home, name='home'),
    path('biblioteca/', views.biblioteca, name='biblioteca'),
    path('playlists/', views.playlists, name='playlists'),
    path('search/', views.search_songs, name='search'),
]
