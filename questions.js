// Banca domande — Test di livello Borelli (The London Academy)
// 8 domande per livello; il test ne estrae 5 a caso per livello.
// "correct" = indice della risposta giusta nell'array "options" (le opzioni vengono mescolate a video).

const QUESTION_BANK = {
    A1: [
        { q: "My sister ___ a doctor.", options: ["is", "am", "are", "be"], correct: 0, topic: "verbo to be", why: "Terza persona singolare di 'to be': she/he/it is." },
        { q: "___ you like coffee?", options: ["Do", "Does", "Are", "Is"], correct: 0, topic: "domande present simple", why: "Con 'you' la domanda al present simple usa 'Do'." },
        { q: "There ___ two meeting rooms on this floor.", options: ["are", "is", "be", "am"], correct: 0, topic: "there is / there are", why: "Plurale (two rooms) → there are." },
        { q: "I go to work ___ bus.", options: ["by", "with", "on", "in"], correct: 0, topic: "preposizioni", why: "Mezzi di trasporto: by bus, by car, by train." },
        { q: "She ___ TV in the evening.", options: ["watches", "watch", "watching", "is watch"], correct: 0, topic: "present simple", why: "Abitudine, terza persona singolare: aggiunge -es." },
        { q: "What time is it? — It's ___.", options: ["half past three", "three and half", "half three past", "past half three"], correct: 0, topic: "l'ora", why: "Le 3:30 si dicono 'half past three'." },
        { q: "This is Anna. ___ office is on the second floor.", options: ["Her", "She", "His", "Hers"], correct: 0, topic: "aggettivi possessivi", why: "Anna è femminile; davanti a un nome serve l'aggettivo possessivo 'her'." },
        { q: "We ___ at home yesterday.", options: ["were", "was", "are", "did"], correct: 0, topic: "past simple di to be", why: "Passato di 'to be' con 'we': were." }
    ],
    A2: [
        { q: "I ___ the report last night.", options: ["finished", "finish", "have finished", "am finishing"], correct: 0, topic: "past simple", why: "'Last night' è un tempo passato concluso → past simple." },
        { q: "Marco is ___ than his brother.", options: ["taller", "tall", "tallest", "more tall"], correct: 0, topic: "comparativi", why: "Aggettivo corto: comparativo con -er (taller than)." },
        { q: "We ___ dinner when the phone rang.", options: ["were having", "had having", "have", "are having"], correct: 0, topic: "past continuous", why: "Azione in corso nel passato interrotta da un'altra → past continuous." },
        { q: "You ___ wear a suit: the meeting is informal.", options: ["don't have to", "mustn't", "can't", "shouldn't to"], correct: 0, topic: "modali (obbligo)", why: "'Don't have to' = non è necessario. 'Mustn't' significherebbe che è vietato." },
        { q: "How ___ money do we need for the trip?", options: ["much", "many", "more", "lot"], correct: 0, topic: "quantificatori", why: "'Money' è non numerabile → how much." },
        { q: "I'm going ___ my manager tomorrow at 10.", options: ["to meet", "meet", "meeting", "met"], correct: 0, topic: "be going to", why: "Intenzione futura: be going to + verbo base." },
        { q: "Laura isn't here. She's ___ to the bank.", options: ["gone", "been", "went", "go"], correct: 0, topic: "present perfect (been/gone)", why: "'Gone' = è andata e non è ancora tornata; 'been' = ci è stata ed è tornata." },
        { q: "Could you ___ me the file, please?", options: ["send", "sending", "to send", "sent"], correct: 0, topic: "richieste con could", why: "Dopo i modali (could) si usa il verbo base senza 'to'." }
    ],
    B1: [
        { q: "If the client ___ the offer, we will start next week.", options: ["accepts", "will accept", "accepted", "would accept"], correct: 0, topic: "primo condizionale", why: "Primo condizionale: if + present simple, will + verbo." },
        { q: "I've worked here ___ 2019.", options: ["since", "for", "from", "during"], correct: 0, topic: "for / since", why: "'Since' + punto di partenza nel tempo; 'for' + durata." },
        { q: "The new office, ___ opened last month, is in Parma.", options: ["which", "that", "what", "who"], correct: 0, topic: "relative non restrittive", why: "Tra virgole (relativa non restrittiva) per le cose si usa 'which', non 'that'." },
        { q: "She asked me where ___.", options: ["I worked", "did I work", "do I work", "I was work"], correct: 0, topic: "discorso indiretto", why: "Nel discorso indiretto la domanda diventa affermativa e il tempo arretra: where I worked." },
        { q: "The meeting has been ___ until Friday.", options: ["put off", "put out", "put up", "put on"], correct: 0, topic: "phrasal verbs", why: "'Put off' = rimandare, posticipare." },
        { q: "I'm not used to ___ so early.", options: ["getting up", "get up", "got up", "have got up"], correct: 0, topic: "be used to + -ing", why: "'Be used to' (essere abituato a) è seguito dalla forma in -ing." },
        { q: "This is the ___ interesting project I've ever worked on.", options: ["most", "more", "much", "very"], correct: 0, topic: "superlativi", why: "Aggettivo lungo: superlativo con 'the most'." },
        { q: "You look tired. You ___ take a break.", options: ["should", "would", "must to", "ought"], correct: 0, topic: "modali (consiglio)", why: "Consiglio → should + verbo base. 'Ought' richiede 'to'." }
    ],
    B2: [
        { q: "If I had known about the delay, I ___ earlier.", options: ["would have left", "would leave", "had left", "will have left"], correct: 0, topic: "terzo condizionale", why: "Ipotesi sul passato: if + past perfect, would have + participio." },
        { q: "The documents ___ by the end of the day.", options: ["must be signed", "must sign", "must have sign", "must signing"], correct: 0, topic: "passivo con modali", why: "Passivo con modale: must be + participio passato." },
        { q: "I'd rather you ___ the client yourself.", options: ["called", "call", "to call", "would call"], correct: 0, topic: "would rather + soggetto", why: "'I'd rather + altro soggetto' regge il past simple (called)." },
        { q: "By the time we arrived, the presentation ___.", options: ["had already started", "already started", "has already started", "was already start"], correct: 0, topic: "past perfect", why: "Azione avvenuta prima di un'altra nel passato → past perfect." },
        { q: "She denied ___ the email.", options: ["sending", "to send", "send", "that sending"], correct: 0, topic: "verbo + -ing", why: "'Deny' è seguito dalla forma in -ing." },
        { q: "We need to ___ the costs before we sign the contract.", options: ["look into", "carry out", "set off", "bring about"], correct: 0, topic: "phrasal verbs", why: "'Look into' = esaminare, analizzare a fondo." },
        { q: "It's high time we ___ a decision.", options: ["made", "make", "will make", "are making"], correct: 0, topic: "it's time + past", why: "'It's (high) time + soggetto' regge il past simple con valore presente." },
        { q: "The project was a success, ___ the tight budget.", options: ["despite", "although", "even though", "in spite"], correct: 0, topic: "connettivi concessivi", why: "'Despite' + nome. 'Although/even though' vogliono una frase; 'in spite' vuole 'of'." }
    ],
    C1: [
        { q: "Not only ___ late, but he also forgot the slides.", options: ["did he arrive", "he arrived", "he did arrive", "arrived he"], correct: 0, topic: "inversione", why: "Dopo 'Not only' a inizio frase c'è l'inversione con l'ausiliare: did he arrive." },
        { q: "___ the circumstances, we have decided to postpone the launch.", options: ["Given", "Giving", "Despite", "Owing"], correct: 0, topic: "connettivi formali", why: "'Given' = considerato. 'Owing' richiederebbe 'to'; 'despite' ha il senso opposto." },
        { q: "The proposal was rejected, ___ came as no surprise.", options: ["which", "that", "what", "it"], correct: 0, topic: "relative riferite alla frase", why: "'Which' si riferisce a tutta la frase precedente (il fatto che sia stata respinta)." },
        { q: "He is said ___ the company in the 1990s.", options: ["to have founded", "to found", "having founded", "that he founded"], correct: 0, topic: "passivo impersonale", why: "Passivo impersonale riferito al passato: is said + to have + participio." },
        { q: "We should have the figures ___ by an external auditor.", options: ["checked", "check", "checking", "to check"], correct: 0, topic: "forma causativa", why: "Causativo: have + oggetto + participio passato (far controllare)." },
        { q: "The new policy will ___ effect from January.", options: ["take", "make", "come", "bring"], correct: 0, topic: "collocazioni", why: "Collocazione fissa: take effect = entrare in vigore." },
        { q: "The team has been working ___ to meet the deadline.", options: ["round the clock", "out of the blue", "on the dot", "off the cuff"], correct: 0, topic: "espressioni idiomatiche", why: "'Round the clock' = giorno e notte, senza sosta." },
        { q: "I'd sooner ___ than accept those conditions.", options: ["resign", "resigning", "to resign", "resigned"], correct: 0, topic: "would sooner", why: "'I'd sooner' (preferirei) è seguito dal verbo base." }
    ],
    C2: [
        { q: "Were the board ___ the merger, the shares would fall sharply.", options: ["to reject", "rejecting", "rejected", "reject"], correct: 0, topic: "condizionale con inversione", why: "Forma formale: Were + soggetto + to + verbo = If the board rejected..." },
        { q: "His answer was so ___ that nobody could tell what he actually meant.", options: ["equivocal", "equitable", "equivalent", "eventual"], correct: 0, topic: "lessico avanzato", why: "'Equivocal' = ambiguo, volutamente poco chiaro." },
        { q: "Rather than answer directly, he kept ___ around the bush.", options: ["beating", "hitting", "shaking", "walking"], correct: 0, topic: "espressioni idiomatiche", why: "'Beat around the bush' = girare intorno alla questione." },
        { q: "No sooner ___ the contract than the supplier raised its prices.", options: ["had we signed", "we had signed", "did we sign", "have we signed"], correct: 0, topic: "inversione", why: "'No sooner' vuole l'inversione con il past perfect: had we signed... than." },
        { q: "The results, ___ preliminary, are encouraging.", options: ["albeit", "despite", "notwithstanding", "whereas"], correct: 0, topic: "connettivi formali", why: "'Albeit' = sebbene, seguito direttamente da aggettivo." },
        { q: "It is imperative that every employee ___ the new guidelines.", options: ["follow", "follows", "will follow", "followed"], correct: 0, topic: "congiuntivo", why: "Dopo 'it is imperative that' l'inglese formale usa il congiuntivo: verbo base (follow)." },
        { q: "The negotiations reached a ___ and were suspended.", options: ["stalemate", "checkmate", "deadline", "stepping stone"], correct: 0, topic: "lessico avanzato", why: "'Stalemate' = situazione di stallo in cui nessuna parte può avanzare." },
        { q: "His explanation didn't ___ water with the auditors.", options: ["hold", "keep", "carry", "bear"], correct: 0, topic: "espressioni idiomatiche", why: "'Hold water' = reggere, essere convincente." }
    ]
};

const LEVEL_INFO = {
    "Pre-A1": { name: "Principiante", text: "Conosci poche parole ed espressioni: il punto di partenza ideale è un percorso dalle basi." },
    A1: { name: "Base", text: "Capisci e usi espressioni quotidiane molto semplici e frasi di base." },
    A2: { name: "Elementare", text: "Comunichi in situazioni semplici e abituali e descrivi in modo semplice il tuo lavoro." },
    B1: { name: "Intermedio", text: "Te la cavi nella maggior parte delle situazioni di lavoro e di viaggio e scrivi testi semplici e coerenti." },
    B2: { name: "Intermedio superiore", text: "Interagisci con scioltezza con parlanti nativi e capisci testi complessi su argomenti concreti e astratti." },
    C1: { name: "Avanzato", text: "Usi la lingua in modo flessibile ed efficace in ambito sociale, professionale e accademico." },
    C2: { name: "Padronanza", text: "Capisci praticamente tutto e ti esprimi con precisione, cogliendo anche le sfumature." }
};
