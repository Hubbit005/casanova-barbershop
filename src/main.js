import './styles/base.css';
import './styles/nav.css';
import './styles/hero.css';
import './styles/experience.css';
import './styles/perfumes.css';
import './styles/viewer.css';
import './styles/services.css';
import './styles/reviews.css';
import './styles/footer.css';

import { initNav } from './js/nav.js';
import { initReveal } from './js/reveal.js';
import { initDemoLinks } from './js/toast.js';
import { initPerfumes } from './js/perfumes.js';
import { initCarousel } from './js/carousel.js';

initNav();
initReveal();
initDemoLinks();
initPerfumes();
initCarousel();
