import './vendor/scrollcraft/scrollcraft.css';
import './styles/fonts.css';
import './styles/fonts-cormorant.css';
import './styles/base.css';
import './styles/nav.css';
import './styles/perfume-page.css';
import './styles/footer.css';

import { initMotion } from './js/motion.js';
import { initNav } from './js/nav.js';
import { initDemoLinks } from './js/toast.js';
import { initSignupForm } from './js/perfume/form.js';
import { initFlight } from './js/perfume/flight.js';

initMotion();
initNav();
initDemoLinks();
initSignupForm();
initFlight();
