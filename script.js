const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const welcomeScreen = document.querySelector('#welcome-screen');

if (welcomeScreen) {
    const enterButton = document.querySelector('#welcome-enter');
    const skipButton = document.querySelector('#welcome-skip');
    const pageRegions = [
        document.querySelector('.site-header'),
        document.querySelector('#main-content'),
        document.querySelector('footer'),
    ].filter(Boolean);
    const introSeen = sessionStorage.getItem('portfolio-welcome-seen') === 'true';

    if (introSeen) {
        welcomeScreen.hidden = true;
    } else {
        document.body.classList.add('intro-active');
        pageRegions.forEach((region) => { region.inert = true; });
        requestAnimationFrame(() => enterButton?.focus());

        let isClosing = false;
        const closeIntro = (skipAnimation = false) => {
            if (isClosing) return;
            isClosing = true;
            sessionStorage.setItem('portfolio-welcome-seen', 'true');

            const revealPortfolio = () => {
                welcomeScreen.hidden = true;
                document.body.classList.remove('intro-active');
                pageRegions.forEach((region) => { region.inert = false; });
                document.querySelector('.brand')?.focus();
            };

            if (skipAnimation || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                revealPortfolio();
                return;
            }

            welcomeScreen.classList.add('opening');
            window.setTimeout(revealPortfolio, 1250);
        };

        enterButton?.addEventListener('click', () => closeIntro());
        skipButton?.addEventListener('click', () => closeIntro(true));
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                closeIntro(true);
                return;
            }

            if (event.key !== 'Tab') return;
            const focusable = [enterButton, skipButton].filter(Boolean);
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first?.focus();
            }
        });
    }
}

const closeMenu = () => {
    menuToggle?.setAttribute('aria-expanded', 'false');
    navLinks?.classList.remove('open');
    document.body.classList.remove('menu-open');
};

menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    navLinks?.classList.toggle('open', !isOpen);
    document.body.classList.toggle('menu-open', !isOpen);
});

navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
});

window.addEventListener('resize', () => {
    if (window.innerWidth > 760) closeMenu();
});

const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 12);
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const revealElements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12 });
    revealElements.forEach((element) => revealObserver.observe(element));
} else {
    revealElements.forEach((element) => element.classList.add('visible'));
}

const sections = document.querySelectorAll('main section[id]');
const pageLinks = navLinks ? [...navLinks.querySelectorAll('a[href^="#"]')] : [];
if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            pageLinks.forEach((link) => {
                link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
            });
        });
    }, { rootMargin: '-35% 0px -55%', threshold: 0 });
    sections.forEach((section) => sectionObserver.observe(section));
}

const projectFilter = document.querySelector('#project-filter');
const projectQuery = document.querySelector('#project-query');
const projectCards = [...document.querySelectorAll('.project-card')];
const projectFilterStatus = document.querySelector('#project-filter-status');
const filterProjects = () => {
    const query = projectQuery?.value.trim().toLocaleLowerCase() || '';
    let matches = 0;
    projectCards.forEach((card) => {
        const isMatch = !query || card.textContent.toLocaleLowerCase().includes(query);
        card.hidden = !isMatch;
        if (isMatch) matches += 1;
    });

    if (projectFilterStatus) {
        projectFilterStatus.textContent = query
            ? matches
                ? `${matches} project${matches === 1 ? '' : 's'} found.`
                : 'No projects found.'
            : `Showing all ${matches} projects.`;
    }
};

projectQuery?.addEventListener('input', filterProjects);
projectFilter?.addEventListener('submit', (event) => {
    event.preventDefault();
    filterProjects();
});

const skillsCarousel = document.querySelector('#skills-carousel');
if (skillsCarousel) {
    const skillSlides = [...skillsCarousel.querySelectorAll('.skills-slide')];
    const skillDots = [...skillsCarousel.querySelectorAll('.skill-pagination button')];
    const slideIndex = skillsCarousel.querySelector('.skill-slide-index');
    const slideName = skillsCarousel.querySelector('.skill-slide-name');
    const slideStatus = skillsCarousel.querySelector('#skill-slide-status');
    let activeSlide = 0;
    let pointerStartX = null;

    const showSkillSlide = (index, direction = 'next') => {
        activeSlide = (index + skillSlides.length) % skillSlides.length;
        const activeName = skillSlides[activeSlide].getAttribute('aria-label') || '';
        skillsCarousel.dataset.direction = direction;
        skillSlides.forEach((slide, slideNumber) => {
            const isActive = slideNumber === activeSlide;
            slide.hidden = !isActive;
            slide.setAttribute('aria-hidden', String(!isActive));
        });
        skillDots.forEach((dot, dotNumber) => {
            if (dotNumber === activeSlide) dot.setAttribute('aria-current', 'true');
            else dot.removeAttribute('aria-current');
        });
        if (slideIndex) slideIndex.textContent = `${String(activeSlide + 1).padStart(2, '0')} / ${String(skillSlides.length).padStart(2, '0')}`;
        if (slideName) slideName.textContent = activeName;
        if (slideStatus) slideStatus.textContent = `Slide ${activeSlide + 1} of ${skillSlides.length}: ${activeName}`;
    };

    skillsCarousel.querySelector('[data-skill-prev]')?.addEventListener('click', () => showSkillSlide(activeSlide - 1, 'prev'));
    skillsCarousel.querySelector('[data-skill-next]')?.addEventListener('click', () => showSkillSlide(activeSlide + 1, 'next'));
    skillDots.forEach((dot, index) => {
        dot.addEventListener('click', () => showSkillSlide(index, index < activeSlide ? 'prev' : 'next'));
    });
    skillsCarousel.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            showSkillSlide(activeSlide - 1, 'prev');
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            showSkillSlide(activeSlide + 1, 'next');
        }
    });

    const slidesViewport = skillsCarousel.querySelector('.skills-slides');
    slidesViewport?.addEventListener('pointerdown', (event) => {
        pointerStartX = event.clientX;
    });
    slidesViewport?.addEventListener('pointerup', (event) => {
        if (pointerStartX === null) return;
        const movement = event.clientX - pointerStartX;
        pointerStartX = null;
        if (Math.abs(movement) < 55) return;
        showSkillSlide(activeSlide + (movement < 0 ? 1 : -1), movement < 0 ? 'next' : 'prev');
    });
    slidesViewport?.addEventListener('pointercancel', () => { pointerStartX = null; });
}

const contactForm = document.querySelector('#contact-form');
contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);
    window.location.href = `mailto:arnavsinha.er@gmail.com?subject=${subject}&body=${body}`;
});

const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());
