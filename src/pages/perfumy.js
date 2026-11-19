// Podstrona perfum: lot flakonów (scroll-craft) bez zmian; v2 zmienia tylko nawigację i stopkę.
import '../vendor/scrollcraft/scrollcraft.css';
import '../styles/fonts-cormorant.css';
import { initCommon } from '../js/common.js';
import '../styles/perfume-page.css';

import { initSignupForm } from '../js/perfume/form.js';
import { initFlight } from '../js/perfume/flight.js';

initCommon();
initSignupForm();
initFlight();
