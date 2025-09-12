from django.shortcuts import render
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
