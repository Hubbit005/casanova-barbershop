// Dane flakonów. [Z] Opisy i nuty to propozycja do potwierdzenia przez salon.
// TODO [DO UZUPEŁNIENIA]: ceny i pojemność sprzedażowa.
import label1 from '../assets/perfumy/N1_barber_etykieta.jpg';
import label2 from '../assets/perfumy/N2_noir_etykieta.jpg';
import label3 from '../assets/perfumy/N3_warta_etykieta.jpg';

export const PERFUMES = [
  {
    id: 'n1',
    no: 'Nº1',
    name: 'Barber',
    desc: 'Zapach salonu po zamknięciu: skórzane fotele, tytoń i ciepło wanilii. Klasyka na co dzień.',
    notes: ['bergamotka', 'tytoń', 'skóra', 'wanilia'],
    price: null, // [DO UZUPEŁNIENIA]
    liquid: '#9a4f12', // bursztynowo-koniakowy
    liquidAttenuation: '#b8641a',
    label: label1,
    img: 'n1_barber',
  },
  {
    id: 'n2',
    no: 'Nº2',
    name: 'Noir',
    desc: 'Wieczorny i dymny. Czarny pieprz na otwarcie, oud i kadzidło w głębi, ambra na skórze do rana.',
    notes: ['czarny pieprz', 'oud', 'kadzidło', 'ambra'],
    price: null, // [DO UZUPEŁNIENIA]
    liquid: '#1d0f22', // dymnie czarny z fioletowym odblaskiem
    liquidAttenuation: '#3a1846',
    label: label2,
    img: 'n2_noir',
  },
  {
    id: 'n3',
    no: 'Nº3',
    name: 'Warta',
    desc: 'Zielony i chłodny jak poranek nad rzeką. Świeża trawa, wetiwer i mech dębowy, pod spodem czyste piżmo.',
    notes: ['zielona trawa', 'wetiwer', 'mech dębowy', 'piżmo'],
    price: null, // [DO UZUPEŁNIENIA]
    liquid: '#8f9a3e', // jasnooliwkowy
    liquidAttenuation: '#a7b04c',
    label: label3,
    img: 'n3_warta',
  },
];
