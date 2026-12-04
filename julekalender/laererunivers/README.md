# Mettes lærerunivers – private afleveringer til 5.D

## Status (december 2026)

**Koden er klar, men elevafleveringer er IKKE aktiveret.**
Der er ikke oprettet et offentligt afleveringsark, og der er ikke indsamlet elevdata.
Indsæt først skolens deployment-URL i \`../aflevering-config.js\`, når skolens ansvarlige
har godkendt løsning og adgang, og der er gennemført en prøveaflevering fra en **elevkonto**.

## Hvad får Mette?

Et privat lærerunivers til alle **24 danskopgaver** i 5.D's julekalender:
- Breve, dagbog, digte, sansebeskrivelser og øvrige fritekster i fuld længde.
- Stavning og korte tekstsvar, svarvalg, rækkefølgeopgaver, match og ordklassesortering.
- Lågenummer, kapitel, fagligt område, opgavetekst, elevens svar og antal forsøg.
- Søgning og filtre på elevens skolemail, fagligt område, låge, opgavetype og status.
- Mette kan markere en aflevering "Ny", "Læst" eller "Feedback givet" og skrive en kommentar.
- Elever kan på den private afleveringsside se deres **egne** afleveringer og Mettes feedback.

Læreruniverset viser elevens registrerede svar, ikke normerede testresultater.
Elevernes almindelige juleopgaver kan stadig udføres uden at aflevere noget.

## Hvor gemmes besvarelserne?

I et *privat* Google Sheet under **skolens godkendte Google Workspace**,
ikke i GitHub, i det offentlige hjemmeside-repository eller i en delt klasseliste.

Brug et ark i en af skolen godkendt mappe og med skolens opbevaringspolitik.
Del ikke arket med klassen; det skal kun kunne åbnes af autoriserede lærere.

## Opsætning (skal udføres med en godkendt skolekonto)

1. Opret et nyt, privat Google Sheet under skolens Workspace. Kopiér arkets **ID**.
2. Opret et nyt projekt på [script.google.com](https://script.google.com/) med skolen som ejer.
3. Kopiér hele indholdet fra \`Code.gs\` ind i projektets **Code.gs**.
4. Opret to HTML-filer med navnene **Student** og **Teacher**, og indsæt
   indholdet fra \`Student.html\` og \`Teacher.html\` i de respektive filer.
5. Under **Project Settings → Script properties** oprettes disse tre værdier:

   | Egenskab | Værdi |
   |---|---|
   | \`SHEET_ID\` | ID på det private skoleark |
   | \`SCHOOL_DOMAIN\` | Skolens Workspace-maildomæne, fx \`skole.example\` |
   | \`TEACHER_EMAILS\` | Mettes skolemail; flere adresser adskilles med komma |

   **Skriv ikke lærerens e-mail, adgangskoder eller elevoplysninger i GitHub-repositoryet.**

6. Åbn Code.gs og kør funktionen **setupTeacherUniverse** én gang som
   en autoriseret lærer. Godkend den nødvendige adgang til regnearket.
7. Deploy → New deployment → Web app.
   Vælg **Execute as: Me** og **Who has access: Only people in the school organization**.
   Hvis skolen ikke tillader denne type Apps Script-app, så stop og få skolens IT-afdeling
   til at vælge en godkendt alternativ løsning.
8. Test fra en **elevkonto i samme Workspace-domæne**. Funktionen
   \`Session.getActiveUser().getEmail()\` skal returnere elevens korrekte skolemail.
   Hvis adressen mangler, afvises afleveringen — ændr aldrig sikkerhedstjekket til en
   elevindtastet adresse eller "Anyone".
9. Test én **skriftlig** opgave og én **anden** dansk-opgavetype fra kalenderen.
   Kontrollér, at kun den elevs skolemail optræder i det private ark,
   at den grønne modtagelseskvittering først kommer efter gemning,
   og at Mette får læse-/feedbackadgang, mens en elev nægtes læreradgang.
10. Når disse trin virker, indsættes deployment-URL'en i
    \`../aflevering-config.js\`:

    \`\`\`js
    window.METTE_DELIVERY_CONFIG=Object.freeze({
      webAppUrl: "https://script.google.com/macros/s/INDSAET_SKOLENS_DEPLOYMENT_ID/exec",
      active: true
    });
    \`\`\`

    Den offentlige kalender kan herefter åbne den private Google-afleveringsside
    fra knappen **Aflever til Mette**, når en danskmission er gennemført.

11. Mette åbner deployment-URL'en med \`?view=teacher\`.
    Bemærk: Linket må gerne være kendt af klassen; **serveren** kontrollerer altid
    Mettes skolemail, før den viser en eneste elevbesvarelse.

## Hvad sker der for eleven?

Eleven løser sin danskmission, får den almindelige feedback i kalenderen og vælger
frivilligt **Aflever til Mette**. I den nye, private skolefane ses besvarelsen.
Eleven skal selv bekræfte og trykke **Send min besvarelse til Mette**.

**Kun serverens kvittering** betyder, at den faktisk er afleveret. En elev kan også
se sine egne afleveringer og lærerens tilbagemelding.

Kalenderen gemmer som hidtil *gennemførte låger* lokalt. Tekstbesvarelsen holdes
kun i hukommelsen, indtil den er overført til skolens system eller fanen lukkes.
Tidligere fritekst kan **ikke** rekonstrueres af de eksisterende grønne flueben.
Sådanne tekster skal skrives igen, hvis de skal afleveres.

## Adgang, databeskyttelse og datoer

- Skolen skal sikre, at Google Workspace, behandlingsgrundlag, opbevaringstid og
  adgang til elevdata er godkendt. Løsningen er ikke automatisk GDPR-godkendt.
- Der er ingen anonym læseadgang til besvarelser. En lærer skal eksplicit stå
  på \`TEACHER_EMAILS\`. Skolemailen hentes fra Googles login, ikke fra et elevfelt.
- Hvis Google ikke kan identificere eleven som medlem af skolens domæne, fejler
  afleveringen **uden** at gemme data.
- Afleveringer lukker automatisk efter **28. december 2026** (dansk tid),
  mens Mette fortsat kan læse og give feedback i læreruniverset.
- Skolens ansvarlige bestemmer, hvornår data skal slettes i det private ark.
- Databasen kan ikke garantere, at et svar er fagligt korrekt; det er elevens
  besvarelse og kan vurderes af Mette.
- Vær opmærksom på, at Google Apps Script har organisationsafhængige begrænsninger
  for identitet i en Web App, der kører som ejeren. Derfor er testen med en elevkonto
  **obligatorisk, før \`active\` ændres til \`true\`**.

## Filer

- \`Code.gs\` – server, adgangskontrol, privat datalagring og feedback.
- \`Student.html\` – privat elevaflevering, modtagelseskvittering og egen feedback.
- \`Teacher.html\` – Mettes private lærerunivers med overblik og bedømmelse.
- \`../aflevering.js\` – sender en enkelt elevbesvarelse fra julekalenderen
  til skoleappens modtagelsesvindue. Indeholder ingen skoledata i klartekst.
- \`../aflevering-config.js\` – sikker standard: **ikke aktiveret**.
