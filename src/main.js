import './styles/base.css';
import './styles/nav.css';
import './styles/hero.css';
import './styles/experience.css';
import './styles/teaser.css';
import './styles/services.css';
import './styles/reviews.css';
import './styles/footer.css';

import { initMotion } from './js/motion.js';
import { initNav } from './js/nav.js';
import { initHero } from './js/hero.js';
import { initDemoLinks } from './js/toast.js';
import { initCounters } from './js/counters.js';
import { initTeaser } from './js/teaser.js';
import { initCarousel } from './js/carousel.js';

initMotion();
initNav();
initHero();
initDemoLinks();
initCounters();
initTeaser();
initCarousel();
