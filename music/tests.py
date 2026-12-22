from unittest.mock import Mock, patch

import requests
from django.test import TestCase
from django.urls import reverse

from .models import YouTubeMatch

SONG = {'title': 'Thunder', 'artist': 'Imagine Dragons'}


class YouTubeVideoTests(TestCase):
    def get(self):
        return self.client.get(reverse('music:youtube'), SONG).json()

    @patch('music.views.youtube_api_key', return_value=None)
    def test_sin_clave_no_busca(self, _):
        with patch('music.views.requests.get') as api:
            self.assertEqual(self.get(), {'configured': False, 'ids': []})
        api.assert_not_called()

    @patch('music.views.youtube_api_key', return_value='clave-falsa')
    def test_segunda_busqueda_sale_de_la_cache(self, _):
        response = Mock()
        response.json.return_value = {'items': [{'id': {'videoId': 'abc'}}]}
        with patch('music.views.requests.get', return_value=response) as api:
            self.assertEqual(self.get()['ids'], ['abc'])
            self.assertEqual(self.get()['ids'], ['abc'])
        api.assert_called_once()
        self.assertNotIn('clave-falsa', str(api.call_args.kwargs['params']))

    @patch('music.views.youtube_api_key', return_value='clave-falsa')
    def test_cuota_agotada_no_se_guarda(self, _):
        response = Mock(status_code=403)
        response.raise_for_status.side_effect = requests.HTTPError('403')
        with patch('music.views.requests.get', return_value=response):
            self.assertEqual(self.get(), {'configured': True, 'ids': [], 'reason': 'quota'})
        self.assertFalse(YouTubeMatch.objects.exists())


class CatalogTests(TestCase):
    def test_pide_canciones_a_itunes_y_permite_cache(self):
        response = Mock()
        response.json.return_value = {'results': [{'trackName': 'Thunder'}]}
        with patch('music.views.requests.get', return_value=response) as api:
            reply = self.client.get(reverse('music:catalog'), {'term': 'x', 'limit': '999'})
        self.assertEqual(reply.json()['results'], [{'trackName': 'Thunder'}])
        self.assertEqual(api.call_args.kwargs['params']['limit'], 50)
        self.assertIn('s-maxage', reply['Cache-Control'])

    def test_si_itunes_falla_responde_error(self):
        with patch('music.views.requests.get', side_effect=requests.ConnectionError):
            reply = self.client.get(reverse('music:catalog'), {'term': 'x'})
        self.assertEqual(reply.status_code, 502)
