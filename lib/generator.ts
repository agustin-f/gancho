import "server-only";

/**
 * GENERADOR DE PROPUESTAS (versión demo, con plantillas).
 *
 * Es el ÚNICO archivo que sabe cómo se escribe una propuesta. El resto de la
 * app solo llama a generateProposal() y recibe { title, hook, understanding,
 * solution, closing }. Para usar una IA real, se reemplaza el contenido de
 * esta función y nada más.
 *
 * Cómo arma el texto:
 * 1. Detecta el TIPO DE SERVICIO (video, web, UX/UI, branding, redes, desarrollo)
 *    por puntaje de palabras clave. Si no hay un ganador claro, usa un perfil
 *    neutro en vez de adivinar.
 * 2. Los 4 párrafos salen del MISMO perfil de servicio (verbo, beneficio,
 *    etapas, entregables, plazo, preguntas): no se pueden mezclar servicios.
 * 3. Detecta problemas y objetivos del cliente y los PARAFRASEA con frases
 *    propias (nunca copia texto del cliente entre comillas).
 * 4. Elige al azar entre varias versiones de cada párrafo, según el tono.
 * 5. Nunca incluye enlaces ni datos de contacto.
 */

export type Tone = "profesional" | "cercano" | "directo";

export type GenerationInput = {
  description: string;
  clientName: string;
  budget: string;
  tone: Tone;
};

export type GeneratedProposal = {
  title: string;
  hook: string;
  understanding: string;
  solution: string;
  closing: string;
};

export async function generateProposal(input: GenerationInput): Promise<GeneratedProposal> {
  // Simula el tiempo de respuesta de una IA
  await new Promise((resolve) => setTimeout(resolve, 900 + Math.random() * 700));

  const ctx = analyze(input);
  const t = TEMPLATES[input.tone];
  return {
    title: ctx.title,
    hook: finish(pick(t.hook)(ctx)),
    understanding: finish(pick(t.understanding)(ctx)),
    solution: finish(pick(t.solution)(ctx)),
    closing: finish(pick(t.closing)(ctx)),
  };
}

// ---------------------------------------------------------------------------
// 1. Perfiles de servicio
// ---------------------------------------------------------------------------

type ServiceKey = "video" | "web" | "uxui" | "branding" | "social" | "dev" | "neutral";

/** Datos mínimos que necesitan los perfiles para armar su verbo */
type Base = { redesign: boolean; topic: string | null; normalized: string };

type Service = {
  key: ServiceKey;
  /** Título base de la propuesta: "Edición de videos" */
  title: (c: Base) => string;
  /** Sustantivo de la tarea, para frases como "dedicarle tiempo a la edición" */
  task: string;
  /** Qué hago, en infinitivo: "editar tus videos" */
  verb: (c: Base) => string;
  /** Qué gana el cliente */
  benefit: string;
  /** A quién le habla el cliente, si no lo dice */
  audience: string;
  /** Qué asumimos que necesita si no detectamos ningún problema */
  defaultNeed: string;
  /** Tres etapas, en infinitivo */
  steps: [string, string, string];
  deliverables: string;
  timeline: string;
  questions: string[];
};

const SERVICES: Record<ServiceKey, Service> = {
  video: {
    key: "video",
    title: () => "Edición de videos",
    task: "la edición",
    verb: () => "editar tus videos",
    benefit: "videos con ritmo que retengan a la gente hasta el final",
    audience: "tu audiencia",
    defaultNeed: "necesitás videos con terminación profesional sin tener que editarlos vos",
    steps: [
      "ordenar el material y definir juntos el estilo de edición",
      "editar con cortes, color y sonido cuidados",
      "entregar cada pieza en los formatos que uses (horizontal, vertical, con subtítulos)",
    ],
    deliverables: "los videos editados y listos para publicar",
    timeline: "con entregas semanales",
    questions: [
      "¿Para qué plataformas son los videos y cuántos necesitás por mes?",
      "¿El material ya está grabado o hay que coordinar la grabación?",
      "¿Tenés algún video de referencia con el estilo que buscás?",
    ],
  },
  web: {
    key: "web",
    title: (c) =>
      /tienda online|e-?commerce|shopify|carrito/.test(c.normalized)
        ? "Tienda online"
        : /landing/.test(c.normalized)
          ? "Landing"
          : c.redesign
            ? "Rediseño de sitio web"
            : "Sitio web",
    task: "el sitio",
    verb: (c) =>
      /tienda online|e-?commerce|shopify|carrito/.test(c.normalized)
        ? `${c.redesign ? "rediseñar" : "armar"} tu tienda online`
        : /landing/.test(c.normalized)
          ? `${c.redesign ? "rediseñar" : "diseñar y armar"} tu landing`
          : `${c.redesign ? "rediseñar" : "diseñar y armar"} tu sitio web`,
    benefit: "un sitio claro que convierta visitas en contactos",
    audience: "tus visitantes",
    defaultNeed: "necesitás un sitio que te represente bien y te traiga clientes",
    steps: [
      "definir la estructura y los contenidos clave",
      "diseñar las páginas pensando primero en el celular",
      "armar el sitio, optimizarlo y dejarlo fácil de actualizar",
    ],
    deliverables: "el sitio publicado, adaptado a celulares y con lo necesario para que lo administres",
    timeline: "en 3 a 4 semanas",
    questions: [
      "¿Ya tenés dominio y textos, o los armamos juntos?",
      "¿Qué querés que haga una persona apenas entra al sitio?",
      "¿Lo vas a actualizar vos después de la entrega?",
    ],
  },
  uxui: {
    key: "uxui",
    title: (c) => `${c.redesign ? "Rediseño" : "Diseño"} de ${c.topic ? `app de ${c.topic}` : "experiencia UX/UI"}`,
    task: "el diseño",
    verb: (c) =>
      `${c.redesign ? "rediseñar" : "diseñar"} la experiencia de ${c.topic ? `la app de ${c.topic}` : "tu producto"}`,
    benefit: "un flujo simple que la gente complete sin ayuda",
    audience: "tus usuarios",
    defaultNeed: "querés que el producto sea más fácil de usar",
    steps: [
      "auditar el flujo actual e identificar dónde se traba la gente",
      "prototipar en Figma las pantallas clave",
      "validar con usuarios reales y ajustar antes de desarrollar",
    ],
    deliverables: "el diseño final, un prototipo navegable y una guía de componentes",
    timeline: "en 3 semanas",
    questions: [
      "¿Tenés datos de en qué pantalla se traba la gente hoy?",
      "¿Hay alguna métrica que ya estén midiendo y quieras mejorar?",
      "¿Quién toma las decisiones de diseño de tu lado?",
    ],
  },
  branding: {
    key: "branding",
    title: (c) => (c.redesign ? "Renovación de marca" : "Identidad de marca"),
    task: "la marca",
    verb: (c) => (c.redesign ? "renovar tu identidad de marca" : "crear tu identidad de marca"),
    benefit: "una marca coherente que se reconozca a primera vista",
    audience: "tus clientes",
    defaultNeed: "buscás una identidad que refleje lo que hacés",
    steps: [
      "entender a quién le hablás y cómo querés que te perciban",
      "explorar conceptos de logo, color y tipografía",
      "cerrar la identidad y armar un manual de uso",
    ],
    deliverables: "el logo en todas sus versiones, la paleta, las tipografías y el manual de marca",
    timeline: "en 2 a 3 semanas",
    questions: [
      "¿Hay marcas que te gusten como referencia?",
      "¿La marca ya existe o arrancamos de cero?",
      "¿Dónde se va a usar más: en digital, en el local, en packaging?",
    ],
  },
  social: {
    key: "social",
    title: () => "Gestión de redes sociales",
    task: "las redes",
    verb: () => "ocuparme de tus redes sociales",
    benefit: "contenido constante que conecte con tu audiencia",
    audience: "tus seguidores",
    defaultNeed: "necesitás presencia constante en redes sin tener que ocuparte vos",
    steps: [
      "analizar tus cuentas y a tu audiencia",
      "armar un calendario de contenidos con temas claros",
      "diseñar y publicar las piezas, y medir qué funciona",
    ],
    deliverables: "un calendario mensual, las piezas diseñadas y un reporte de resultados",
    timeline: "mes a mes",
    questions: [
      "¿Qué redes son prioridad para vos?",
      "¿Tenés fotos o material propio, o hay que producirlo?",
      "¿Qué resultado te gustaría ver en tres meses?",
    ],
  },
  dev: {
    key: "dev",
    title: (c) => (c.topic ? `Desarrollo de app de ${c.topic}` : "Desarrollo a medida"),
    task: "la parte técnica",
    verb: (c) => `desarrollar ${c.topic ? `la app de ${c.topic}` : "la solución que necesitás"}`,
    benefit: "una solución estable y fácil de mantener",
    audience: "tus usuarios",
    defaultNeed: "necesitás una solución técnica confiable",
    steps: [
      "revisar los requisitos y lo que ya existe",
      "desarrollar por etapas con entregas que puedas probar",
      "testear, documentar y dejarlo funcionando en producción",
    ],
    deliverables: "el código documentado y funcionando en producción",
    timeline: "con entregas parciales cada semana",
    questions: [
      "¿Con qué tecnologías está hecho hoy, si ya existe algo?",
      "¿Hay documentación o acceso al repositorio?",
      "¿Qué parte es la más urgente?",
    ],
  },
  neutral: {
    key: "neutral",
    title: () => "",
    task: "este proyecto",
    verb: () => "llevar adelante tu proyecto",
    benefit: "un resultado concreto, con plazos y entregables claros",
    audience: "tus clientes",
    defaultNeed: "buscás a alguien que se ocupe del proyecto de punta a punta",
    steps: [
      "entender a fondo qué necesitás y qué resultado esperás",
      "proponerte un plan con etapas y entregables claros",
      "ejecutarlo con revisiones en cada etapa",
    ],
    deliverables: "todo lo acordado, revisado con vos en cada etapa",
    timeline: "en los plazos que acordemos",
    questions: [
      "¿Cuál es el resultado que te haría decir que salió bien?",
      "¿Hay una fecha límite?",
      "¿Qué intentaron antes y por qué no funcionó?",
    ],
  },
};

// Palabras clave por servicio, con peso. Se buscan sobre el texto sin tildes.
const SIGNALS: Record<Exclude<ServiceKey, "neutral">, [RegExp, number][]> = {
  video: [
    [/edicion de videos?|editar (?:mis |los |nuestros )?(?:videos?|clips|reels)|editor de videos?|montaje|postproduccion/, 3],
    [/\bvideos?\b|\breels?\b|youtube|\bclips?\b|subtitul|motion graphics|\bvlogs?\b/, 1],
  ],
  web: [
    [/sitio web|pagina web|landing|wordpress|webflow|shopify|tienda online|e-?commerce/, 3],
    [/\bweb\b|dominio|hosting|responsive|carrito|pedidos|vender online/, 1],
  ],
  uxui: [
    [/\bux\b|\bui\b|usabilidad|experiencia de usuario|wireframe|prototip/, 2],
    [/\bapp\b|aplicacion|figma|interfaz|\bflujos?\b|pantallas?/, 1],
  ],
  branding: [
    [/\blogos?\b|logotipo|branding|identidad (?:visual|de marca|corporativa)|manual de marca|naming/, 3],
    [/\bmarca\b|paleta|tipografia/, 1],
  ],
  social: [
    [/redes sociales|community manager|instagram|contenido para redes|social media/, 3],
    [/\bposts?\b|publicaciones|\bfeed\b|historias|linkedin|facebook|engagement|seguidores/, 1],
  ],
  dev: [
    [/desarroll(?:ar|ador)|programador|programar|backend|frontend|\bapi\b|base de datos|integracion/, 2],
    [/react|node|python|\bphp\b|\bbugs?\b|codigo|software|automatizar|script/, 1],
  ],
};

function detectService(normalized: string): Service {
  const scores = (Object.keys(SIGNALS) as Exclude<ServiceKey, "neutral">[])
    .map((key) => ({
      key,
      score: SIGNALS[key].reduce(
        (sum, [re, weight]) => sum + weight * (normalized.match(new RegExp(re.source, "g"))?.length ?? 0),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score);

  const [first, second] = scores;
  // Sin un ganador claro (poco puntaje o empate), no adivinamos.
  if (first.score < 2 || first.score === second.score) return SERVICES.neutral;
  return SERVICES[first.key];
}

// ---------------------------------------------------------------------------
// 2. Problemas y objetivos: se detectan y se cuentan con frases PROPIAS
// ---------------------------------------------------------------------------

/** Cada problema detectado se parafrasea. `a` = la audiencia ("los socios") */
const PROBLEMS: [RegExp, (a: string, task: string) => string][] = [
  // Ordenados de más específico a más general: el primero que aparece encabeza el gancho
  [/material grabado|horas de material|grabaciones|ya grabad/, () => "hay material grabado que todavía no se convierte en contenido publicado"],
  [/no (?:nos )?llegan (?:consultas|clientes)|pocas consultas|no (?:recibimos|tenemos) consultas|no nos contactan/, () => "hoy no están llegando consultas de clientes nuevos"],
  [/no se ve bien en (?:el )?celular|no es responsive|no se adapta/, () => "el sitio actual no funciona bien en celulares, que es desde donde entra la mayoría"],
  [/abandon|se van |pierd|no terminan|se caen/, (a) => `${a} se están quedando en el camino antes de completar lo que vinieron a hacer`],
  [/(?:muchas|demasiadas) consultas|consultas por whatsapp|responder (?:consultas|mensajes)|whatsapp/, () => "el equipo pierde tiempo respondiendo a mano dudas que se podrían resolver solas"],
  [/no vend|pocas ventas|vendemos poco|conversion|no compran/, () => "las visitas no se están convirtiendo en ventas"],
  [/\blent[oa]s?\b|tarda|demora/, () => "el proceso hoy es más lento de lo que debería"],
  [/confus|dificil|complicad|no entienden/, (a) => `a ${a} les cuesta entender cómo funciona`],
  [/desactualizad|\bviej[oa]s?\b|antigu|anticuad|no nos representa/, () => "la imagen actual quedó desactualizada y no refleja lo que hacen hoy"],
  [/alcance|engagement|nadie ve|no crece|pocos seguidores|no llega|publicamos poco/, () => "el contenido no está llegando a la gente que debería"],
  [/pedidos|\bstock\b|a mano|manualmente/, () => "buena parte del trabajo se sigue haciendo a mano"],
  [/no tengo tiempo|no tenemos tiempo|falta de tiempo|delegar/, (_a, task) => `no tenés tiempo para dedicarle a ${task} todo lo que necesita`],
];

const GOALS: [RegExp, string][] = [
  [/prototip|validar/, "validar las decisiones antes de invertir en desarrollo"],
  [/simple|simplific|facil|rapid/, "que todo sea más simple para quien lo usa"],
  [/vender|ventas|convertir/, "vender más"],
  [/profesional|moderniz|renovar|actualizar|nueva imagen/, "transmitir una imagen más actual y profesional"],
  [/seguidores|crecer|comunidad|alcance|engagement/, "hacer crecer tu comunidad"],
  [/lanz/, "llegar bien preparados al lanzamiento"],
  [/\babre\b|apertura|inaugur/, "llegar con todo listo a la apertura"],
  [/automatiz|ahorrar tiempo/, "dejar de hacer a mano tareas que se pueden automatizar"],
  [/constan|frecuencia|semanal|por semana|por mes|mensual/, "publicar con constancia"],
];

const AUDIENCES = [
  "socios", "clientes", "usuarios", "alumnos", "pacientes", "seguidores",
  "compradores", "visitantes", "huespedes", "suscriptores", "estudiantes",
];

// ---------------------------------------------------------------------------
// 3. Análisis de la descripción
// ---------------------------------------------------------------------------

type Context = {
  title: string;
  /** "Laura, " o "" */
  greet: string;
  client: string | null;
  service: Service;
  /** "editar tus videos" */
  verb: string;
  problems: string[];
  goal: string | null;
  budget: string | null;
};

function normalize(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ");
}

function analyze({ description, clientName, budget }: GenerationInput): Context {
  const text = description.replace(/\s+/g, " ").trim();
  const normalized = normalize(text);

  const service = detectService(normalized);
  const redesign = /redisen|renovar|actualizar/.test(normalized);
  // "app de reservas" → "reservas" (para UX/UI y desarrollo)
  const topic = normalized.match(/\b(?:app|aplicacion|plataforma|sistema)\s+(?:de|para)\s+([a-z]{4,})/)?.[1] ?? null;

  const audienceWord = AUDIENCES.find((w) => new RegExp(`\\b${w}\\b`).test(normalized));
  const audience = audienceWord
    ? `los ${audienceWord === "huespedes" ? "huéspedes" : audienceWord}`
    : service.audience;

  const problems = PROBLEMS.filter(([re]) => re.test(normalized))
    .map(([, phrase]) => phrase(audience, service.task))
    .slice(0, 2);
  const goal = GOALS.find(([re]) => re.test(normalized))?.[1] ?? null;
  const client = clientName.trim() || null;

  return {
    title: makeTitle(text, service.title({ redesign, topic, normalized })),
    greet: client ? `${client}, ` : "",
    client,
    service,
    verb: service.verb({ redesign, topic, normalized }),
    problems,
    goal,
    budget: budget.trim() || null,
  };
}

/**
 * Título: el servicio + para quién, si se detecta.
 * "Página web para mi estudio de arquitectura" → "Sitio web para estudio de arquitectura".
 * Sin servicio claro, usa la primera oración del cliente sin el "Busco/Necesito".
 */
const NOT_A_SUBJECT = /^(?:disenador|disenadora|editor|editora|desarrollador|programador|persona|freelancer?|profesional|community|proyecto|pagina|sitio|app|tienda|logo|marca|video|videos)$/;

function makeTitle(text: string, serviceTitle: string) {
  const subject = text.match(
    /\b(?:para|de|somos)\s+(?:mi|mis|nuestro|nuestra|nuestros|nuestras|un|una)\s+([a-záéíóúñü]+(?:\s+de\s+[a-záéíóúñüA-Z][\wáéíóúñü]*)?)/i,
  )?.[1];
  const subjectOk = subject && !NOT_A_SUBJECT.test(normalize(subject.split(" ")[0]));

  if (serviceTitle) return subjectOk ? `${serviceTitle} para ${subject}` : serviceTitle;

  const first = (text.split(/(?<=[.!?])\s+/)[0] ?? text).replace(/[.!?]+$/, "");
  const cleaned = first
    .replace(/^(hola[,!]?\s*)/i, "")
    .replace(/^(buscamos|necesitamos|queremos|se busca|busco|necesito|quiero)\s+/i, "")
    .trim();
  const max = 60;
  const title = cleaned.length > max ? cleaned.slice(0, max).replace(/\s+\S*$/, "") + "…" : cleaned;
  return title ? title.charAt(0).toUpperCase() + title.slice(1) : "Propuesta";
}

function pick<T>(options: T[]): T {
  return options[Math.floor(Math.random() * options.length)];
}

/** Mayúscula inicial y espacios prolijos */
function finish(text: string) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Uno o dos problemas en una sola oración: "a, y además b" */
const situation = (c: Context) => (c.problems.length ? c.problems.join(", y además ") : c.service.defaultNeed);
const price = (c: Context, lead = ", por") => (c.budget ? `${lead} ${c.budget}` : "");
const question = (c: Context) => pick(c.service.questions);

// ---------------------------------------------------------------------------
// 4. Plantillas: 3 tonos × 4 párrafos × 3 versiones
//    Regla del gancho: arranca por el problema o por el proyecto, nunca con
//    frases genéricas ("leí tu descripción", "qué buen proyecto"…).
// ---------------------------------------------------------------------------

type Template = (c: Context) => string;
type ToneTemplates = Record<"hook" | "understanding" | "solution" | "closing", Template[]>;

const TEMPLATES: Record<Tone, ToneTemplates> = {
  profesional: {
    hook: [
      (c) =>
        c.problems.length
          ? `${c.greet}${c.problems[0]}. Puedo ${c.verb} para resolverlo, con ${c.service.benefit}.`
          : `${c.greet}para ${c.goal ?? "que este proyecto funcione"} hace falta ${c.service.benefit}. Puedo ${c.verb} con ese objetivo.`,
      (c) => `${c.greet}${c.verb} con foco en ${c.goal ?? c.service.benefit} es exactamente el tipo de trabajo que hago.`,
      (c) =>
        c.problems.length
          ? `${c.greet}si ${c.problems[0]}, el costo se nota todos los días. Mi propuesta es ${c.verb} empezando justo por ese punto.`
          : `${c.greet}tu proyecto necesita ${c.service.benefit}, y puedo ${c.verb} para lograrlo.`,
    ],
    understanding: [
      (c) => `Entiendo que ${situation(c)}${c.goal && c.problems.length < 2 ? `, y que el objetivo es ${c.goal}` : ""}. ${question(c)}`,
      (c) =>
        `Por lo que contás, la prioridad es ${c.goal ?? c.service.benefit}${c.problems.length ? `, sobre todo porque hoy ${c.problems[0]}` : ""}. ${question(c)}`,
      (c) => `Si entendí bien, ${situation(c)}. Para afinar el alcance: ${question(c)}`,
    ],
    solution: [
      (c) => {
        const [a, b, d] = c.service.steps;
        return `Propongo trabajar en tres etapas: ${a}, ${b} y ${d}. Entrego ${c.service.deliverables} ${c.service.timeline}${price(c)}.`;
      },
      (c) => {
        const [a, b, d] = c.service.steps;
        return `Mi forma de trabajar: primero, ${a}; después, ${b}; por último, ${d}. El resultado: ${c.service.deliverables}${price(c)}.`;
      },
      (c) => {
        const [a, b, d] = c.service.steps;
        return `Arrancaría por ${a}, para después ${b} y ${d}. Todo ${c.service.timeline}${price(c, " y por")}.`;
      },
    ],
    closing: [
      () => `Si te parece, seguimos conversando por acá y ajustamos el alcance juntos. En mi perfil vas a encontrar proyectos similares.`,
      () => `Quedo atento a tus comentarios para definir los próximos pasos por este mismo chat.`,
      (c) => `Si querés, te comparto por acá un plan de trabajo más detallado${c.client ? `, ${c.client}` : ""}, así evaluás si encaja con lo que necesitás.`,
    ],
  },

  cercano: {
    hook: [
      (c) =>
        c.problems.length
          ? `${c.greet}${c.problems[0]}, ¡y eso tiene arreglo! Me encantaría ${c.verb} para que deje de pasar.`
          : `${c.greet}me encantaría ${c.verb}: lograr ${c.service.benefit} es justo lo que más disfruto.`,
      (c) => `${c.greet}${c.verb} es lo mío, y ya me imagino cómo hacerlo para que logres ${c.goal ?? c.service.benefit}.`,
      (c) =>
        c.problems.length
          ? `${c.greet}sé lo frustrante que es cuando ${c.problems[0]}. Te propongo ${c.verb} para darle una vuelta.`
          : `${c.greet}te propongo algo concreto: ${c.verb} para que tengas ${c.service.benefit}.`,
    ],
    understanding: [
      (c) => `Por lo que me contás, ${situation(c)}${c.goal && c.problems.length < 2 ? `, y la idea es ${c.goal}` : ""}. ${question(c)}`,
      (c) => `Me parece que lo más importante para vos es ${c.goal ?? c.service.benefit}. ${question(c)}`,
      (c) => `Si te entendí bien, ${situation(c)}. Contame un poco más: ${question(c)}`,
    ],
    solution: [
      (c) => {
        const [a, b, d] = c.service.steps;
        return `Te propongo ir de a pasos: ${a}, ${b} y ${d}, siempre con tu feedback. Al final te llevás ${c.service.deliverables}${price(c)}.`;
      },
      (c) => {
        const [a, b, d] = c.service.steps;
        return `La idea sería ${a}, después ${b} y para cerrar, ${d}. ${cap(c.service.timeline)}${price(c, ", todo por")}.`;
      },
      (c) => {
        const [a, b, d] = c.service.steps;
        return `Lo encararía así: ${a}; con eso claro, ${b}; y para terminar, ${d}. Te llevás ${c.service.deliverables}${price(c)}.`;
      },
    ],
    closing: [
      () => `¿Te parece si seguimos charlando por acá? Me encantaría saber más y ajustar la propuesta a lo que necesitás.`,
      () => `Cualquier duda, escribime por este chat y lo vemos juntos. ¡Gracias por leerme!`,
      (c) => `${c.client ? `${c.client}, si` : "Si"} te copa la idea, seguimos por acá y armamos el plan a tu medida.`,
    ],
  },

  directo: {
    hook: [
      (c) =>
        c.problems.length
          ? `${c.greet}${c.problems[0]}. Lo resuelvo: puedo ${c.verb}.`
          : `${c.greet}puedo ${c.verb} y entregarte ${c.service.benefit}.`,
      (c) => `${c.greet}${c.verb}: es exactamente lo que hago.`,
      (c) => `${c.greet}${c.service.benefit}: eso es lo que te entrego si me encargás ${c.verb}.`,
    ],
    understanding: [
      (c) => `Situación: ${situation(c)}. ${question(c)}`,
      (c) => `Objetivo: ${c.goal ?? c.service.benefit}. ${question(c)}`,
      (c) => `Entiendo que ${c.problems[0] ?? c.service.defaultNeed}. ${question(c)}`,
    ],
    solution: [
      (c) => {
        const [a, b, d] = c.service.steps;
        return `Plan: 1) ${cap(a)}. 2) ${cap(b)}. 3) ${cap(d)}. Entrega ${c.service.timeline}${price(c, ". Total:")}.`;
      },
      (c) => `Entregables: ${c.service.deliverables}. Plazo: ${c.service.timeline}${price(c, ". Presupuesto:")}.`,
      (c) => {
        const [a, b, d] = c.service.steps;
        return `${cap(a)}, ${b} y ${d}. ${cap(c.service.timeline)}${price(c)}.`;
      },
    ],
    closing: [
      () => `Si te sirve, seguimos por acá y arranco cuando me confirmes.`,
      () => `Quedo atento por este chat para definir el alcance.`,
      () => `¿Avanzamos? Respondeme por acá y coordinamos.`,
    ],
  },
};
