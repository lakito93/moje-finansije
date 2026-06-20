# Moje Finansije

Jednostavna aplikacija za praćenje ličnih finansija na **dnevnom**, **nedeljnom** i **mesečnom** nivou.

## Pokretanje

1. Otvori folder `finansije`
2. Dupli klik na `index.html` — otvara se u pregledaču

Ili u Cursor-u: desni klik na `finansije/index.html` → **Open with Live Server** (ako imaš ekstenziju).

## Funkcije

- Dodavanje **prihoda** i **rashoda** sa kategorijom, opisom i datumom
- Pregled po **Dan / Nedelja / Mesec**
- Navigacija strelicama kroz periode
- Pregled **prihoda**, **rashoda** i **salda**
- Brisanje transakcija
- Podaci se čuvaju lokalno u pregledaču (`localStorage`)

## Struktura

```
finansije/
  index.html    — glavna stranica
  css/style.css — stilovi (tamna tema)
  js/app.js     — logika aplikacije
```

## Napomena

Podaci su samo na tvom računaru u pregledaču. Ako obrišeš keš pregledača, podaci mogu biti izgubljeni.
