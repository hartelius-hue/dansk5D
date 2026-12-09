# Læseværkstedet · Dansk 5.D

**Åbn elevversionen:** https://hartelius-hue.github.io/dansk5D/laesevaerksted/

Et selvstændigt, responsivt læsetræningsunivers for mellemtrinnet. Værkstedet er indbygget i Danskværkstedet 5.D og anvender fire forskellige læsestrategiske spor i stedet for synlige prøveniveauer.

## Indhold

| Elevvendt læsespor | Træner | Missioner |
|---|---|---:|
| 📖 Læs og opdag historien | Korte tekstbidder, centrale oplysninger, ordforståelse og genfortælling | 10 |
| 🔎 Find sporene i teksten | Tekstbelæg, præcise svar, genlæsning og begrundelser | 10 |
| 📚 Læs med rytme og overblik | Sammenhæng i afsnit, flydende læsning, hovedpointer og sikker forståelse | 10 |
| 🧭 Gå på opdagelse bag ordene | Fortolkning, kildekritik, perspektiver og argumentation | 10 |

Alle elever kan åbne alle spor og alle missioner. Hver af de **40 forskellige originaltekster** indeholder tre trin: Find en oplysning, tænk videre, og find et konkret tekstbevis. Det giver samlet **120 interaktive forståelsesopgaver** med svarvariation, hint, forklaring og læseråd fra Mette.

Efter et gennemført forløb foreslår systemet et nyt læseskridt ud fra de opgavetyper, eleven var usikker på. En ny udfordring foreslås, når eleven over flere opgaver har vist sikker tekstforståelse. Eleven får **ikke** oplyst en kategori fra en standardiseret prøve.

### Læsehastighed, ikke tidspres

Eleven vælger selv, hvornår en tekst er færdiglæst. Læsevarigheden måles fra åbning til afslutning af teksten og omsættes til en *vejledende* læsepuls i ord pr. minut. Man kan læse den samme tekst igen og sammenligne de to gennemlæsninger.

**Forståelsen styrer progressionen**, ikke hastigheden. Tiden er ikke normeret, kan indeholde pauser og kan ikke sammenlignes med antal rigtige pr. minut fra Hogrefes tekstlæseprøve.

### Faglig progression

- Læs hele teksten i roligt tempo.
- Løs tre udfordringer. Første fejlsvar udløser et fagligt hint uden at afsløre facit.
- Efter endnu et fejlsvar får eleven en forklaring og kan øve missionen igen.
- En mission markeres som gennemført, når mindst to svar er rigtige i første forsøg, alle tre er løst, og eleven har arbejdet med tekstbeviset.
- Efter flere sikre missioner kan eleven få forslag om at udforske en mere krævende type tekst.
- En elev kan altid prøve igen eller gå tilbage til kortere tekster.

### Faglig fortolkning af datagrundlaget

Den anonymiserede læsevaluering fra december 2026 ligger til grund for **de overordnede undervisningsstrategier**; den er **ikke publiceret sammen med værkstedet**.

Rapporten angiver ikke elevens fejlsvar på enkeltopgaver. Det er derfor **ikke muligt** at diagnosticere konkrete vanskeligheder med for eksempel afkodning, inferens eller ordforråd ud fra rapporten alene. Øvelsernes forslag skal suppleres med individuel læseobservation, elevsamtale og lærerens faglige vurdering.

Undervisningen kan gennemføres over 6–8 uger med korte og gentagne læsepas. Ved omfattende vanskeligheder med forståelse/afkodning kan tæt voksenstøtte være nødvendig; mere sikre læsere kan arbejde selvstændigt med uddybende samtaler og komplekse tekster.

**Læsning af tekster her ændrer ikke elevens kategori i Hogrefes prøve.** Det kræver en relevant standardiseret opfølgning at vurdere en egentlig kategoriændring.

### Persondata og delte Chromebooks

- Ingen elevnavne, elevnumre, testscore, klasseprofiler eller Hogrefe-prøvetekster er indlagt i elevversionens data eller kode.
- Fremskridt gemmes udelukkende i browserens `localStorage`.
- Der er ingen elevlogin, central opgaveaflevering eller automatisk deling med Mette.
- På en delt Chromebook kan flere elever se samme lokale fremgang. Brug **Til voksne → Nulstil læseværkstedets lokale fremskridt** ved behov.
- Mette-portrættet og de 3D-inspirerede illustrationer genbruges fra den eksisterende danskportal.

### Kilder til de didaktiske valg

- Anonymiseret læsefaglig evaluering (rapport stillet til rådighed af læreren), særligt differentieret handleplan og rapportens begrænsninger.
- Børne- og Undervisningsministeriet: [Fælles Mål for dansk](https://emu.dk/grundskole/dansk/faghaefte-faelles-maal-laeseplan-og-vejledning/faelles-maal-laeseplan-og).
- Hogrefe: [Tekstlæseprøver](https://www.hogrefe.com/dk/shop/tekstlaeseprover.html). Værkstedet gengiver **ikke** forlagets beskyttede testopgaver.

### Kvalitetskontrol

```bash
node laesevaerksted/qa.cjs
# For browsersimulering i Chrome/Chromium: installer playwright-core
node laesevaerksted/visual.cjs
```

Der gennemføres desuden automatiske tests af hele Danskportalen i GitHub Actions ved opdateringer.

## Direkte startlinks til lærerens differentiering

Læreren kan give enkelte elever et diskret link til et valgt sted at begynde.
Linket indeholder **ingen elevidentitet, testscore eller testkategori**.

- [Læs og opdag historien](https://hartelius-hue.github.io/dansk5D/laesevaerksted/?spor=opdag)
- [Find sporene i teksten](https://hartelius-hue.github.io/dansk5D/laesevaerksted/?spor=spor)
- [Læs med rytme og overblik](https://hartelius-hue.github.io/dansk5D/laesevaerksted/?spor=flyd)
- [Gå på opdagelse bag ordene](https://hartelius-hue.github.io/dansk5D/laesevaerksted/?spor=dyb)

Alle elever kan stadig vælge alle læsespor, og portalen foretager ikke en
automatisk placering ud fra et standardiseret prøveresultat.
