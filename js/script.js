const WHATSAPP_PHONE = '5492625523009';
const WHATSAPP_MESSAGES = {
    "advice": "Hola, Adrián. Quiero solicitar asesoramiento sobre seguros.",
    "contact": "Hola, Adrián. Quisiera hacerte una consulta sobre seguros.",
    "policy": "Hola, Adrián. Quisiera solicitar una copia de mi póliza o la cuponera de pago.",
    "claim": "Hola, Adrián. Quisiera consultar cómo proceder ante un siniestro.",
    "coverage": "Hola, Adrián. Tengo una consulta sobre una cobertura de mi póliza.",
    "quote": "Hola, Adrián. Quiero solicitar una nueva cotización de seguro.\n\nTipo de seguro:\nLocalidad:"
};

document.querySelectorAll('[data-whatsapp]').forEach(link => {
    const message = WHATSAPP_MESSAGES[link.dataset.whatsapp];
    const text = link.dataset.coverage
        ? message.replace('Tipo de seguro:', `Tipo de seguro: ${link.dataset.coverage}`)
        : message;

    link.href = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;
});

const toggle = document.getElementById('nav-toggle');
const nav = document.getElementById('nav-links');
const mobile = window.matchMedia('(max-width: 56rem)');

function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.hidden = mobile.matches && !open;
}

function syncMenu() {
    const focusWillBeHidden = mobile.matches && nav.contains(document.activeElement);
    toggle.hidden = !mobile.matches;
    setMenu(false);

    if (focusWillBeHidden) toggle.focus();
}

syncMenu();
nav.classList.add('is-ready');
mobile.addEventListener('change', syncMenu);
toggle.addEventListener('click', () => {
    setMenu(toggle.getAttribute('aria-expanded') === 'false');
});

nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        if (!mobile.matches) return;

        setMenu(false);
        if (link.hash) {
            const target = document.getElementById(link.hash.slice(1));
            target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
        } else {
            toggle.focus();
        }
    });
});

document.querySelector('.site-header').addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
    }
});

const questions = Array.from(document.querySelectorAll('.faq-label'), label => {
    const answer = label.closest('.faq-item').querySelector('.faq-answer');
    const button = document.createElement('button');
    button.type = 'button';
    button.id = answer.id.replace('answer', 'question');
    button.className = 'faq-question';
    button.setAttribute('aria-controls', answer.id);
    button.append(...label.childNodes);
    label.replaceWith(button);
    return button;
});

function setAnswer(question, open) {
    question.setAttribute('aria-expanded', String(open));
    const answer = document.getElementById(question.getAttribute('aria-controls'));
    answer.setAttribute('aria-hidden', String(!open));
    answer.inert = !open;
}

questions.forEach(question => {
    setAnswer(question, false);
    question.addEventListener('click', () => {
        const open = question.getAttribute('aria-expanded') === 'false';
        questions.forEach(item => setAnswer(item, item === question && open));
    });
});

const header = document.querySelector('.site-header');
const sectionLinks = Array.from(nav.querySelectorAll('a[href^="#"]'), link => ({
    link,
    section: document.getElementById(link.hash.slice(1))
}));
let activeLink;
let scrollFrame = 0;

function updateHeader() {
    scrollFrame = 0;
    header.classList.toggle('is-scrolled', window.scrollY > 8);

    // Use the closed header height so opening the mobile menu cannot change the active section.
    const topOffset = header.querySelector('.brand').getBoundingClientRect().bottom + 64;
    let current = sectionLinks[0].link;
    for (const { link, section } of sectionLinks) {
        if (section.getBoundingClientRect().top > topOffset) break;
        current = link;
    }

    if (activeLink !== current) {
        activeLink?.removeAttribute('aria-current');
        current.setAttribute('aria-current', 'location');
        activeLink = current;
    }
}

function scheduleHeaderUpdate() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateHeader);
}

updateHeader();
window.addEventListener('scroll', scheduleHeaderUpdate, { passive: true });
window.addEventListener('resize', scheduleHeaderUpdate);
window.addEventListener('hashchange', scheduleHeaderUpdate);

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const reveal = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('arriving');
            reveal.unobserve(entry.target);
        }
    }, { threshold: .13 });

    document.querySelectorAll('.coverage-card, .client-link, .about-copy, .contact-details').forEach(element => {
        element.addEventListener('animationend', () => element.classList.remove('arriving'), { once: true });
        reveal.observe(element);
    });
}
