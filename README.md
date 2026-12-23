# Glühweinhütte „Zum Elbstern“

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

Website einer erfundenen Glühweinhütte auf dem Harburger Weihnachtsmarkt. Sie gehört zu einem privaten Rätselspiel. Den Stand gibt es nicht, und bestellen kann man hier nichts.

![Startseite mit dem beleuchteten Harburger Rathaus im Hintergrund](docs/startseite.webp)

## Inhalt

Eine einzelne Seite mit Getränkekarte, Sammeltasse, Neuigkeiten, Öffnungszeiten und Bewertungen. Ob die Hütte gerade geöffnet hat, berechnet die Seite aus Datum und Uhrzeit in Hamburg, einschließlich der Feiertage.

## Technik

HTML, CSS und JavaScript ohne Framework und ohne Build-Schritt.

- **Bilder** liegen in mehreren Größen als WebP vor, mit JPEG oder PNG für ältere Browser.
- **Bewegung** wird reduziert, wenn das im Betriebssystem so eingestellt ist.
- **Datenschutz:** keine Cookies, kein Tracking, keine Inhalte von anderen Servern.

## Lokal starten

```bash
python -m http.server 8000
```

Die Seite ist dann unter <http://localhost:8000> erreichbar.

## Aufbau

```text
index.html            Seite mit allen Abschnitten
assets/css/main.css   Gestaltung
assets/js/main.js     Menü, Öffnungszeiten, Animationen
assets/img/           Fotos
assets/fonts/         Schriften
```

## Quellen und Lizenzen

| Bestandteil | Quelle | Lizenz |
|---|---|---|
| Harburger Rathaus, Farben angepasst | [Kai Borgeest](https://commons.wikimedia.org/wiki/File:Hamburg_Harburg_Town_Hall_Christmas.jpg), Wikimedia Commons | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de) |
| Rote Holzhütte, zugeschnitten und Farben angepasst | [Emma7stern](https://commons.wikimedia.org/wiki/File:Gl%C3%BChweinstand-ottensen.JPG), Wikimedia Commons | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/deed.de), auch für die Bearbeitung |
| Schrift Fraunces | The Fraunces Project Authors | [SIL OFL 1.1](assets/fonts/LICENSE-Fraunces.txt) |
| Schrift Inter | The Inter Project Authors | [SIL OFL 1.1](assets/fonts/LICENSE-Inter.txt) |

Bilder von Tasse und Flasche, Logo, Texte, Gestaltung und Programmcode sind eigene Arbeiten für private Zwecke und nicht zur Weitergabe freigegeben.
