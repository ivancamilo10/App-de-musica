from django.db import models
from django.contrib.auth.models import User

class Album(models.Model):
    titulo = models.CharField(max_length=200)
    artista = models.CharField(max_length=200)
    portada = models.ImageField(upload_to="portadas/", null=True, blank=True)
    fecha_lanzamiento = models.DateField()

    def __str__(self):
        return f"{self.titulo} - {self.artista}"


class Cancion(models.Model):
    album = models.ForeignKey(Album, on_delete=models.CASCADE, related_name="canciones")
    titulo = models.CharField(max_length=200)
    duracion = models.DurationField()
    archivo = models.FileField(upload_to="canciones/")

    def __str__(self):
        return self.titulo
    
class YouTubeMatch(models.Model):
    """Resultado de una búsqueda en YouTube, para no gastar cuota dos veces."""
    consulta = models.CharField(max_length=200, unique=True)
    video_ids = models.JSONField(default=list)
    actualizado = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.consulta


class Playlist(models.Model):
    nombre = models.CharField(max_length=100)
    usuario = models.ForeignKey(User, on_delete=models.CASCADE, related_name='playlists')
    canciones = models.ManyToManyField(Cancion, related_name='playlists')
    portada = models.ImageField(upload_to='playlists/', blank=True, null=True)

    def __str__(self):
        return f"{self.nombre} - {self.usuario.username}"