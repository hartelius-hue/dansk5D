# Månedsbiblioteket · Dansk 5.D

**Elevlink:** https://hartelius-hue.github.io/dansk5D/maanedsopgaver/

Et selvstændigt, varmt **3D-inspireret månedsbibliotek** i skovgrøn, terracotta og honninggul, adskilt visuelt fra Danskværkstedets blågrønne tema og Læseværkstedets lilla farver.

## Månedsbøgerne

| Måned | Månedstema | Åbner |
|---|---|---|
| December 2026 | Lys, mysterier og fortællinger | 1. december 2026 |
| Januar 2027 | Post, vinterspor og gode kilder | 1. januar 2027 |
| Februar 2027 | Magiske døre og fortællerejser | 1. februar 2027 |
| Marts 2027 | Faglige spor i naturen | 1. marts 2027 |
| April 2027 | Debat, nyheder og kildejagt | 1. april 2027 |
| Maj 2027 | Biografier og mennesker, der gjorde en forskel | 1. maj 2027 |
| Juni 2027 | Sommer, tilbageblik og egne fortællinger | 1. juni 2027 |

Hver måned har **Trin 1** og **Trin 2** med hver sin originale læsetekst, selvstændige opgaver og skriveopgave. Trin 1 er mere overskueligt. Trin 2 stiller større krav til inferens, fortolkning, argumentation eller kildekritik. Begge trin er åbne for alle, når måneden er åbnet.

## Fast struktur i alle 14 hæfter

1. **Forudsig** handlingen med udgangspunkt i titlen (De fantastiske fire).
2. **Læs** en original tekst i tre afsnit.
3. **Spørg:** Formulér selv et spørgsmål til teksten.
4. **Opklar:** Undersøg et ords betydning i sammenhængen.
5. Find en vigtig oplysning i teksten.
6. Læs mellem linjerne og slut fra tekstens spor.
7. **Opsummér** tekstens centrale indhold med egne ord.
8. **Træn flydende læsning:** Læs teksten en gang til. Sammenlign eventuelt en vejledende læsepuls i ord/minut.
9. Undersøg grammatik eller sproglige virkemidler.
10. Løs en opgave i stavning med et gradvist hint.
11. Sæt fire hændelser i rigtig rækkefølge.
12. Match tre faglige begreber med deres forklaringer.
13. Skriv en ny original tekst med en overskuelig skrivetjekliste.
14. Se en kort opsamling og få forslag til næste træning.

**Første fejl giver ikke automatisk facit.** Eleven får et strategisk hint og mulighed for at prøve igen. Efter yderligere forsøg vises en forklaring, og eleven kan vælge at øve teksten igen.

Læsetiden er en **ikke-normeret, omtrentlig måling** fra åbning til afslutning af teksten. Hastighed giver ikke point, og forståelsen har forrang. Når eleven benytter syntetisk oplæsning, medregnes den gennemlæsning ikke som måling af elevens egen læsepuls.

Elevsiden er bevidst enkel: én opgave ad gangen; Mette og mere omfattende læseråd vises kun ved et aktivt valg.

## Fagligt grundlag

Månedsopgaverne er selvstændigt udviklet til dansk i 5. klasse. De er inspireret af den månedlige hæftestruktur i de vedhæftede eksempler og af faglige temaer i Mettes tidligere delte ugeplan, bl.a. Stavevejen, fortællingens opbygning, gyser, argumenterende tekster, kildekritik og skriveprocesser. **Den tidligere ugeplan er ikke en verificeret årsplan for foråret 2027.**

De fire strategier i *De fantastiske fire* er indarbejdet som konkrete elevaktiviteter i hvert eneste hæfte. Betegnelsen for færdigheden er konsekvent **flydende læsning**.

## Dato og tekniske forhold

Oplåsning styres fra **1. i hver måned** i tidszonen `Europe/Copenhagen`. Dette er en statisk GitHub Pages-side, så datoen beregnes ud fra den besøgendes enheds ur. Det er **ikke en serversikret adgangsbegrænsning**.

Elevernes gennemførte trin gemmes kun lokalt i browserens `localStorage`. **Der gemmes ingen navne, testresultater eller elevens skrevne tekst** i fremskridtsdata. Skriveopgaver kan kopieres til et Google Classroom-dokument, men overføres ikke automatisk. På delte Chromebooks kan elevernes lokale fremskridt blandes.

## Kvalitetstests

```bash
node maanedsopgaver/qa.cjs
# Installer playwright-core og brug Chrome/Chromium til browsersimulering:
node maanedsopgaver/visual.cjs
```

Der afvikles desuden tests i GitHub Actions ved ændringer i repositoryet, inklusive kontrollen af selve Danskværkstedet.
