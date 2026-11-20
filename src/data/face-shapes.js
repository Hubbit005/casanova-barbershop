// Kształty twarzy i propozycje do konsultacji z barberem (podstrona /dobierz-fryzure/).
// Zestaw „Kwadratowa” z makiety (docs/projekt-v3/05_dobierz_fryzure.png). Pozostałe przeredagowane
// na wzór casanova-barbershop.pl/dobierz-fryzure. Każdy kształt: 6 fryzur i 4 typy zarostu.
// Pola: name (nazwa), desc (opis), tags (cechy na dole karty).

export const SHAPES = [
  {
    id: 'owalna',
    name: 'Owalna',
    desc: 'Zrównoważone proporcje i łagodna linia żuchwy. Ten kształt dobrze znosi zarówno krótkie, jak i dłuższe formy, więc o wyborze decydują głównie włosy i styl.',
    hair: [
      { name: 'Klasyczny Side Part', desc: 'Czysty przedziałek i krótsze boki podkreślają naturalną równowagę twarzy.', tags: 'klasyczna, elegancka' },
      { name: 'Textured Quiff', desc: 'Objętość z przodu z lekką teksturą dodaje charakteru bez zaburzania proporcji.', tags: 'średnia, objętość' },
      { name: 'Buzz Cut', desc: 'Najkrótsza forma odsłania kształt głowy, który przy owalnej twarzy wygląda dobrze.', tags: 'bardzo krótka, praktyczna' },
      { name: 'Crop z teksturą', desc: 'Krótka grzywka i poszarpana góra to nowoczesna forma na co dzień.', tags: 'krótka, tekstura' },
      { name: 'Pompadour z fade', desc: 'Wyraźna objętość nad czołem i krótkie boki dają mocny, dopracowany efekt.', tags: 'średnia, wyrazista' },
      { name: 'Długie włosy za ucho', desc: 'Swobodna długość z warstwami, które układają się naturalnie wokół twarzy.', tags: 'dłuższa, naturalna' },
    ],
    beard: [
      { name: 'Krótki zarost', desc: 'Równy, kilkudniowy zarost zachowuje lekkość i porządkuje linię szczęki.', tags: 'krótki, codzienny' },
      { name: 'Short Boxed', desc: 'Przycięte boki i wyraźny kontur dają uporządkowany, elegancki efekt.', tags: 'krótki, elegancki' },
      { name: 'Pełna broda', desc: 'Przy zrównoważonych proporcjach pełna broda nie przytłacza twarzy.', tags: 'pełny, klasyczny' },
      { name: 'Czyste golenie', desc: 'Gładka twarz dobrze wygląda przy owalnych rysach i wyraźnej fryzurze.', tags: 'bez zarostu, precyzyjny' },
    ],
  },
  {
    id: 'okragla',
    name: 'Okrągła',
    desc: 'Podobna szerokość i długość twarzy oraz miękka linia żuchwy. Warto szukać wysokości na górze i krótszych boków, które optycznie wydłużają twarz.',
    hair: [
      { name: 'Quiff z krótkimi bokami', desc: 'Wysokość nad czołem wydłuża twarz, a krótkie boki ją wysmuklają.', tags: 'średnia, objętość' },
      { name: 'Pompadour', desc: 'Zaczesanie do góry i do tyłu dodaje pionu i wyrazistości.', tags: 'średnia, klasyczna' },
      { name: 'Faux Hawk z fade', desc: 'Akcent na środku głowy rysuje pionową linię i łamie okrągłe kształty.', tags: 'krótka, wyrazista' },
      { name: 'Side Part z wysokim fade', desc: 'Asymetryczny przedziałek wprowadza kąt i porządkuje proporcje.', tags: 'klasyczna, premium' },
      { name: 'Spiky Textured Top', desc: 'Postrzępiona góra z objętością dodaje wysokości bez ciężaru.', tags: 'krótka, tekstura' },
      { name: 'Undercut z zaczesaniem', desc: 'Wyraźny kontrast długości kieruje uwagę ku górze.', tags: 'średnia, kontrastowa' },
    ],
    beard: [
      { name: 'Broda z wydłużonym dołem', desc: 'Dłuższy zarost na brodzie wydłuża twarz i dodaje kąta.', tags: 'średni, wydłużający' },
      { name: 'Goatee', desc: 'Akcent na środku podbródka rysuje pionową linię.', tags: 'krótki, wyrazisty' },
      { name: 'Van Dyke', desc: 'Wąsy z wydłużoną bródką odciągają uwagę od szerokości policzków.', tags: 'średni, charakterny' },
      { name: 'Krótkie boki, dłuższa broda', desc: 'Przycięte policzki i dłuższy dół modelują owal twarzy.', tags: 'średni, modelujący' },
    ],
  },
  {
    id: 'kwadratowa',
    name: 'Kwadratowa',
    desc: 'Wyraźna linia żuchwy i mocne proporcje dobrze wyglądają w precyzyjnych, krótkich formach i w cięciach z kontrolowaną teksturą.',
    hair: [
      { name: 'Crew Cut z taperem', desc: 'Czysta, krótka forma, która podkreśla linię szczęki.', tags: 'bardzo krótka, męska' },
      { name: 'French Crop', desc: 'Miękka, nieregularna tekstura na górze łagodzi geometryczne rysy.', tags: 'krótka, tekstura' },
      { name: 'Side Part z niskim taperem', desc: 'Klasyczna linia porządkuje mocne proporcje i dodaje elegancji.', tags: 'klasyczna, premium' },
      { name: 'Soft Quiff', desc: 'Umiarkowana wysokość z miękkim wykończeniem równoważy wyraźne kąty.', tags: 'średnia, objętość' },
      { name: 'Slick Back z taperem', desc: 'Gładkie zaczesanie podkreśla zdecydowany charakter bez skracania boków.', tags: 'średnia, klasyczna' },
      { name: 'Medium Layered Flow', desc: 'Swobodne warstwy wprowadzają miękkość wokół skroni i szczęki.', tags: 'dłuższa, naturalna' },
    ],
    beard: [
      { name: 'Designer Stubble', desc: 'Delikatnie wzmacnia linię szczęki i zachowuje lekkość wizerunku.', tags: 'krótki, precyzyjny' },
      { name: 'Short Boxed z miękkim konturem', desc: 'Zaokrąglone narożniki równoważą kanciaste rysy.', tags: 'krótki, elegancki' },
      { name: 'Beardstache', desc: 'Przenosi akcent na środek twarzy i dodaje charakteru.', tags: 'średni, wyrazisty' },
      { name: 'Pełna broda z okrągłym dołem', desc: 'Łagodniejsza linia zakończenia zmiękcza mocną szczękę.', tags: 'pełny, miękki kontur' },
    ],
  },
  {
    id: 'prostokatna',
    name: 'Prostokątna',
    desc: 'Twarz wyraźnie dłuższa niż szersza, z prostą linią policzków i żuchwy. Dobrze działają formy, które nie dodają wysokości, a trochę szerokości po bokach.',
    hair: [
      { name: 'Krótka grzywka z teksturą', desc: 'Grzywka skraca optycznie czoło i równoważy długość twarzy.', tags: 'krótka, tekstura' },
      { name: 'Side Part bez dużej objętości', desc: 'Płaska góra i przedziałek porządkują fryzurę bez wydłużania twarzy.', tags: 'klasyczna, spokojna' },
      { name: 'Ivy League', desc: 'Krótka, lekko zaczesana na bok góra trzyma proporcje w ryzach.', tags: 'krótka, elegancka' },
      { name: 'Caesar Cut', desc: 'Krótka, prosta grzywka zamyka pion i nadaje twarzy kompaktowy kształt.', tags: 'bardzo krótka, praktyczna' },
      { name: 'Średnie włosy z objętością po bokach', desc: 'Miękkie boki dodają szerokości tam, gdzie twarz jej potrzebuje.', tags: 'średnia, naturalna' },
      { name: 'Textured Fringe', desc: 'Luźna grzywka opadająca na czoło skraca i łagodzi proporcje.', tags: 'średnia, swobodna' },
    ],
    beard: [
      { name: 'Pełne boki, krótszy dół', desc: 'Zarost na policzkach poszerza twarz, krótki dół jej nie wydłuża.', tags: 'średni, poszerzający' },
      { name: 'Chevron', desc: 'Wyraźne wąsy dzielą twarz poziomo i skracają ją optycznie.', tags: 'wąsy, klasyczny' },
      { name: 'Kilkudniowy zarost', desc: 'Równy, krótki zarost dodaje faktury bez zmiany proporcji.', tags: 'krótki, codzienny' },
      { name: 'Mutton Chops', desc: 'Mocne bokobrody budują szerokość na wysokości policzków.', tags: 'wyrazisty, charakterny' },
    ],
  },
  {
    id: 'serce',
    name: 'Serce',
    desc: 'Szersze czoło i węższa, często wyraźnie zarysowana broda. Warto zrównoważyć górę miękkością, a dół twarzy wzmocnić zarostem.',
    hair: [
      { name: 'Fringe zaczesany na bok', desc: 'Grzywka częściowo zakrywa czoło i zmniejsza jego optyczną szerokość.', tags: 'średnia, miękka' },
      { name: 'Medium Length Swept', desc: 'Dłuższe pasma przy skroniach równoważą szerokość górnej części twarzy.', tags: 'dłuższa, naturalna' },
      { name: 'Side Part z miękkimi bokami', desc: 'Klasyczna linia bez mocnego wycieniowania nad uszami.', tags: 'klasyczna, elegancka' },
      { name: 'Textured Crop', desc: 'Lekka tekstura z przodu odciąga uwagę od szerokiego czoła.', tags: 'krótka, tekstura' },
      { name: 'Long Layers', desc: 'Warstwy sięgające linii żuchwy dodają objętości w dolnej części twarzy.', tags: 'długa, warstwowa' },
      { name: 'Messy Fringe', desc: 'Swobodna, nieregularna grzywka łagodzi trójkątny kształt.', tags: 'średnia, swobodna' },
    ],
    beard: [
      { name: 'Pełna broda', desc: 'Najprostszy sposób, żeby poszerzyć dolną część twarzy.', tags: 'pełny, równoważący' },
      { name: 'Garibaldi', desc: 'Szeroka, zaokrąglona broda dodaje masy przy węższym podbródku.', tags: 'długi, naturalny' },
      { name: 'Short Boxed', desc: 'Uporządkowana broda z wyraźnym konturem wzmacnia linię żuchwy.', tags: 'krótki, elegancki' },
      { name: 'Anchor', desc: 'Zarost wzdłuż żuchwy i wąsy budują dolną część twarzy.', tags: 'średni, precyzyjny' },
    ],
  },
  {
    id: 'diament',
    name: 'Diament',
    desc: 'Najszersza linia kości policzkowych, węższe czoło i podbródek. Dobrze działają formy, które dodają szerokości na górze i przy brodzie.',
    hair: [
      { name: 'Fringe z teksturą', desc: 'Grzywka poszerza optycznie wąskie czoło.', tags: 'krótka, tekstura' },
      { name: 'Textured Quiff', desc: 'Objętość nad czołem równoważy szerokie kości policzkowe.', tags: 'średnia, objętość' },
      { name: 'Side Swept', desc: 'Włosy zaczesane na bok dodają szerokości w górnej części głowy.', tags: 'średnia, miękka' },
      { name: 'Medium Length Flow', desc: 'Dłuższe pasma przy skroniach wypełniają linię czoła.', tags: 'dłuższa, naturalna' },
      { name: 'Crop z niskim fade', desc: 'Delikatne przejście na bokach nie podkreśla dodatkowo kości policzkowych.', tags: 'krótka, praktyczna' },
      { name: 'Klasyczne zaczesanie do tyłu z objętością', desc: 'Pełna góra z miękkim wykończeniem równoważy środek twarzy.', tags: 'średnia, klasyczna' },
    ],
    beard: [
      { name: 'Pełna broda z szerszym dołem', desc: 'Zarost przy brodzie poszerza wąski podbródek.', tags: 'pełny, równoważący' },
      { name: 'Short Boxed', desc: 'Prosta linia na policzkach wycisza szerokie kości policzkowe.', tags: 'krótki, elegancki' },
      { name: 'Goatee z wąsami', desc: 'Akcent na podbródku równoważy środek twarzy.', tags: 'średni, wyrazisty' },
      { name: 'Krótki zarost wzdłuż żuchwy', desc: 'Delikatnie zaznacza linię szczęki i dodaje dołowi twarzy wyrazistości.', tags: 'krótki, precyzyjny' },
    ],
  },
];

export const SHAPE_BY_ID = Object.fromEntries(SHAPES.map((s) => [s.id, s]));
