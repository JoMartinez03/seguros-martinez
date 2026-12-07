const PRODUCTION_ORIGIN = 'https://adrianmartinez.vercel.app';
const MEASUREMENT_ID = 'G-FFN9WZLN58';
const PREFERENCE_KEY = 'am-analytics-consent-v1';

const actions = {
    header: ['whatsapp_click', 'header', 'unspecified', 'general_contact'],
    hero: ['whatsapp_click', 'hero', 'unspecified', 'advice'],
    autos: ['quote_request_click', 'coverage_card', 'prospect', 'quote', 'autos_camionetas'],
    camiones: ['coverage_interest', 'coverage_card', 'prospect', 'advice', 'camiones_transporte'],
    motos: ['quote_request_click', 'coverage_card', 'prospect', 'quote', 'motocicletas'],
    accidentes: ['coverage_interest', 'coverage_card', 'prospect', 'coverage_inquiry', 'accidentes_personales'],
    flotas: ['coverage_interest', 'coverage_card', 'prospect', 'advice', 'flotas'],
    hogar: ['coverage_interest', 'coverage_card', 'prospect', 'coverage_inquiry', 'hogar_familia'],
    comercio: ['coverage_interest', 'coverage_card', 'prospect', 'advice', 'comercios_empresas'],
    agro: ['coverage_interest', 'coverage_card', 'prospect', 'coverage_inquiry', 'agro_maquinaria'],
    catalogContact: ['coverage_interest', 'coverage_catalog', 'unspecified', 'advice', 'other'],
    catalogOpen: ['coverage_interest', 'coverage_catalog', 'unspecified', 'catalog_open', 'all'],
    policy: ['policy_request_click', 'clients', 'existing_customer', 'policy_or_payment_coupon'],
    claim: ['claim_request_click', 'clients', 'existing_customer', 'claim'],
    service: ['customer_service_click', 'clients', 'existing_customer', 'coverage_inquiry'],
    quote: ['quote_request_click', 'clients', 'existing_customer', 'quote'],
    contact: ['whatsapp_click', 'contact', 'unspecified', 'general_contact'],
    phone: ['whatsapp_click', 'contact_details', 'unspecified', 'general_contact'],
    footer: ['whatsapp_click', 'footer', 'unspecified', 'general_contact'],
    floating: ['whatsapp_click', 'floating', 'unspecified', 'general_contact']
};

function readPreference() {
    try {
        const value = localStorage.getItem(PREFERENCE_KEY);
        return value === 'accepted' || value === 'rejected' ? value : null;
    } catch {
        return null;
    }
}

function clearAnalyticsCookies() {
    const names = document.cookie.split(';').map(cookie => cookie.trim().split('=')[0]);
    for (const name of names) {
        if (!/^_(?:ga(?:_[A-Z0-9]+)?|gid|gat(?:_[A-Z0-9]+)?)$/i.test(name)) continue;
        const removal = `${name}=; Max-Age=0; Path=/; Secure; SameSite=Lax`;
        document.cookie = removal;
        document.cookie = `${removal}; Domain=${location.hostname}`;
    }
}

function initializeConsent() {
    const notice = document.getElementById('analytics-consent');
    const settings = document.getElementById('analytics-settings');
    const isProduction = location.origin === PRODUCTION_ORIGIN;
    const isLocal = ['http:', 'https:'].includes(location.protocol)
        && ['localhost', '127.0.0.1'].includes(location.hostname);
    if (!notice || !settings || (!isProduction && !isLocal)) return;

    const disableFlag = `ga-disable-${MEASUREMENT_ID}`;
    let preference = readPreference();
    let tagRequested = false;
    let tagReady = false;
    let gt;
    let openedFromSettings = false;

    function startAnalytics() {
        if (!isProduction || tagRequested) return;
        tagRequested = true;
        window[disableFlag] = false;
        window.dataLayer = window.dataLayer || [];
        gt = function () { window.dataLayer.push(arguments); };
        window.gtag = gt;
        gt('consent', 'default', {
            analytics_storage: 'granted',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
        });
        gt('js', new Date());
        gt('config', MEASUREMENT_ID, {
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
            ads_data_redaction: true,
            cookie_domain: 'none',
            cookie_path: '/',
            ignore_referrer: true,
            page_referrer: '',
            page_location: `${PRODUCTION_ORIGIN}/`,
            page_title: 'Sitio institucional de seguros'
        });

        const tag = document.createElement('script');
        tag.async = true;
        tag.referrerPolicy = 'no-referrer';
        tag.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
        tag.addEventListener('load', () => { tagReady = preference === 'accepted'; }, { once: true });
        document.head.append(tag);
    }

    function applyPreference(value) {
        preference = value;
        notice.hidden = value !== null;
        if (value === 'accepted') {
            startAnalytics();
            return;
        }

        if (!isProduction) return;
        window[disableFlag] = true;
        tagReady = false;
        clearAnalyticsCookies();

        // Un script ejecutado no se descarga al quitar su nodo. Reiniciar el documento
        // detiene sus listeners y evita que se reutilice una cola con medición previa.
        if (tagRequested) location.reload();
    }

    function choose(value) {
        try {
            localStorage.setItem(PREFERENCE_KEY, value);
        } catch {
            // La decisión sigue vigente en este documento si el navegador bloquea el almacenamiento.
        }
        applyPreference(value);
        if (openedFromSettings) settings.focus();
        openedFromSettings = false;
    }

    function track(key) {
        if (preference !== 'accepted' || !tagReady || !Object.hasOwn(actions, key)) return;
        const [event, button_location, customer_type, action_type, coverage_type] = actions[key];
        const parameters = { button_location, customer_type, action_type };
        if (coverage_type) parameters.coverage_type = coverage_type;
        gt('event', event, parameters);
    }

    settings.hidden = false;
    settings.addEventListener('click', () => {
        openedFromSettings = true;
        notice.hidden = false;
        notice.querySelector('h2').focus();
    });
    notice.querySelector('[data-consent="accepted"]').addEventListener('click', () => choose('accepted'));
    notice.querySelector('[data-consent="rejected"]').addEventListener('click', () => choose('rejected'));
    document.addEventListener('click', event => {
        const link = event.target.closest?.('a[data-analytics-action]');
        if (link) track(link.dataset.analyticsAction);
    });
    const catalog = document.querySelector('.coverage-catalog details');
    catalog?.addEventListener('toggle', () => {
        if (catalog.open) track('catalogOpen');
    });
    window.addEventListener('storage', event => {
        if (event.key === PREFERENCE_KEY || event.key === null) applyPreference(readPreference());
    });
    window.addEventListener('pageshow', event => {
        if (event.persisted) applyPreference(readPreference());
    });
    applyPreference(preference);
}

initializeConsent();
