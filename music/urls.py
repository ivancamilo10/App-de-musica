from django.urls import path
from . import views

app_name = 'music'

urlpatterns = [
    path('', views.home, name='home'),
    path('biblioteca/', views.biblioteca, name='biblioteca'),
    path('playlists/', views.playlists, name='playlists'),
    path('search/', views.search_songs, name='search'),
    path('catalogo/', views.catalog, name='catalog'),
    path('exitos/', views.top_songs, name='top'),
    path('similares/', views.similar, name='similar'),
    path('youtube/', views.youtube_video, name='youtube'),
    path('sw.js', views.service_worker, name='sw'),
]
