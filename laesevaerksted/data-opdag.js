window.LAESE_PACKS=window.LAESE_PACKS||[];
window.LAESE_PACKS.push({
  "id": "opdag",
  "title": "Læs og opdag historien",
  "sub": "Tag teksten i overskuelige bidder. Find vigtige oplysninger, forstå ordene og fortæl med dine egne ord.",
  "goal": "Jeg kan finde oplysninger, forklare et nyt ord og genfortælle, hvad jeg har læst.",
  "guide": "Læs ét afsnit ad gangen. Stop og fortæl kort, hvad der skete. Du kan få teksten læst højt som støtte.",
  "strategy": "Afsnit for afsnit",
  "art": "../assets/topic-ord.webp",
  "color": "#C84D50",
  "dark": "#702D3D",
  "icon": "📖",
  "missions": [
    {
      "title": "Nøglen under bænken",
      "genre": "Fortælling",
      "focus": "Find en vigtig oplysning",
      "paragraphs": [
        "Da frikvarteret sluttede, opdagede Nora en lille nøgle under bænken ved cykelskuret. På nøglen sad en blå snor. Hun samlede den op og så sig omkring. Der var ingen andre tilbage i gården.",
        "Inde i klassen viste Nora nøglen til sin lærer. Læreren genkendte den blå snor. Den sad på nøglerne til skolens materialeskab. I skabet lå blandt andet bolde og sjippetove.",
        "Nora afleverede nøglen på kontoret. Da hun kom tilbage, havde klassen allerede fundet boldene frem. Læreren takkede Nora for at have passet på skolens ting."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvor fandt Nora nøglen?",
          "choices": [
            "Under bænken ved cykelskuret",
            "I materialeskabet",
            "På lærerværelset"
          ],
          "hint": "Find stedet i første afsnit.",
          "explain": "Første afsnit fortæller, at nøglen lå under bænken."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor genkendte læreren nøglen?",
          "choices": [
            "Fordi den blå snor sad på nøglerne til materialeskabet",
            "Fordi Nora havde lånt den dagen før",
            "Fordi den lå ved en bold"
          ],
          "hint": "Læg mærke til, hvad læreren ved om snoren.",
          "explain": "Læreren kendte den blå snor fra materialeskabets nøgler."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 1
        }
      ]
    },
    {
      "title": "Milo og den våde sko",
      "genre": "Fortælling",
      "focus": "Genfortæl i den rigtige rækkefølge",
      "paragraphs": [
        "Milo kom ind i garderoben med én tør sko og én våd sko. Det havde regnet hele morgenen. Hans klassekammerat Aya pegede på en lille vandpyt under bænken.",
        "Milo fortalte, at han havde forsøgt at springe over en stor pyt på skolevejen. Den ene fod landede på kanten, men den anden ramte midt i vandet. Aya fandt nogle aviser, som Milo kunne lægge i skoen.",
        "Efter frokost var skoen stadig fugtig, men Milo kunne gå hjem i sine ekstra støvler. Han besluttede at tage dem på allerede næste gang, vejrudsigten lovede regn."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvorfor blev Milos sko våd?",
          "choices": [
            "Han trådte ned i en vandpyt",
            "Han vaskede sin sko i håndvasken",
            "Aya spildte vand på den"
          ],
          "hint": "Læs Milos forklaring i midten af teksten.",
          "explain": "Milo fortæller selv, at hans fod ramte vandpytten."
        },
        {
          "kind": "infer",
          "prompt": "Hvad lærer Milo af oplevelsen?",
          "choices": [
            "At det kan være smart at bruge støvler i regnvejr",
            "At han ikke skal tale med Aya",
            "At aviser altid holder fødder tørre"
          ],
          "hint": "Se, hvad Milo beslutter til sidst.",
          "explain": "Han vil bruge støvler, når der er varslet regn."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 2
        }
      ]
    },
    {
      "title": "Flagermusen i mørket",
      "genre": "Fagtekst",
      "focus": "Forstå et nyt fagord",
      "paragraphs": [
        "En flagermus kan flyve, når det er mørkt. Den er et pattedyr og ikke en fugl. Mange flagermus hviler om dagen og leder efter føde om natten.",
        "Når en flagermus jager, sender den små lyde ud. Lydene rammer for eksempel insekter eller grene og bliver kastet tilbage. På den måde kan flagermusen opdage, hvad der er foran den.",
        "Flagermus kan derfor finde vej, selv når mennesker næsten ikke kan se noget. Det betyder ikke, at alle flagermus er blinde. Mange af dem bruger også deres øjne."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvad er en flagermus?",
          "choices": [
            "Et pattedyr",
            "En fugl",
            "Et insekt"
          ],
          "hint": "Svaret står allerede i første afsnit.",
          "explain": "Teksten fortæller direkte, at flagermusen er et pattedyr."
        },
        {
          "kind": "infer",
          "prompt": "Hvordan hjælper de tilbagekastede lyde flagermusen?",
          "choices": [
            "De giver den oplysninger om ting foran den",
            "De får alle insekter til at forsvinde",
            "De får dens vinger til at bevæge sig hurtigere"
          ],
          "hint": "Se, hvad der sker, når lydene rammer noget.",
          "explain": "Når lydene kommer tilbage, kan flagermusen opdage forhindringer og bytte."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 1
        }
      ]
    },
    {
      "title": "Den forsvundne bog",
      "genre": "Fortælling",
      "focus": "Læs og kontrollér dit svar",
      "paragraphs": [
        "På biblioteket ville Ella låne en bog om opfindelser. Hun fandt pladsen på hylden, men bogen var væk. Et lille skilt viste, at bogen skulle stå mellem to grønne bøger.",
        "Bibliotekaren hjalp med at lede. På et bord ved vinduet lå en stak bøger, der endnu ikke var sat på plads. Øverst lå netop bogen om opfindelser.",
        "Ella nåede at låne bogen inden lukketid. Da hun gik hjem, overvejede hun, hvilken opfindelse hun selv ville prøve at bygge af pap og genbrugsmaterialer."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvor lå bogen om opfindelser?",
          "choices": [
            "På bordet ved vinduet",
            "I Ellas taske",
            "Bag bibliotekarens stol"
          ],
          "hint": "Se på bibliotekarens søgen.",
          "explain": "Bogen lå oven på en stak bøger ved vinduet."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor havde Ella ikke fundet bogen på hylden?",
          "choices": [
            "Den var endnu ikke sat tilbage på sin plads",
            "Den var blevet stjålet",
            "Skiltet pegede på en anden bog"
          ],
          "hint": "Tænk over stakken på bordet.",
          "explain": "Bøgerne på bordet ventede på at blive sat på plads."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 1
        }
      ]
    },
    {
      "title": "Den lille ø",
      "genre": "Beskrivende tekst",
      "focus": "Find årsag og virkning",
      "paragraphs": [
        "Midt i søen lå en lille ø med siv og tre høje piletræer. Om foråret byggede fuglene reder i træerne. Fra bredden kunne man se øen, men man måtte ikke gå i land.",
        "Et skilt ved stien forklarede hvorfor. Fuglene havde brug for ro, mens de rugede på deres æg. Høje råb eller mange mennesker kunne skræmme dem væk fra reden.",
        "Derfor satte kommunen en kikkert op på bredden. Nu kunne besøgende følge med på afstand. Malthe blev stående længe og så en fugl lande i et af træerne."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvor stod kikkerten?",
          "choices": [
            "På bredden",
            "Midt på øen",
            "Inde i et piletræ"
          ],
          "hint": "Find ordet kikkert i sidste afsnit.",
          "explain": "Kommunen placerede kikkerten på bredden."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor måtte man ikke gå i land på øen?",
          "choices": [
            "For at give fuglene ro ved rederne",
            "Fordi vandet altid var for dybt",
            "Fordi øen var lavet af sand"
          ],
          "hint": "Find forklaringen på skiltet.",
          "explain": "Fuglene skulle have fred under rugningen."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 1
        }
      ]
    },
    {
      "title": "Et postkort fra Vadehavet",
      "genre": "Brev",
      "focus": "Læs et brev med omtanke",
      "paragraphs": [
        "Kære farmor. I dag var vi på tur ved Vadehavet. Da vi kom, var vandet langt ude, og vi kunne se store områder med vådt sand. Vores guide sagde, at det hedder lavvande.",
        "Vi gik forsigtigt i støvler og fandt små spor fra dyr i sandet. Guiden viste os et hul, som en lille orm havde lavet. Vi skulle blive sammen og holde øje med tidevandet.",
        "Da vi gik tilbage, var vandet begyndt at stige. Jeg lærte, at stedet kan se helt anderledes ud på få timer. Jeg glæder mig til at fortælle dig mere. Hilsen Liv."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvem er postkortet skrevet til?",
          "choices": [
            "Livs farmor",
            "Livs guide",
            "Livs klasse"
          ],
          "hint": "Læs første ord i brevet.",
          "explain": "Liv begynder sit postkort med 'Kære farmor'."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor skulle gruppen holde øje med tidevandet?",
          "choices": [
            "Fordi vandet kunne stige, mens de gik",
            "Fordi ormene kun kommer frem om vinteren",
            "Fordi deres støvler var nye"
          ],
          "hint": "Se på både guidens råd og slutningen.",
          "explain": "Vandet var allerede begyndt at stige, da de vendte tilbage."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 2
        }
      ]
    },
    {
      "title": "Hvem slukkede lyset?",
      "genre": "Fortælling",
      "focus": "Opdag små spor",
      "paragraphs": [
        "Midt i klassens højtlæsning blev der pludselig mørkt. Projektoren slukkede, og eleverne kunne ikke længere se billedet på tavlen. Nogle begyndte at tale i munden på hinanden.",
        "Fatima pegede mod vinduet. Lyset fra gangen var også væk. Læreren forklarede, at der måske var strømafbrydelse i en del af bygningen. Klassen fortsatte med at læse ved dagslyset.",
        "Efter ti minutter kom strømmen tilbage. Viceværten fortalte senere, at en sikring var slået fra. Ingen i klassen havde rørt kontakten."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvad skete der med projektoren?",
          "choices": [
            "Den slukkede",
            "Den faldt på gulvet",
            "Den begyndte at larme"
          ],
          "hint": "Læs den første sætning om projektoren.",
          "explain": "Projektoren slukkede, da lyset forsvandt."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor kunne det ikke blot være klassens lyskontakt?",
          "choices": [
            "Fordi lyset på gangen også var væk",
            "Fordi projektoren var ny",
            "Fordi Fatima stod ved vinduet"
          ],
          "hint": "Brug oplysningen om gangen.",
          "explain": "Mørket i gangen viste, at flere steder var ramt."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 1
        }
      ]
    },
    {
      "title": "Den gamle cykel",
      "genre": "Fortælling",
      "focus": "Følg en handling",
      "paragraphs": [
        "Emils morfar havde en gammel cykel i sit skur. Kæden var rusten, og det ene dæk var fladt. Emil spurgte, om de kunne prøve at få cyklen til at køre igen.",
        "De børstede rusten af kæden og pumpede dækket. Da Emil trådte i pedalerne, hoppede kæden af. Morfar viste, hvordan den skulle sættes på igen.",
        "Til sidst cyklede Emil langsomt ned ad indkørslen. Han smilede. Det havde taget hele eftermiddagen, men nu havde han lært noget, han også kunne bruge på sin egen cykel."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvad var galt med det ene dæk?",
          "choices": [
            "Det var fladt",
            "Det var for stort",
            "Det manglede ventilen"
          ],
          "hint": "Find beskrivelsen af cyklen.",
          "explain": "Det ene dæk var fladt."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor var Emil glad til sidst?",
          "choices": [
            "Han havde fået cyklen til at virke og lært noget",
            "Han havde købt en helt ny cykel",
            "Han slap for at hjælpe sin morfar"
          ],
          "hint": "Læs den sidste del af fortællingen.",
          "explain": "Emil lykkedes med reparationen og lærte samtidig at sætte kæden på."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 2
        }
      ]
    },
    {
      "title": "Fuglekassen",
      "genre": "Faglig fortælling",
      "focus": "Læs og læg mærke til detaljer",
      "paragraphs": [
        "I skolens have hang en fuglekasse på et træ. Klassen havde sat den op i marts. I begyndelsen var kassen tom, men en morgen så eleverne en lille fugl flyve ind med et strå i næbbet.",
        "Eleverne ville gerne kigge ind. Læreren bad dem om at blive på stien. Hvis de gik for tæt på hele tiden, kunne fuglen blive urolig.",
        "Klassen begyndte i stedet at skrive observationer i en fælles bog. De noterede, hvornår fuglen kom, og hvad den havde i næbbet. Så kunne de følge arbejdet uden at forstyrre."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvad bar fuglen i næbbet?",
          "choices": [
            "Et strå",
            "En lille sten",
            "Et stykke plastik"
          ],
          "hint": "Den første observation står i første afsnit.",
          "explain": "Fuglen fløj ind med et strå i næbbet."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor blev klassen på stien?",
          "choices": [
            "For ikke at forstyrre fuglen",
            "For at undgå at skrive i bogen",
            "Fordi træet var fældet"
          ],
          "hint": "Læs lærerens begrundelse.",
          "explain": "Læreren ønskede, at fuglen kunne bygge rede i ro."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 1
        }
      ]
    },
    {
      "title": "Klassens lille have",
      "genre": "Fagtekst",
      "focus": "Læs en vejledende fagtekst",
      "paragraphs": [
        "5.D ville dyrke krydderurter i skolens gård. Først skulle de finde et sted med lys. Klassen valgte et hjørne, hvor solen skinnede det meste af formiddagen.",
        "De fyldte jord i tre plantekasser og såede frø. Læreren mindede dem om at vande jorden, men ikke gøre den helt våd hver dag. For meget vand kan være dårligt for nogle planter.",
        "Eleverne lavede en vandingsplan, så alle havde en opgave. Efter to uger så de små grønne spirer. Klassen tog billeder for at følge planternes vækst."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvor mange plantekasser brugte klassen?",
          "choices": [
            "Tre",
            "To",
            "Fem"
          ],
          "hint": "Læs afsnittet om såningen.",
          "explain": "Klassen fyldte jord i tre plantekasser."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor lavede eleverne en vandingsplan?",
          "choices": [
            "Så vandingen blev fordelt og husket",
            "Så planterne kunne stå indenfor",
            "Så de kunne springe alle frikvarterer over"
          ],
          "hint": "Tænk på, hvad en plan hjælper med.",
          "explain": "Planen fordelte ansvaret, så nogen sørgede for at vande."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 2
        }
      ]
    }
  ]
});
