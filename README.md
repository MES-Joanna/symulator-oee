# Symulator OEE dla MES

Kompletny kod źródłowy interaktywnego laboratorium OEE, przygotowany do GitHub Pages.
Wersja eksportowana: 1, 6 listopada 2026 r.

## Publikacja na GitHub Pages — przez przeglądarkę

1. Rozpakuj plik ZIP na komputerze.
2. Na GitHub utwórz nowe publiczne repozytorium, np. `symulator-oee`.
3. W repozytorium wybierz **Add file → Upload files** i dodaj rozpakowaną zawartość.
   Plik `index.html` musi znaleźć się bezpośrednio w głównym katalogu repozytorium.
   Wgrywaj pliki i katalog `tests`, a nie sam ZIP. Zachowaj również plik `.nojekyll`.
4. Zapisz pliki przyciskiem **Commit changes** w gałęzi `main`.
5. Otwórz **Settings → Pages**.
6. W części **Build and deployment** wybierz **Source: Deploy from a branch**,
   **Branch: main**, katalog **/(root)** i kliknij **Save**.
7. Zaczekaj na zakończenie publikacji. Adres strony pojawi się w **Settings → Pages**
   przy przycisku **Visit site**. Udostępnij studentom ten adres.

Strona jest statyczna. Nie wymaga instalowania pakietów, budowania projektu,
serwera aplikacji, kluczy API ani konta ChatGPT.

Dokumentacja GitHub wykorzystana do przygotowania powyższych kroków:

- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Co zawiera paczka

| Plik | Przeznaczenie |
| --- | --- |
| `index.html` | Pełna strona, formularze, scenariusze, ćwiczenie, ikony SVG i opisy |
| `style.css` | Oryginalny wygląd, układ responsywny i tryb projektora |
| `app.js` | Obsługa suwaków, porównań, cofania strat, ćwiczenia i prezentacji wyników |
| `engine.mjs` | Obliczenia A, P, Q, OEE, walidacja i model strat |
| `tests/engine.test.mjs` | 11 testów obliczeń i sytuacji granicznych |
| `package.json` | Polecenie do uruchamiania testów; brak zewnętrznych zależności |
| `.nojekyll` | Publikacja statyczna z pominięciem przetwarzania przez Jekyll |
| `.gitignore` | Pominięcie plików tymczasowych i lokalnych ustawień |
| `ZRODLO_EKSPORTU.json` | Wersja źródłowa i sumy kontrolne plików strony |

Pliki strony są identyczne bajt po bajcie z opublikowaną wersją źródłową.
Przeniesiono je z katalogu `dist` do głównego katalogu, a w teście dostosowano
ścieżkę importu. Wszystkie odwołania do plików strony są względne, dzięki czemu
symulator działa także w podkatalogu repozytorium na GitHub Pages.

## Zachowana funkcjonalność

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

## Podgląd na komputerze

Strona korzysta z modułów JavaScript, dlatego uruchamiaj ją przez lokalny serwer HTTP.
Dwukrotne kliknięcie pliku `index.html` może blokować moduły w przeglądarce.

Jeżeli masz Python 3, otwórz terminal w katalogu z `index.html` i uruchom:

Windows:

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

macOS / Linux:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Następnie otwórz `http://127.0.0.1:8000/` w przeglądarce.
Serwer zatrzymasz skrótem Ctrl+C. Python nie jest potrzebny na GitHub Pages.

## Testy

Wymagany jest Node.js 20 lub nowszy wyłącznie do uruchomienia testów.
W katalogu projektu wykonaj:

```bash
node --test tests/engine.test.mjs
```

Możesz też użyć `npm test`. Instalacja zależności nie jest potrzebna.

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
