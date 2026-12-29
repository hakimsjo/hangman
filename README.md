# Hänga Gubbe

Ett klassiskt svenskt "Hänga Gubbe"-spel byggt med HTML, CSS, SVG och JavaScript, utan externa beroenden.

![Exempel på spelet](./assets/hangman.png)

## Funktioner

- 112 svenska ord (saker, djur, platser)
- Tre svårighetsgrader (se nedan); valet sparas i webbläsaren
- Tangentbord på skärmen (A–Ö) med färger för rätt och fel, samt stöd för fysiskt tangentbord
- Galge som alltid hinner bli komplett, oavsett antal försök
- En gubbe med fluga och hårtofs vars min ändras: lugn, orolig när försöken tar slut, yr när du förlorar och hoppande glad med konfetti när du vinner
- Animationerna stängs av om systemet är inställt på minskad rörelse
- Responsiv och mobilvänlig design som får plats utan att scrolla
- Tre temalägen som knappen växlar mellan: System (följer enhetens inställning), Ljust och Mörkt

## Svårighetsgrader

| Nivå | Ordlängd | Försök | Antal ord |
|------|----------|--------|-----------|
| Lätt | 2–4 bokstäver | 10 | 57 |
| Medel (förvald) | 5 bokstäver | 8 | 25 |
| Svår | minst 6 bokstäver | 6 | 30 |

Byter du nivå startar en ny runda direkt.

## Så här spelar du

1. Öppna [spelet på GitHub Pages](https://hakimsjo.github.io/hangman/), eller öppna `index.html` lokalt i din webbläsare.
2. Välj svårighetsgrad.
3. Gissa bokstäver via tangentbordet på skärmen eller på ditt eget tangentbord.
4. Vid vinst eller förlust kan du starta om spelet med knappen eller Enter.
