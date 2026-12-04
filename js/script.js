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

const questions = document.querySelectorAll('.faq-question');

function setAnswer(question, open) {
    question.setAttribute('aria-expanded', String(open));
    document.getElementById(question.getAttribute('aria-controls')).hidden = !open;
}

questions.forEach(question => {
    setAnswer(question, false);
    question.addEventListener('click', () => {
        const open = question.getAttribute('aria-expanded') === 'false';
        questions.forEach(item => setAnswer(item, item === question && open));
    });
});
