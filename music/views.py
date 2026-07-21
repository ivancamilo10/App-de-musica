from django.shortcuts import render
from django.http import JsonResponse
import requests
from .models import Album, Playlist

# Vista de inicio / home
def home(request):
    albums = Album.objects.prefetch_related('canciones').all()  # Trae álbumes con canciones
    return render(request, "music/home.html", {"albums": albums})

# Vista de la biblioteca del usuario
def biblioteca(request):
    albums = Album.objects.prefetch_related('canciones').all()
    return render(request, "music/biblioteca.html", {"albums": albums})

# Vista de playlists del usuario
def playlists(request):
    if request.user.is_authenticated:
        playlists = Playlist.objects.filter(usuario=request.user)
    else:
        playlists = []  # O podrías mostrar un mensaje tipo: "Inicia sesión para ver tus playlists"
    return render(request, "music/playlists.html", {"playlists": playlists})

# Vista general de todas las playlists (lista pública)
def lista_playlists(request):
    playlists = Playlist.objects.all()
    return render(request, "music/playlists.html", {"playlists": playlists})

# Búsqueda de canciones usando Deezer API
def search_songs(request):
    query = request.GET.get('q', '')
    if not query:
        return JsonResponse({'tracks': []})
    
    try:
        # Call Deezer API for search
        response = requests.get(
            f'https://api.deezer.com/search/track?q={query}&limit=20'
        )
        data = response.json()
        
        tracks = []
        for item in data.get('data', []):
            tracks.append({
                'title': item['title'],
                'artist': item['artist']['name'],
                'cover': item['album']['cover_medium'],
                'youtube_id': None  # We'll search YouTube by track name + artist in frontend
            })
        
        return JsonResponse({'tracks': tracks})
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
