# Symulator OEE dla MES

Kompletny kod źródłowy interaktywnego laboratorium OEE, przygotowany do GitHub Pages.
Wersja eksportowana: 1, 6 listopada 2026 r.


- Czas planowany i czas pracy, liczniki wyprodukowanych i dobrych sztuk oraz obie prędkości.
- Obliczenia A, P, Q i OEE na żywo; prędkość rzeczywista powiązana z liczbą sztuk.
- Przykłady początkowe, reset i własny punkt odniesienia.
- Straty materiałowe, postój, spowolnienie oraz wzrost braków jakościowych.
- Kumulowanie i cofanie strat, porównanie przed/po i wyjaśnienia wpływu na wskaźniki.
- Rozkład czasu na efektywną produkcję i straty.
- Ćwiczenie z polem na hipotezę i odsłanianymi tropami do dyskusji.
- Podstawianie danych do wzorów, pasek wyników przy przewijaniu i tryb projektora.
- Walidacja niespójnych danych, jawna obsługa zer i ostrzeżenie dla P powyżej 100%.

Każdy użytkownik zmienia dane w swojej przeglądarce. Dane i notatki ćwiczenia
nie są wysyłane na serwer ani zapisywane po odświeżeniu strony.


Punkty kontrolne:

| Przypadek | A | P | Q | OEE |
| --- | --- | --- | --- | --- |
| Przykład początkowy | 87,50% | 92,86% | 95,00% | 77,19% |
| Produkcja idealna | 100,00% | 100,00% | 100,00% | 100,00% |
| Bez braków jakościowych | 87,50% | 92,86% | 100,00% | 81,25% |
| Całkowity postój | 0,00% | nieokreślone | nieokreślone | 0,00% |
| Spadek prędkości o 10% od przykładu początkowego | 87,50% | 83,57% | 95,00% | 69,47% |

Procenty są zaokrąglane do wyświetlania. Symulowane liczniki sztuk są zaokrąglane
do liczb całkowitych, zgodnie z opisem w aplikacji.
