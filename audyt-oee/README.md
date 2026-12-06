# Audyt raportów OEE

Samodzielne laboratorium MES, 135 minut: instrukcja (10), trzy przypadki (po 30) i końcowy audyt (35).

Otwórz `index.html` bez serwera lub użyj podstrony `/symulator-oee/audyt-oee/` po scaleniu i wdrożeniu GitHub Pages.

Strona obejmuje instrukcję, przykład, formularz, sprawdzanie liczb w przypadkach 1–3, podpowiedzi, zapis w przeglądarce, eksport/import JSON i wydruk odpowiedzi do PDF. Nie wysyła odpowiedzi prowadzącej. Audyt końcowy nie zawiera odpowiedzi w kodzie strony. To narzędzie do nauki, nie zabezpieczony system egzaminacyjny.

Klucz prowadzącej nie jest publikowany w repozytorium. Materiały Word są przekazane oddzielnie.

Walidacja: uruchomiono JavaScript w Node z modelem DOM, sprawdzono 42 pola, liczby z przecinkiem, błędne i puste dane, zapis/odczyt/reset i niezależne obliczenia. Pełny test przeglądarkowy (układ, pobieranie plików i druk) pozostaje do wykonania: lokalny Chromium jest niedostępny, a pobranie silnika zostało zablokowane.
