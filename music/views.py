import os
import random
import re
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta

from django.conf import settings
from django.db import DatabaseError
from django.shortcuts import render
from django.http import HttpResponse, JsonResponse
from django.utils import timezone
from dotenv import dotenv_values
import requests
from .models import Album, Playlist, YouTubeMatch

# YouTube no permite conservar sus datos más de 30 días
YOUTUBE_CACHE = timedelta(days=30)


def youtube_api_key():
    # Los archivos se leen en cada petición para no reiniciar al cambiar la clave.
    # En Vercel no existen (.vercelignore) y se usa la variable de entorno.
    for name in ('.env.local', '.env'):
        key = dotenv_values(settings.BASE_DIR / name).get('YOUTUBE_API_KEY')
        if key:
            return key
    return os.getenv('YOUTUBE_API_KEY')


# El service worker se sirve desde la raíz para que controle toda la app
def service_worker(request):
    code = (settings.BASE_DIR / 'music' / 'sw.js').read_text(encoding='utf-8')
    return HttpResponse(code, content_type='application/javascript')


# Catálogo de canciones. Se consulta desde el servidor porque en iPhone
# iTunes responde redirigiendo a la app Música y el navegador no puede leerlo.
def catalog(request):
    term = request.GET.get('term', '').strip()[:100]
    if not term:
        return JsonResponse({'results': []}, status=400)

    limit = request.GET.get('limit', '')
    params = {
        'term': term,
        'media': 'music',
        'entity': 'song',
        'limit': min(int(limit), 50) if limit.isdecimal() else 25,
    }
    if request.GET.get('attribute') == 'artistTerm':
        params['attribute'] = 'artistTerm'

    try:
        response = requests.get('https://itunes.apple.com/search', params=params, timeout=8)
        response.raise_for_status()
        results = response.json()['results']
    except (requests.RequestException, ValueError, KeyError):
        return JsonResponse({'results': []}, status=502)

    reply = JsonResponse({'results': results})
    # La CDN de Vercel guarda la respuesta un día: menos peticiones a Apple
    reply['Cache-Control'] = 'public, max-age=3600, s-maxage=86400'
    return reply


# Las canciones más escuchadas del momento en Colombia (lista pública de iTunes)
TOP_FEED = 'https://itunes.apple.com/co/rss/topsongs/limit=30/json'


def top_songs(request):
    try:
        response = requests.get(TOP_FEED, timeout=8)
        response.raise_for_status()
        tracks = []
        for entry in response.json()['feed']['entry']:
            preview = next((link['attributes']['href'] for link in entry['link']
                            if link['attributes'].get('type', '').startswith('audio')), None)
            if preview:
                tracks.append({
                    'title': entry['im:name']['label'],
                    'artist': entry['im:artist']['label'],
                    'cover': entry['im:image'][-1]['label'].replace('170x170', '300x300'),
                    'previewUrl': preview,
                })
    except (requests.RequestException, ValueError, KeyError, TypeError, IndexError):
        return JsonResponse({'tracks': []}, status=502)

    reply = JsonResponse({'tracks': tracks})
    reply['Cache-Control'] = 'public, max-age=900, s-maxage=3600'
    return reply


# Canciones parecidas: Deezer dice qué artistas se parecen e iTunes pone sus canciones
def related_artists(name):
    try:
        found = requests.get('https://api.deezer.com/search/artist',
                             params={'q': name, 'limit': 1}, timeout=6).json()['data']
        if not found:
            return []
        related = requests.get(f"https://api.deezer.com/artist/{int(found[0]['id'])}/related",
                               params={'limit': 12}, timeout=6).json()['data']
        return [item['name'] for item in related]
    except (requests.RequestException, ValueError, KeyError, TypeError):
        return []


def plain(text):
    return unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode().lower()


def artist_songs(name):
    try:
        response = requests.get('https://itunes.apple.com/search', timeout=6, params={
            'term': name, 'media': 'music', 'entity': 'song', 'attribute': 'artistTerm', 'limit': 8,
        })
        response.raise_for_status()
        # iTunes también devuelve coincidencias sueltas: solo valen las de ese artista
        wanted = plain(name)
        return [song for song in response.json()['results'] if wanted in plain(song.get('artistName', ''))]
    except (requests.RequestException, ValueError, KeyError):
        return []


def similar(request):
    # De una colaboración («A & B», «A feat. B») se toma el primer artista
    artist = re.split(r'\s*(?:,|&| feat\.? | ft\.? )\s*', request.GET.get('artist', '').strip()[:100])[0]
    if not artist:
        return JsonResponse({'results': []}, status=400)

    related = related_artists(artist)
    names = [artist] + random.sample(related, min(5, len(related)))
    with ThreadPoolExecutor(max_workers=len(names)) as pool:
        lists = list(pool.map(artist_songs, names))

    results = [song for songs in lists for song in random.sample(songs, min(3, len(songs)))]
    random.shuffle(results)
    reply = JsonResponse({'results': results})
    if results:
        reply['Cache-Control'] = 'public, max-age=600, s-maxage=3600'
    return reply


# Ids de video de YouTube para una canción
def youtube_video(request):
    title = request.GET.get('title', '').strip()
    artist = request.GET.get('artist', '').strip()
    if not title:
        return JsonResponse({'configured': True, 'ids': []}, status=400)

    key = youtube_api_key()
    if not key:
        return JsonResponse({'configured': False, 'ids': []})

    query = f'{artist} {title}'.strip().lower()[:200]
    try:
        match = YouTubeMatch.objects.filter(
            consulta=query, actualizado__gte=timezone.now() - YOUTUBE_CACHE
        ).first()
    except DatabaseError:
        match = None  # sin base de datos se sigue buscando, solo sin caché
    if match:
        return JsonResponse({'configured': True, 'ids': match.video_ids})

    try:
        response = requests.get(
            'https://www.googleapis.com/youtube/v3/search',
            params={
                'part': 'id',
                'q': query,
                'type': 'video',
                'videoEmbeddable': 'true',
                'videoCategoryId': '10',  # Música
                'maxResults': 5,
            },
            # La clave va en cabecera para que no aparezca en URLs ni en errores
            headers={'X-Goog-Api-Key': key},
            timeout=8,
        )
        response.raise_for_status()
        ids = [item['id']['videoId'] for item in response.json().get('items', [])]
    except (requests.RequestException, ValueError, KeyError):
        status = getattr(locals().get('response'), 'status_code', None)
        reason = {400: 'key', 401: 'key', 403: 'quota', 429: 'quota'}.get(status, 'error')
        return JsonResponse({'configured': True, 'ids': [], 'reason': reason})

    try:
        YouTubeMatch.objects.update_or_create(consulta=query, defaults={'video_ids': ids})
    except DatabaseError:
        pass
    return JsonResponse({'configured': True, 'ids': ids})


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
