/**
 * Copy of the Escola Nàutica Blanes hub (`/es/escuela-nautica-blanes`, `/ca/escola-nautica-blanes`,
 * `/en/nautical-school-blanes`): the school's course page inside this site.
 *
 * ONE source for everything a visitor or a crawler reads of that page: the React page, the SSR
 * `<title>`/description, the crawler body (`bodyFallback`) and the JSON-LD all read `COPY`, so the
 * server and the client cannot drift apart (there is no seo-config entry on purpose).
 *
 * It lives here and not in i18n for the same reason as `escolaNauticaLinks.ts`:
 * `scripts/validate-translations.ts` demands every es.ts key in the 8 languages, and this page
 * exists in three. The `Record<SchoolHubLang, ...>` type IS the gate: a language that is not in
 * `SCHOOL_HUB_SLUGS` has no copy, no URL and a real 404 (see `shared/i18n-routes.ts`).
 *
 * The school's rules are the sister site's, and `shared/escolaNauticaLinks.test.ts` polices this file:
 *  - FUTURE tense for anything the school does ("impartirá", "will teach"), with its status first.
 *    The AGR163 is unresolved: it does not run courses nor certify anything yet.
 *  - No opening date, no price, no places, no claim that it is authorised.
 *  - The only call to action is the waiting list (no sale, no payment).
 * The copy is adapted from the school's own public pages (course and FAQ), not invented here.
 * Never write the school's domain or e-mail in this file: the domain test allows it only in the
 * link module.
 */
import { getSchoolHubPath, type SchoolHubLang } from "./i18n-routes";

export interface SchoolHubCopy {
  seoTitle: string;
  seoDescription: string;
  /** Breadcrumb names (and the label of internal links to this page). */
  crumbHome: string;
  crumbHub: string;
  hero: { title: string; subtitle: string; cta: string };
  /** The limits of the licence, in one strip. */
  facts: string[];
  status: { title: string; callout: string; body: string };
  course: { title: string; intro: string; steps: Array<{ title: string; text: string }> };
  requirements: { title: string; items: Array<{ title: string; desc: string }> };
  allows: { title: string; body: string; pillarLink: string };
  faqTitle: string;
  faq: Array<{ q: string; a: string }>;
  form: {
    title: string;
    intro: string;
    name: string;
    email: string;
    phone: string;
    ref: string;
    optional: string;
    consent: string;
    privacyLink: string;
    submit: string;
    submitting: string;
    errors: {
      name: string;
      email: string;
      phone: string;
      consent: string;
      send: string;
      tooMany: string;
    };
    whatsapp: string;
    success: { title: string; body: string; refNotApplied: string };
  };
}

const COPY: Record<SchoolHubLang, SchoolHubCopy> = {
  es: {
    seoTitle: "Escola Nàutica Blanes: curso Licencia de Navegación, en trámite",
    seoDescription:
      "Escola Nàutica Blanes, de Costa Brava Rent a Boat, impartirá el curso de la Licencia de Navegación en Blanes. Aún sin autorización: lista de espera.",
    crumbHome: "Inicio",
    crumbHub: "Escola Nàutica Blanes",
    hero: {
      title: "Escola Nàutica Blanes: el curso de la Licencia de Navegación",
      subtitle:
        "Todavía no está autorizada: hoy no hay matrícula, fechas ni precio. Cuando lo esté, impartirá el curso en el puerto de Blanes, en un solo día. Deja tu correo en la lista de espera y te avisamos.",
      cta: "Apuntarme a la lista de espera",
    },
    facts: ["Hasta 6 m de eslora", "Hasta 2 millas de un puerto", "Un solo día", "Sin examen"],
    status: {
      title: "En qué punto está la escuela",
      callout:
        "Escola Nàutica Blanes está en trámite de autorización. Hasta que la obtenga no hay matrícula abierta, ni fechas, ni plazas, ni precio: lo único abierto es la lista de espera.",
      body: "Es la escuela náutica de DAMAR COSTA BRAVA S.L., la misma empresa que Costa Brava Rent a Boat, y tendrá su base en el mismo puerto de Blanes. Se dedicará solo a la Licencia de Navegación.",
    },
    course: {
      title: "Cómo será el curso",
      intro:
        "Seis horas en un solo día, en el puerto de Blanes. Estos son los tres tramos, en este orden.",
      steps: [
        {
          title: "Teoría (2 h)",
          text: "Seguridad, balizamiento, reglas de paso y emergencias: lo que se usa a dos millas. Será presencial y a bordo, porque la Generalitat exige que la teoría de la licencia sea presencial.",
        },
        {
          title: "Prácticas a bordo (4 h)",
          text: "Maniobra, gobierno y fondeo en una lancha, con un patrón con titulación profesional (PPER), como exige la norma.",
        },
        {
          title: "Licencia (el mismo día)",
          text: "La escuela certificará la formación y expedirá la licencia bajo su responsabilidad. Sin examen ni convocatorias.",
        },
      ],
    },
    requirements: {
      title: "Lo que hace falta",
      items: [
        { title: "18 años", desc: "O 16 y 17 con el consentimiento por escrito de los tutores." },
        {
          title: "Reconocimiento psicofísico",
          desc: "En un centro de reconocimiento de conductores, el mismo tipo de centro donde se renueva el carnet. Corre a cargo del alumno y vale dos años.",
        },
        {
          title: "DNI o NIE en vigor",
          desc: "Es lo que va en la licencia. Nada más: ni experiencia previa ni saber nadar.",
        },
      ],
    },
    allows: {
      title: "Lo que permite la licencia",
      body: "Gobernar embarcaciones de motor de hasta 6 metros de eslora, a un máximo de 2 millas de un puerto o lugar de abrigo y solo de día, o una moto de agua de clase C de menos de 55 CV. No caduca. Desde el 1 de octubre de 2026 es también lo mínimo que pide la ley para alquilar una lancha a motor.",
      pillarLink: "Qué es el titulín y qué barcos puedes alquilar con él",
    },
    faqTitle: "Preguntas sobre el curso",
    faq: [
      {
        q: "¿Puedo apuntarme ya al curso?",
        a: "Todavía no. Escola Nàutica Blanes está en trámite de autorización, así que no hay matrícula abierta, ni fechas, ni plazas, ni precio. Si dejas tu correo en la lista de espera, te avisamos cuando haya fecha.",
      },
      {
        q: "¿Cuánto durará el curso de la Licencia de Navegación?",
        a: "Seis horas en un solo día: dos de teoría, presenciales, y cuatro de prácticas a bordo.",
      },
      {
        q: "¿Hay examen?",
        a: "No. La Licencia de Navegación no lleva examen: la escuela certificará la formación y expedirá la licencia bajo su responsabilidad, así que no habrá convocatorias de examen.",
      },
      {
        q: "¿La teoría se puede hacer online?",
        a: "No. La Generalitat exige que las dos horas de teoría de la licencia sean presenciales. Podrán darse a bordo, pero no por videollamada.",
      },
      {
        q: "¿Qué necesito llevar?",
        a: "El DNI o NIE en vigor y el reconocimiento psicofísico, que se hace en un centro de reconocimiento de conductores y corre a cargo del alumno. No hace falta experiencia previa ni saber nadar.",
      },
      {
        q: "¿Qué podré gobernar con la licencia?",
        a: "Embarcaciones de motor de hasta 6 metros de eslora, hasta 2 millas de un puerto o lugar de abrigo y solo de día. También motos de agua de clase C de menos de 55 CV. Por encima de esa eslora hace falta el PER.",
      },
      {
        q: "¿Dará también el PNB o el PER?",
        a: "No. Escola Nàutica Blanes se dedicará solo a la Licencia de Navegación. El PNB y el PER son titulaciones con examen oficial de la Administración; si necesitas una de ellas, te orientamos sobre dónde prepararla.",
      },
      {
        q: "¿Qué relación tiene con Costa Brava Rent a Boat?",
        a: "Son la misma empresa, DAMAR COSTA BRAVA S.L., y comparten puerto en Blanes. Escola Nàutica Blanes será la escuela y Costa Brava Rent a Boat es el alquiler de barcos.",
      },
    ],
    form: {
      title: "Avísame cuando haya fecha",
      intro:
        "Te avisamos una sola vez, cuando la primera convocatoria esté confirmada. Si cambias de idea, escríbenos y borramos tus datos.",
      name: "Nombre y apellidos",
      email: "Correo electrónico",
      phone: "Teléfono",
      ref: "Código de quien te invita",
      optional: "(opcional)",
      consent:
        "Acepto que DAMAR COSTA BRAVA S.L. guarde estos datos para avisarme de la apertura de la escuela. Puedo pedir que los borren cuando quiera.",
      privacyLink: "Política de privacidad",
      submit: "Avísame cuando abra",
      submitting: "Enviando",
      errors: {
        name: "Escribe tu nombre.",
        email: "Revisa el correo, parece incompleto.",
        phone: "Revisa el teléfono.",
        consent: "Necesitamos tu permiso para guardar tus datos.",
        send: "No hemos podido guardar tu solicitud. Inténtalo de nuevo en unos minutos o escríbenos por WhatsApp.",
        tooMany: "Demasiados intentos seguidos. Prueba de nuevo dentro de un rato.",
      },
      whatsapp: "Escribir por WhatsApp",
      success: {
        title: "Anotado. Te escribimos cuando haya fecha.",
        body: "En unos minutos te llegará un correo de confirmación, con un enlace para crear tu cuenta y poder ver o borrar tus datos. El aviso con la fecha llegará una sola vez, cuando la primera convocatoria esté confirmada. Si cambias de idea, responde a ese correo y borramos tus datos.",
        refNotApplied:
          "El código de invitación no existe, así que no se ha aplicado. Pídeselo otra vez a quien te invitó.",
      },
    },
  },

  ca: {
    seoTitle: "Escola Nàutica Blanes: curs Llicència de Navegació, en tràmit",
    seoDescription:
      "Escola Nàutica Blanes, de Costa Brava Rent a Boat, impartirà el curs de la Llicència de Navegació al port de Blanes. Encara sense autorització: llista d'espera.",
    crumbHome: "Inici",
    crumbHub: "Escola Nàutica Blanes",
    hero: {
      title: "Escola Nàutica Blanes: el curs de la Llicència de Navegació",
      subtitle:
        "Encara no està autoritzada: avui no hi ha matrícula, dates ni preu. Quan ho estigui, impartirà el curs al port de Blanes, en un sol dia. Deixa el teu correu a la llista d'espera i t'avisem.",
      cta: "Apuntar-me a la llista d'espera",
    },
    facts: ["Fins a 6 m d'eslora", "Fins a 2 milles d'un port", "Un sol dia", "Sense examen"],
    status: {
      title: "En quin punt està l'escola",
      callout:
        "Escola Nàutica Blanes està en tràmit d'autorització. Fins que l'obtingui no hi ha matrícula oberta, ni dates, ni places, ni preu: l'única cosa oberta és la llista d'espera.",
      body: "És l'escola nàutica de DAMAR COSTA BRAVA S.L., la mateixa empresa que Costa Brava Rent a Boat, i tindrà la base al mateix port de Blanes. Es dedicarà només a la Llicència de Navegació.",
    },
    course: {
      title: "Com serà el curs",
      intro:
        "Sis hores en un sol dia, al port de Blanes. Aquests són els tres trams, en aquest ordre.",
      steps: [
        {
          title: "Teoria (2 h)",
          text: "Seguretat, abalisament, regles de pas i emergències: el que es fa servir a dues milles. Serà presencial i a bord, perquè la Generalitat exigeix que la teoria de la llicència sigui presencial.",
        },
        {
          title: "Pràctiques a bord (4 h)",
          text: "Maniobra, govern i fondeig en una llanxa, amb un patró amb titulació professional (PPER), com exigeix la norma.",
        },
        {
          title: "Llicència (el mateix dia)",
          text: "L'escola certificarà la formació i expedirà la llicència sota la seva responsabilitat. Sense examen ni convocatòries.",
        },
      ],
    },
    requirements: {
      title: "El que cal",
      items: [
        { title: "18 anys", desc: "O 16 i 17 amb el consentiment per escrit dels tutors." },
        {
          title: "Reconeixement psicofísic",
          desc: "En un centre de reconeixement de conductors, el mateix tipus de centre on es renova el carnet. Va a càrrec de l'alumne i val dos anys.",
        },
        {
          title: "DNI o NIE en vigor",
          desc: "És el que va a la llicència. Res més: ni experiència prèvia ni saber nedar.",
        },
      ],
    },
    allows: {
      title: "Què permet la llicència",
      body: "Governar embarcacions de motor de fins a 6 metres d'eslora, a un màxim de 2 milles d'un port o lloc d'abric i només de dia, o una moto aquàtica de classe C de menys de 55 CV. No caduca. Des de l'1 d'octubre del 2026 és també el mínim que demana la llei per llogar una llanxa a motor.",
      pillarLink: "Què és el titulí i quins vaixells pots llogar amb ell",
    },
    faqTitle: "Preguntes sobre el curs",
    faq: [
      {
        q: "Puc apuntar-me ja al curs?",
        a: "Encara no. Escola Nàutica Blanes està en tràmit d'autorització, així que no hi ha matrícula oberta, ni dates, ni places, ni preu. Si deixes el teu correu a la llista d'espera, t'avisem quan hi hagi data.",
      },
      {
        q: "Quant durarà el curs de la Llicència de Navegació?",
        a: "Sis hores en un sol dia: dues de teoria, presencials, i quatre de pràctiques a bord.",
      },
      {
        q: "Hi ha examen?",
        a: "No. La Llicència de Navegació no porta examen: l'escola certificarà la formació i expedirà la llicència sota la seva responsabilitat, així que no hi haurà convocatòries d'examen.",
      },
      {
        q: "La teoria es pot fer en línia?",
        a: "No. La Generalitat exigeix que les dues hores de teoria de la llicència siguin presencials. Es podran fer a bord, però no per videotrucada.",
      },
      {
        q: "Què necessito portar?",
        a: "El DNI o NIE en vigor i el reconeixement psicofísic, que es fa en un centre de reconeixement de conductors i va a càrrec de l'alumne. No cal experiència prèvia ni saber nedar.",
      },
      {
        q: "Què podré governar amb la llicència?",
        a: "Embarcacions de motor de fins a 6 metres d'eslora, fins a 2 milles d'un port o lloc d'abric i només de dia. També motos aquàtiques de classe C de menys de 55 CV. Per sobre d'aquesta eslora cal el PER.",
      },
      {
        q: "Donarà també el PNB o el PER?",
        a: "No. Escola Nàutica Blanes es dedicarà només a la Llicència de Navegació. El PNB i el PER són titulacions amb examen oficial de l'Administració; si en necessites una, t'orientem sobre on preparar-la.",
      },
      {
        q: "Quina relació té amb Costa Brava Rent a Boat?",
        a: "Són la mateixa empresa, DAMAR COSTA BRAVA S.L., i comparteixen port a Blanes. Escola Nàutica Blanes serà l'escola i Costa Brava Rent a Boat és el lloguer de vaixells.",
      },
    ],
    form: {
      title: "Avisa'm quan hi hagi data",
      intro:
        "T'avisem una sola vegada, quan la primera convocatòria estigui confirmada. Si canvies d'idea, escriu-nos i esborrem les teves dades.",
      name: "Nom i cognoms",
      email: "Correu electrònic",
      phone: "Telèfon",
      ref: "Codi de qui et convida",
      optional: "(opcional)",
      consent:
        "Accepto que DAMAR COSTA BRAVA S.L. guardi aquestes dades per avisar-me de l'obertura de l'escola. Puc demanar que les esborrin quan vulgui.",
      privacyLink: "Política de privacitat",
      submit: "Avisa'm quan obri",
      submitting: "Enviant",
      errors: {
        name: "Escriu el teu nom.",
        email: "Revisa el correu, sembla incomplet.",
        phone: "Revisa el telèfon.",
        consent: "Necessitem el teu permís per guardar les teves dades.",
        send: "No hem pogut guardar la teva sol·licitud. Torna-ho a provar d'aquí uns minuts o escriu-nos per WhatsApp.",
        tooMany: "Massa intents seguits. Torna-ho a provar d'aquí una estona.",
      },
      whatsapp: "Escriure per WhatsApp",
      success: {
        title: "Anotat. T'escrivim quan hi hagi data.",
        body: "D'aquí a uns minuts rebràs un correu de confirmació, amb un enllaç per crear el teu compte i poder veure o esborrar les teves dades. L'avís amb la data arribarà una sola vegada, quan la primera convocatòria estigui confirmada. Si canvies d'idea, respon a aquest correu i esborrem les teves dades.",
        refNotApplied:
          "El codi d'invitació no existeix, així que no s'ha aplicat. Demana'l una altra vegada a qui t'ha convidat.",
      },
    },
  },

  en: {
    seoTitle: "Escola Nàutica Blanes: Navigation Licence course, not yet open",
    seoDescription:
      "Escola Nàutica Blanes, from Costa Brava Rent a Boat, will teach the Navigation Licence course in Blanes harbour. Not yet authorised: join the waiting list.",
    crumbHome: "Home",
    crumbHub: "Escola Nàutica Blanes",
    hero: {
      title: "Escola Nàutica Blanes: the Navigation Licence course",
      subtitle:
        "It is not authorised yet: today there is no enrolment, no dates and no price. Once it is, it will teach the course in Blanes harbour, in a single day. Leave your email on the waiting list and we will let you know.",
      cta: "Join the waiting list",
    },
    facts: ["Boats up to 6 m", "Up to 2 miles from a port", "A single day", "No exam"],
    status: {
      title: "Where the school stands",
      callout:
        "Escola Nàutica Blanes is awaiting authorisation. Until it has it there is no open enrolment, no dates, no places and no price: the waiting list is the only thing open.",
      body: "It is the nautical school of DAMAR COSTA BRAVA S.L., the same company as Costa Brava Rent a Boat, and it will be based in the same harbour in Blanes. It will focus only on the Navigation Licence.",
    },
    course: {
      title: "What the course will be like",
      intro:
        "Six hours in a single day, in Blanes harbour. These are the three parts, in this order.",
      steps: [
        {
          title: "Theory (2 h)",
          text: "Safety, buoyage, rules of the road and emergencies: what you use two miles out. It will be in person and on board, because the Generalitat requires the licence theory to be taught in person.",
        },
        {
          title: "Practical on board (4 h)",
          text: "Manoeuvring, helming and anchoring in a powerboat, with a professionally qualified skipper (PPER), as the rules require.",
        },
        {
          title: "Licence (the same day)",
          text: "The school will certify the training and issue the licence on its own responsibility. No exam, no exam dates.",
        },
      ],
    },
    requirements: {
      title: "What you need",
      items: [
        {
          title: "18 years old",
          desc: "Or 16 and 17 with written consent from a parent or guardian.",
        },
        {
          title: "Medical certificate",
          desc: "From a driver's medical centre, the same type of centre where a driving licence is renewed. The student pays for it and it is valid for two years.",
        },
        {
          title: "A valid DNI or NIE",
          desc: "It is what goes on the licence. Nothing else: no previous experience and no need to swim.",
        },
      ],
    },
    allows: {
      title: "What the licence lets you do",
      body: "Helm motorboats up to 6 metres long, up to 2 miles from a port or shelter and only in daylight, or a class C jet ski under 55 hp. It does not expire. Since 1 October 2026 it is also the minimum the law asks for to rent a motorboat.",
      pillarLink: "What the titulín is and which boats you can rent with it",
    },
    faqTitle: "Questions about the course",
    faq: [
      {
        q: "Can I already enrol on the course?",
        a: "Not yet. Escola Nàutica Blanes is awaiting authorisation, so there is no open enrolment, no dates, no places and no price. Leave your email on the waiting list and we will tell you when there is a date.",
      },
      {
        q: "How long will the Navigation Licence course last?",
        a: "Six hours in a single day: two of theory, in person, and four of practical training on board.",
      },
      {
        q: "Is there an exam?",
        a: "No. The Navigation Licence has no exam: the school will certify the training and issue the licence on its own responsibility, so there will be no exam sittings.",
      },
      {
        q: "Can the theory be done online?",
        a: "No. The Generalitat requires the two hours of licence theory to be taught in person. They can take place on board, but not by video call.",
      },
      {
        q: "What do I need to bring?",
        a: "A valid DNI or NIE and the medical certificate, which you get at a driver's medical centre and pay for yourself. No previous experience and no need to swim.",
      },
      {
        q: "What will I be able to helm with the licence?",
        a: "Motorboats up to 6 metres long, up to 2 miles from a port or shelter and only in daylight. Also class C jet skis under 55 hp. Above that length you need the PER.",
      },
      {
        q: "Will it also teach the PNB or the PER?",
        a: "No. Escola Nàutica Blanes will focus only on the Navigation Licence. The PNB and the PER are qualifications with an official exam run by the Administration; if you need one of them, we will point you to where to prepare for it.",
      },
      {
        q: "How is it related to Costa Brava Rent a Boat?",
        a: "They are the same company, DAMAR COSTA BRAVA S.L., and share a harbour in Blanes. Escola Nàutica Blanes will be the school and Costa Brava Rent a Boat is the boat rental.",
      },
    ],
    form: {
      title: "Let me know when there is a date",
      intro:
        "We will let you know once, when the first course date is confirmed. If you change your mind, write to us and we delete your data.",
      name: "Full name",
      email: "Email",
      phone: "Phone",
      ref: "Code of the person who invited you",
      optional: "(optional)",
      consent:
        "I agree that DAMAR COSTA BRAVA S.L. stores this data to let me know when the school opens. I can ask for it to be deleted at any time.",
      privacyLink: "Privacy policy",
      submit: "Let me know when it opens",
      submitting: "Sending",
      errors: {
        name: "Enter your name.",
        email: "Check the email, it looks incomplete.",
        phone: "Check the phone number.",
        consent: "We need your permission to store your data.",
        send: "We could not save your request. Try again in a few minutes or message us on WhatsApp.",
        tooMany: "Too many attempts in a row. Try again in a while.",
      },
      whatsapp: "Message us on WhatsApp",
      success: {
        title: "Noted. We will write to you when there is a date.",
        body: "A confirmation email will reach you in a few minutes, with a link to create your account and view or delete your data. The notice with the date will come only once, when the first course is confirmed. If you change your mind, reply to that email and we delete your data.",
        refNotApplied:
          "The invitation code does not exist, so it was not applied. Ask the person who invited you for it again.",
      },
    },
  },
};

/** Languages with a hub page: the same three as `SCHOOL_HUB_SLUGS` (the Record type enforces it). */
export const ESCOLA_NAUTICA_HUB_LANGS = Object.keys(COPY) as SchoolHubLang[];

/** Copy of the hub, or null when the language has no hub (de/fr/it/nl/ru: the page is a 404 there). */
export function escolaNauticaHubCopy(lang: string): SchoolHubCopy | null {
  return (COPY as Record<string, SchoolHubCopy | undefined>)[lang] ?? null;
}

/**
 * JSON-LD nodes of the hub: WebPage + FAQPage + BreadcrumbList and nothing else. No Service, offers,
 * price or aggregateRating (the school sells nothing yet) and no EducationalOrganization (that would
 * assert a school that is not authorised). Used by the SSR injector AND by the page.
 */
export function schoolHubJsonLd(
  lang: SchoolHubLang,
  baseUrl: string
): Array<Record<string, unknown>> {
  const c = COPY[lang];
  const url = `${baseUrl}${getSchoolHubPath(lang)}`;
  return [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: c.seoTitle,
      description: c.seoDescription,
      inLanguage: lang,
    },
    {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: c.faq.map(f => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: c.crumbHome, item: `${baseUrl}/${lang}/` },
        { "@type": "ListItem", position: 2, name: c.crumbHub, item: url },
      ],
    },
  ];
}
