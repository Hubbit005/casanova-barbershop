// Dane czterech salonów Casanova. Źródło: casanova-barbershop.pl i Booksy
// (docs/projekt-v3/README.md, sekcja 9). Dane są prawdziwe: nie zmieniać bez potwierdzenia salonu.
//
// hours: klucz = dzień tygodnia (0 = niedziela … 6 = sobota), wartość = lista przedziałów [od, do].
// Brak klucza = zamknięte. tradingSundays: 'booksy' = w niedziele handlowe status „sprawdź w Booksy”.

export const SALONS = [
  {
    id: 'nova-park',
    name: 'NoVa Park',
    short: 'Przemysłowa 2',
    address: 'ul. Przemysłowa 2, I piętro',
    city: '66-400 Gorzów Wielkopolski',
    phone: '574 381 541',
    rating: '5,0',
    booksy: 'https://booksy.com/pl-pl/dl/show-business/359800',
    lat: 52.72688,
    lng: 15.24384,
    desc: 'Drewniane stanowiska, podświetlane lustra i motoryzacyjne detale.',
    hoursText: ['Pon–sob 9:00–21:00', 'Niedziele niehandlowe: zamknięte'],
    hours: {
      1: [['9:00', '21:00']], 2: [['9:00', '21:00']], 3: [['9:00', '21:00']],
      4: [['9:00', '21:00']], 5: [['9:00', '21:00']], 6: [['9:00', '21:00']],
    },
    tradingSundays: 'booksy',
  },
  {
    id: 'askana',
    name: 'Askana',
    short: 'Al. Konstytucji 3 Maja 102',
    address: 'al. Konstytucji 3 Maja 102 (Galeria Askana)',
    city: '66-400 Gorzów Wielkopolski',
    phone: '534 545 513',
    rating: '4,9',
    booksy: 'https://booksy.com/pl-pl/239277_casanova-barbershop-askana_barber-shop_17930_gorzow-wielkopolski',
    lat: 52.7309,
    lng: 15.22738,
    desc: 'Industrialne wnętrze, geometryczne światło i motoryzacyjne detale.',
    hoursText: ['Pon–sob 9:00–21:00', 'Niedziela: zamknięte'],
    hours: {
      1: [['9:00', '21:00']], 2: [['9:00', '21:00']], 3: [['9:00', '21:00']],
      4: [['9:00', '21:00']], 5: [['9:00', '21:00']], 6: [['9:00', '21:00']],
    },
  },
  {
    id: 'mostowa',
    name: 'Mostowa',
    short: 'Mostowa 1',
    address: 'ul. Mostowa 1',
    city: '66-400 Gorzów Wielkopolski',
    phone: '733 348 660',
    rating: '4,9',
    booksy: 'https://booksy.com/pl-pl/36370_casanova-barbershop-mostowa_barber-shop_17930_gorzow-wielkopolski',
    lat: 52.73064,
    lng: 15.24003,
    desc: 'Cegła, głęboka zieleń i ludzie, którzy tworzą atmosferę tego miejsca.',
    hoursText: ['Pon 10:00–18:00', 'Wt–pt 8:00–14:00 i 14:30–20:00', 'Sob 8:00–16:00', 'Niedziela: zamknięte'],
    hours: {
      1: [['10:00', '18:00']],
      2: [['8:00', '14:00'], ['14:30', '20:00']],
      3: [['8:00', '14:00'], ['14:30', '20:00']],
      4: [['8:00', '14:00'], ['14:30', '20:00']],
      5: [['8:00', '14:00'], ['14:30', '20:00']],
      6: [['8:00', '16:00']],
    },
  },
  {
    id: 'manhattan',
    name: 'Manhattan',
    short: 'Obrońców Pokoju 31',
    address: 'ul. Obrońców Pokoju 31',
    city: '66-400 Gorzów Wielkopolski',
    phone: '578 656 989',
    rating: '5,0',
    booksy: 'https://booksy.com/pl-pl/310713_casanova-barbershop-manhattan_barber-shop_17930_gorzow-wielkopolski',
    lat: 52.76459,
    lng: 15.26733,
    desc: 'Ciepło drewna, klasyczne fotele i codzienne barberskie rzemiosło.',
    hoursText: ['Pon 8:00–20:00', 'Wt–pt 9:00–20:00', 'Sob–niedz: zamknięte'],
    hours: {
      1: [['8:00', '20:00']], 2: [['9:00', '20:00']], 3: [['9:00', '20:00']],
      4: [['9:00', '20:00']], 5: [['9:00', '20:00']],
    },
  },
];

export const SALON_BY_ID = Object.fromEntries(SALONS.map((s) => [s.id, s]));

/** Domyślny profil rezerwacji (przyciski bez wskazanego salonu): NoVa Park. */
export const BOOKSY_DEFAULT = SALON_BY_ID['nova-park'].booksy;

/** „574 381 541” → „tel:+48574381541” */
export const telHref = (phone) => `tel:+48${phone.replace(/\D/g, '')}`;
