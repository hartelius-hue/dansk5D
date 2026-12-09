window.LAESE_PACKS=window.LAESE_PACKS||[];
window.LAESE_PACKS.push({
  "id": "spor",
  "title": "Find sporene i teksten",
  "sub": "Læs spørgsmålene med omtanke. Find præcise oplysninger, skeln mellem gæt og fakta, og vis hvor dit svar kommer fra.",
  "goal": "Jeg kan finde tekstbeviser og kontrollere, om min forklaring faktisk passer med teksten.",
  "guide": "Læs spørgsmålet færdigt, kig i det afsnit hvor svaret kan stå, og kontrollér dit valg. Et hurtigt svar er ikke altid et sikkert svar.",
  "strategy": "Læs · find · kontrollér",
  "art": "../assets/topic-inferens.webp",
  "color": "#D9A834",
  "dark": "#785B1D",
  "icon": "🔎",
  "missions": [
    {
      "title": "Cyklen foran biblioteket",
      "genre": "Mysterium",
      "focus": "Vurder hvad et spor egentlig viser",
      "paragraphs": [
        "Da biblioteket lukkede, stod der stadig en rød cykel ved indgangen. Der var lys på styret, men intet navn på stellet. Bibliotekaren Signe ventede et kvarter for at se, om ejeren kom tilbage. Ingen dukkede op.",
        "En dreng fortalte, at han havde set en voksen låse cyklen tidligere på eftermiddagen. Han kunne dog ikke huske, hvilken jakke personen havde på. Signe ringede derfor ikke til en tilfældig gæst, men satte en besked op inde på biblioteket.",
        "Næste morgen kom en kvinde med en nøgle, der passede til låsen. Hun havde glemt cyklen, fordi hendes søster havde hentet hende i bil. Signe fjernede beskeden og mindede kvinden om at stille cyklen i stativet næste gang."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvad gjorde Signe, da ejeren ikke kom tilbage?",
          "choices": [
            "Hun satte en besked op",
            "Hun gav cyklen til drengen",
            "Hun cyklede hjem på den"
          ],
          "hint": "Find bibliotekarens beslutning i andet afsnit.",
          "explain": "Signe satte en besked op inde på biblioteket."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor ringede Signe ikke til en bestemt gæst?",
          "choices": [
            "Hun havde ikke oplysninger nok til at vide, hvem ejeren var",
            "Hun vidste allerede, hvem der ejede cyklen",
            "Hun havde fået besked på at kassere cyklen"
          ],
          "hint": "Se, hvor sikker drengens beskrivelse er.",
          "explain": "Drengen havde kun set en voksen og kunne ikke genkende personen."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 1
        }
      ]
    },
    {
      "title": "To beskeder om lejrskolen",
      "genre": "Beskeder",
      "focus": "Sammenlign oplysninger",
      "paragraphs": [
        "På klassens opslagstavle stod der: 'Vi mødes fredag klokken otte ved skolens hovedindgang. Husk madpakke.' Mange elever havde allerede skrevet mødetidspunktet i deres kalender.",
        "Senere sendte læreren en ny besked i Aula. Bussen var blevet flyttet til den anden side af skolen, og mødetidspunktet var ændret til halv ni. Læreren skrev tydeligt, at den nye besked erstattede den gamle.",
        "Noor læste begge beskeder og opdagede forskellen. Hun sendte den nyeste information videre til sin makker. De aftalte at mødes klokken otte tyve ved parkeringspladsen, så de havde lidt ekstra tid."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvornår skulle klassen mødes ifølge den nye besked?",
          "choices": [
            "Klokken halv ni",
            "Klokken otte",
            "Klokken ni"
          ],
          "hint": "Se efter, hvilken besked der erstatter den gamle.",
          "explain": "Den nye besked flyttede mødetidspunktet til halv ni."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor valgte Noor og makkeren at mødes klokken otte tyve?",
          "choices": [
            "De ville have en lille tidsmargin før den nye mødetid",
            "De troede, bussen kørte klokken otte",
            "De havde ikke læst Aula"
          ],
          "hint": "Sammenlign den nye mødetid med deres aftale.",
          "explain": "De mødes ti minutter før halv ni for at have lidt ekstra tid."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 2
        }
      ]
    },
    {
      "title": "Hvorfor ændrer vandet sig?",
      "genre": "Fagtekst",
      "focus": "Forstå et fagligt forbehold",
      "paragraphs": [
        "Ved Vadehavet kan stranden se meget forskellig ud i løbet af en dag. Nogle gange står vandet helt inde ved diget. På andre tidspunkter er store flader med sand og mudder synlige. Det kaldes højvande og lavvande.",
        "En vigtig årsag er Månens tiltrækning, som sammen med Solens påvirkning får havets vand til at bevæge sig. Jordens rotation har også betydning. Tidevandet følger et mønster, men tidspunktet varierer fra sted til sted.",
        "På en tur kan en guide derfor tjekke en tidevandstabel. Tabellen viser omtrent, hvornår vandet forventes at stige og falde. Det gør det lettere at planlægge en tur sikkert. Man skal stadig være opmærksom på vejr og lokale forhold."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvad bruges en tidevandstabel til?",
          "choices": [
            "At se forventede tidspunkter for høj- og lavvande",
            "At måle havets saltindhold",
            "At tælle fugle ved kysten"
          ],
          "hint": "Læs sidste afsnit.",
          "explain": "Tabellen viser, hvornår vandet ventes at stige og falde."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor er det ikke nok kun at kende tidevandstabellen?",
          "choices": [
            "Vejr og lokale forhold har også betydning",
            "Fordi alle tabeller altid er forkerte",
            "Fordi Månen slet ikke påvirker vandet"
          ],
          "hint": "Læg mærke til sidste sætning.",
          "explain": "Teksten siger, at man stadig skal være opmærksom på vejret og stedet."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 2
        }
      ]
    },
    {
      "title": "Den hemmelige aftale",
      "genre": "Fortælling",
      "focus": "Læs mellem linjerne",
      "paragraphs": [
        "August og Lea havde aftalt at mødes ved den store eg efter skole. Lea ventede længe og begyndte at fryse. Hun kiggede på sin telefon, men der var ingen nye beskeder. Hun overvejede at gå hjem.",
        "Pludselig kom August løbende med en cykel ved siden af sig. Den ene pedal var gået løs, og han havde måttet trække cyklen det sidste stykke. Han sagde undskyld og forklarede, hvorfor han ikke havde kunnet sende en besked: Telefonen lå i tasken hjemme.",
        "Lea var stadig lidt irriteret, men hun lyttede til forklaringen. De besluttede at mødes et sted med læ næste gang og lave en ekstra aftale, hvis en af dem blev forsinket."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvorfor kom August for sent?",
          "choices": [
            "Pedalen på cyklen var gået løs",
            "Han havde glemt, hvilken dag det var",
            "Han var gået ind i en butik"
          ],
          "hint": "Find hans forklaring i midten.",
          "explain": "August måtte trække cyklen, da pedalen gik løs."
        },
        {
          "kind": "infer",
          "prompt": "Hvad viser, at Lea både forstår August og stadig er påvirket?",
          "choices": [
            "Hun er irriteret, men lytter til hans forklaring",
            "Hun skælder ham ud og går straks",
            "Hun griner af cyklen og løber væk"
          ],
          "hint": "Læg mærke til ordene 'stadig' og 'men'.",
          "explain": "Teksten beskriver blandede følelser: irritation og vilje til at lytte."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 2
        }
      ]
    },
    {
      "title": "Skygger på loftet",
      "genre": "Gyser",
      "focus": "Forklar en persons reaktion",
      "paragraphs": [
        "Da Liva hentede julepynten på loftet, hørte hun tre hurtige bank. Hun standsede på trappen og lyttede. Lyden kom igen, denne gang tættere på vinduet. Det var svært at se noget i mørket.",
        "Hun tændte lommelygten og fik øje på en løs gren lige udenfor. Hver gang vinden tog fat, ramte grenen ruden. Liva pustede ud og mærkede, at skuldrene faldt ned. Hun havde ellers forestillet sig noget helt andet.",
        "Ved spisebordet fortalte hun om oplevelsen. Hendes lillebror grinede, men Liva forklarede, at lyden virkede skræmmende, fordi hun ikke kendte årsagen. Sammen aftalte de at få grenen beskåret, inden næste storm."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvad skabte bankelydene?",
          "choices": [
            "En gren, der ramte ruden",
            "En dør, der stod åben",
            "Livas lillebror"
          ],
          "hint": "Find lommelygtens afsløring.",
          "explain": "Grenen slog mod ruden, når det blæste."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor faldt Livas skuldre ned, da hun så grenen?",
          "choices": [
            "Hun blev lettet, fordi hun forstod lyden",
            "Hun blev vred over, at pynten var væk",
            "Hun havde pludselig fået kolde hænder"
          ],
          "hint": "Hvad føler man, når noget uforklarligt får en naturlig forklaring?",
          "explain": "Da Liva fandt årsagen, blev hun mindre bange."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 1
        }
      ]
    },
    {
      "title": "Biernes forskellige opgaver",
      "genre": "Fagtekst",
      "focus": "Forstå sammenhæng i en fagtekst",
      "paragraphs": [
        "I en bifamilie er der mange arbejderbier, en dronning og i perioder også droner. Arbejderbierne kan have forskellige opgaver, alt efter hvor gamle de er, og hvad bifamilien har brug for.",
        "Nogle bier hjælper med at passe ynglen, mens andre samler nektar og pollen fra blomster. Når en bi finder et godt sted med føde, kan den med bevægelser hjælpe andre bier med at finde derhen. Et bistade fungerer derfor gennem samarbejde.",
        "Men biernes liv afhænger også af omgivelserne. Blomster giver føde, og egnede steder giver mulighed for at bo. Derfor kan flere blomstrende planter være til hjælp for mange bestøvende insekter."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvad samler nogle arbejderbier fra blomster?",
          "choices": [
            "Nektar og pollen",
            "Sten og sand",
            "Blade til at bygge fuglereder"
          ],
          "hint": "Se efter de ord, der står sammen med 'blomster'.",
          "explain": "Nogle arbejderbier samler nektar og pollen."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor beskrives bistadet som et samarbejde?",
          "choices": [
            "Fordi bierne udfører forskellige opgaver og hjælper hinanden",
            "Fordi alle bier laver præcis det samme",
            "Fordi bierne kun lever alene"
          ],
          "hint": "Sammenlign biernes opgaver.",
          "explain": "Arbejderbierne fordeler funktioner og deler information om føde."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 1
        }
      ]
    },
    {
      "title": "Målingen ved åen",
      "genre": "Fagtekst",
      "focus": "Vurdér en forklaring",
      "paragraphs": [
        "En naturfagsgruppe ville undersøge temperaturen i en å. Første måling blev taget tæt på en bro, hvor der var skygge. Termometeret viste 12 grader. Eleverne skrev tallet i deres skema.",
        "Tyve minutter senere målte de et andet sted, hvor solen skinnede på vandet. Her viste termometeret 14 grader. En elev foreslog straks, at hele åen var blevet varmere. Men læreren bad dem undersøge, om målingerne kunne sammenlignes direkte.",
        "Eleverne opdagede, at de både havde skiftet sted og tidspunkt. De aftalte derfor at måle på samme sted flere gange og også skrive ned, om der var sol eller skygge."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvad viste den anden måling?",
          "choices": [
            "14 grader",
            "12 grader",
            "20 grader"
          ],
          "hint": "Find tallet ved stedet med sol.",
          "explain": "Den anden måling viste 14 grader."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor kunne eleverne ikke sikkert sige, at hele åen var blevet varmere?",
          "choices": [
            "De havde målt forskellige steder på forskellige tidspunkter",
            "Fordi termometre aldrig virker",
            "Fordi vand ikke kan blive varmere"
          ],
          "hint": "Læs, hvad eleverne opdager til sidst.",
          "explain": "Både stedet og tidspunktet var ændret, så målingerne var ikke direkte sammenlignelige."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 2
        }
      ]
    },
    {
      "title": "Den sidste koncertbillet",
      "genre": "Fortælling",
      "focus": "Sæt dig ind i en beslutning",
      "paragraphs": [
        "Der lå kun én billet tilbage til skolens koncert. Omar og hans søster Sara ville begge gerne med. Mor forklarede, at de ikke kunne få to pladser, hvis salen allerede var fyldt. De begyndte at overveje, hvordan de skulle vælge.",
        "Omar foreslog at trække lod. Sara foreslog først at undersøge, om koncerten også kunne høres fra et område uden faste pladser. De ringede til skolen og fik at vide, at koncerten ville blive vist på en skærm i fællesrummet.",
        "Til sidst købte familien den sidste billet til en bedsteforælder, der havde svært ved at stå længe. Omar og Sara valgte selv at se koncerten fra fællesrummet sammen med deres venner."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvor kunne koncerten også følges?",
          "choices": [
            "På en skærm i fællesrummet",
            "På en scene udenfor",
            "I bibliotekets kælder"
          ],
          "hint": "Find skolens svar i andet afsnit.",
          "explain": "Koncerten blev også vist i fællesrummet."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor fik bedsteforælderen den sidste billet?",
          "choices": [
            "Det var hjælpsomt at give en siddeplads til en person, der havde svært ved at stå",
            "Fordi Omar og Sara ikke måtte komme med",
            "Fordi billetten kun gjaldt for voksne"
          ],
          "hint": "Tænk på bedsteforælderens behov.",
          "explain": "Bedsteforælderen havde svært ved at stå længe, mens børnene kunne se koncerten andetsteds."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 2
        }
      ]
    },
    {
      "title": "Madpakkerne på turen",
      "genre": "Mysterium",
      "focus": "Skeln mellem fakta og gæt",
      "paragraphs": [
        "Under en udflugt skulle klassen spise ved et bord udenfor museet. Da eleverne fandt taskerne frem, manglede to madpakker. Taskerne havde stået samlet i et lokale nær indgangen. Ingen havde set nogen tage madpakkerne.",
        "En elev mente, at en anden klasse måtte have taget dem. Læreren svarede, at det var en mulighed, men at de endnu ikke havde beviser. De gik tilbage for at undersøge lokalet grundigt. Bag et stort tæppe stod en mindre kasse.",
        "I kassen lå begge madpakker. En voksen havde flyttet dem, da gulvet skulle vaskes, men havde glemt at fortælle klassen det. Eleverne lærte, at det ikke er det samme at have en mistanke og at vide noget."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvor blev madpakkerne fundet?",
          "choices": [
            "I en kasse bag et tæppe",
            "I en anden klasses bus",
            "Under spisebordet"
          ],
          "hint": "Læs tredje afsnit.",
          "explain": "Madpakkerne lå i kassen bag tæppet."
        },
        {
          "kind": "infer",
          "prompt": "Hvad var problemet med elevens første forklaring?",
          "choices": [
            "Den byggede på en mistanke uden beviser",
            "Den var allerede bekræftet af læreren",
            "Den handlede kun om, hvad de skulle spise"
          ],
          "hint": "Se, hvordan læreren svarer.",
          "explain": "Læreren sagde, at de endnu ikke havde noget bevis for, at andre elever havde taget dem."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 1
        }
      ]
    },
    {
      "title": "Løbet, der blev udsat",
      "genre": "Nyhedslignende tekst",
      "focus": "Find og vej flere grunde",
      "paragraphs": [
        "Skolens motionsløb skulle begynde klokken ti. Mange elever glædede sig til at løbe ruten rundt om idrætspladsen. Om morgenen opdagede arrangørerne dog, at en del af stien var dækket af glat mudder efter nattens regn.",
        "De overvejede at gennemføre løbet på en kortere rute. Men denne rute gik tæt på en trafikeret vej, og der manglede voksne til at holde øje ved overgangen. Skolen besluttede derfor at flytte løbet til næste uge.",
        "Nogle elever blev skuffede, mens andre syntes, at beslutningen var fornuftig. Læreren forklarede, at det ikke altid er muligt at undgå skuffelse, når man samtidig skal sørge for, at alle kan deltage sikkert."
      ],
      "questions": [
        {
          "kind": "fact",
          "prompt": "Hvornår blev løbet flyttet til?",
          "choices": [
            "Næste uge",
            "Samme eftermiddag",
            "Næste år"
          ],
          "hint": "Find skolens beslutning.",
          "explain": "Skolen udsatte løbet til næste uge."
        },
        {
          "kind": "infer",
          "prompt": "Hvorfor valgte skolen ikke bare den kortere rute?",
          "choices": [
            "Den gik ved en trafikeret vej, og der manglede voksne ved overgangen",
            "Den var for grøn og kedelig",
            "Den var blevet brugt sidste år"
          ],
          "hint": "Læs, hvorfor den alternative rute var vanskelig.",
          "explain": "Der manglede tilstrækkeligt opsyn ved vejen."
        },
        {
          "kind": "evidence",
          "prompt": "Hvilket afsnit giver det bedste belæg for din sidste forklaring?",
          "evidence": 1
        }
      ]
    }
  ]
});
