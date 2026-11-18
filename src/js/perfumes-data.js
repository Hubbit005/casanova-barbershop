// Dane flakonów do sceny 3D (kolory płynu, etykiety). Teksty zapachów są w perfumy/index.html.
// [Z] Kolory płynu według briefu; nuty i opisy to propozycja do potwierdzenia przez salon.
import label1 from '../assets/perfumy/N1_barber_etykieta.jpg';
import label2 from '../assets/perfumy/N2_noir_etykieta.jpg';
import label3 from '../assets/perfumy/N3_warta_etykieta.jpg';

export const PERFUMES = [
  {
    id: 'n1', no: 'Nº1', name: 'Barber',
    liquid: '#7a3606',          // bursztynowo-koniakowy
    glow: '#ffb46a',            // ciepły odblask światła w płynie
    light: '#ffd9a8',           // barwa reflektora nad postumentem
    label: label1,
  },
  {
    id: 'n2', no: 'Nº2', name: 'Noir',
    liquid: '#1a0b22',          // dymnie czarny z fioletowym odblaskiem
    glow: '#8a5ab8',
    light: '#e8d8ff',
    label: label2,
  },
  {
    id: 'n3', no: 'Nº3', name: 'Warta',
    liquid: '#6f7c22',          // jasnooliwkowy
    glow: '#c8d27a',
    light: '#f1ffd8',
    label: label3,
  },
];
