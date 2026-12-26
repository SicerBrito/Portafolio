import type { CodigoIdioma } from '../core/idioma';
import { METODO, PERFIL, TRAYECTORIA, type Hito } from './perfil';
import { PROYECTOS, type ProyectoId } from './proyectos';

/**
 * Los textos de la portada en sus dos idiomas. El español es el original y sale de perfil.ts y
 * proyectos.ts; si cambia allá una cifra o un hecho, hay que cambiarlo también en EN.
 */
export interface TextosInicio {
  /** Página a la que apuntan los enlaces internos de la portada. */
  base: '/' | '/en';
  tituloPagina: string;
  descripcion: string;
  rol: string;
  ubicacion: string;
  /** Cada texto es una línea; entre asteriscos, las palabras subrayadas. */
  titular: string[];
  bajada: string;
  verProyectos: string;
  hablemos: string;
  enProduccion: string;
  pieRetrato: string;
  altRetrato: string;
  banda: { rotulo: string; leido: string; etapas: string[] };
  ecosistema: { rotulo: string; titulo: string; texto: string };
  mapa: {
    lista: string;
    sala: string;
    autoria: string;
    solido: string;
    base: string;
    alambre: string;
    estado: string;
    produccion: string;
    prototipo: string;
    inactivo: string;
    activa: string;
    planeada: string;
    inclinar: string;
  };
  tituloCifras: string;
  cifras: { valor: number; desde?: number; sufijo?: string; etiqueta: string; fuente: string }[];
  pulso: { rotulo: string; titulo: string; texto: string; control: string; nota: string };
  proyectos: { rotulo: string; titulo: string; texto: string; entrar: string };
  resumenes: Record<ProyectoId, { para: string; resumen: string }>;
  metodo: { rotulo: string; titulo: string; texto: string; pasos: { titulo: string; texto: string }[]; pie: string; boton: string };
  trayectoria: { rotulo: string; titulo: string; hitos: Hito[]; empleador: string };
  contacto: {
    rotulo: string;
    titulo: string;
    texto: string;
    copiar: string;
    copiado: string;
    seleccionado: string;
    servicios: string;
    idiomas: string;
  };
}

const ES: TextosInicio = {
  base: '/',
  tituloPagina: 'Sicer Brito · Desarrollador Full Stack .NET y Angular',
  descripcion:
    'Llevo software de la idea a producción y me quedo a operarlo. Pagos, facturación electrónica, WhatsApp, IA y certificados en producción, con .NET y Angular.',
  rol: PERFIL.rol,
  ubicacion: PERFIL.ubicacion,
  titular: ['Llevo software de la *idea* a *producción*.', 'Y me quedo a operarlo.'],
  bajada: PERFIL.bajada,
  verProyectos: 'Ver proyectos',
  hablemos: 'Hablemos',
  enProduccion: 'En producción hoy: AHDO y Conecta',
  pieRetrato: 'Fig. 01 · Sicer Brito · pasa el cursor',
  altRetrato: 'Retrato de Sicer Brito',
  banda: {
    rotulo: 'Del plan a la operación',
    leido: 'Idea, plan, código, producción y operación. Trabajo con',
    etapas: ['Idea', 'Plan', 'Código', 'Producción', 'Operación'],
  },
  ecosistema: {
    rotulo: 'El ecosistema',
    titulo: 'Siete sistemas, una planta',
    texto:
      'Cada nave es un sistema en el que trabajé, con sus integraciones reales. La forma dice cuánto es mío y la luz dice si está vivo. Toca una nave para entrar a su mundo.',
  },
  mapa: {
    lista: 'Sistemas del ecosistema',
    sala: 'Modo sala de control',
    autoria: 'Autoría',
    solido: 'Lo construí o soy su desarrollador principal',
    base: 'Fundé la base o tomé el relevo',
    alambre: 'Participé o lo llevé a producción',
    estado: 'Estado',
    produccion: 'En producción',
    prototipo: 'Prototipo',
    inactivo: 'No productivo',
    activa: 'Integración activa',
    planeada: 'Piloto o por conectar',
    inclinar: 'Inclinar con el celular',
  },
  tituloCifras: 'Cifras verificables',
  cifras: [
    { valor: 233, etiqueta: 'empresas cliente se forman y certifican en AHDO', fuente: 'AHDO, dic 2026' },
    { valor: 22000, sufijo: '+', etiqueta: 'mensajes de WhatsApp entregados por Conecta', fuente: 'Conecta, dic 2026' },
    { valor: 1400, sufijo: '+', etiqueta: 'pruebas automatizadas cuidan Conecta', fuente: 'repositorio, dic 2026' },
    { valor: 104, desde: 21, etiqueta: 'controllers en la API de AHDO desde que entré', fuente: 'git, dic 2026' },
  ],
  pulso: {
    rotulo: 'El pulso',
    titulo: 'Más de mil commits, mes a mes',
    texto:
      'Cada torre es un mes y cada color, un proyecto. Pasa por encima, toca o arrastra el control para ver en qué estaba trabajando.',
    control: 'Recorre los meses',
    nota: 'Commits propios en siete proyectos, sin fusiones ni repetidos. Corte: 25 de diciembre de 2026.',
  },
  proyectos: {
    rotulo: 'Proyectos',
    titulo: 'Lo que construí y lo que ayudé a construir',
    texto:
      'El código es privado y pertenece a las empresas. Lo que sí muestro es el problema, las decisiones, lo que todavía falta y lo que dice git sobre mi parte.',
    entrar: 'Entrar al mundo →',
  },
  resumenes: Object.fromEntries(
    PROYECTOS.map((p) => [p.id, { para: p.para, resumen: p.resumen }]),
  ) as TextosInicio['resumenes'],
  metodo: {
    rotulo: 'Cómo trabajo',
    titulo: 'Primero el plan, después el código',
    texto:
      'Aplico Spec-Driven Development con asistencia de IA. Cada módulo grande nace de un plan escrito y aprobado antes de la primera línea de código.',
    pasos: METODO,
    pie: 'Con la IA trabajo igual: ella propone y el plan decide. Publiqué las plantillas que uso.',
    boton: 'Plantillas en GitHub ↗',
  },
  trayectoria: {
    rotulo: 'Trayectoria',
    titulo: 'Más de dos años en producción',
    hitos: TRAYECTORIA,
    empleador: PERFIL.empleador,
  },
  contacto: {
    rotulo: 'Contacto',
    titulo: '¿Tu producto necesita a alguien que lo sostenga?',
    texto: 'Trabajo remoto desde Colombia. Escríbeme en español o en inglés; las llamadas, por ahora, en español.',
    copiar: 'Copiar correo',
    copiado: 'Correo copiado.',
    seleccionado: 'Correo seleccionado. Cópialo con Ctrl+C.',
    servicios: 'Servicios para empresas',
    idiomas: PERFIL.idiomas,
  },
};

const EN: TextosInicio = {
  base: '/en',
  tituloPagina: 'Sicer Brito · Full Stack .NET & Angular Developer',
  descripcion:
    'I take software from idea to production and stay to run it. Payments, e-invoicing, WhatsApp, AI and certificates in production, built with .NET and Angular.',
  rol: 'Development Lead · Full Stack .NET & Angular',
  ubicacion: 'Bucaramanga, Colombia · UTC−5 · Remote',
  titular: ['I take software from *idea* to *production*.', 'And I stay to run it.'],
  bajada:
    'Payments, e-invoicing, WhatsApp, AI agents and certificates: systems that several companies of one business group use every day. Some I built from scratch; others I took over and pushed further.',
  verProyectos: 'See projects',
  hablemos: 'Get in touch',
  enProduccion: 'Live today: AHDO and Conecta',
  pieRetrato: 'Fig. 01 · Sicer Brito · hover me',
  altRetrato: 'Portrait of Sicer Brito',
  banda: {
    rotulo: 'From plan to operation',
    leido: 'Idea, plan, code, production and operation. I work with',
    etapas: ['Idea', 'Plan', 'Code', 'Production', 'Operation'],
  },
  ecosistema: {
    rotulo: 'The ecosystem',
    titulo: 'Seven systems, one plant',
    texto:
      'Each building is a system I worked on, with its real integrations. Its shape tells how much of it is mine and its light tells whether it is alive. Pick one to step inside.',
  },
  mapa: {
    lista: 'Systems in the ecosystem',
    sala: 'Control room mode',
    autoria: 'Authorship',
    solido: 'I built it or I am its main developer',
    base: 'I laid the foundation or took it over',
    alambre: 'I contributed or took it to production',
    estado: 'Status',
    produccion: 'In production',
    prototipo: 'Prototype',
    inactivo: 'Not in production',
    activa: 'Active integration',
    planeada: 'Pilot or not connected yet',
    inclinar: 'Tilt with your phone',
  },
  tituloCifras: 'Verifiable figures',
  cifras: [
    { valor: 233, etiqueta: 'client companies train and certify people on AHDO', fuente: 'AHDO, Dec 2026' },
    { valor: 22000, sufijo: '+', etiqueta: 'WhatsApp messages delivered by Conecta', fuente: 'Conecta, Dec 2026' },
    { valor: 1400, sufijo: '+', etiqueta: 'automated tests guard Conecta', fuente: 'repository, Dec 2026' },
    { valor: 104, desde: 21, etiqueta: 'controllers in the AHDO API since I joined', fuente: 'git, Dec 2026' },
  ],
  pulso: {
    rotulo: 'The pulse',
    titulo: 'Over a thousand commits, month by month',
    texto:
      'Each tower is a month and each color, a project. Hover, tap or drag the slider to see what I was working on.',
    control: 'Browse the months',
    nota: 'My own commits across seven projects, without merges or duplicates. As of December 25, 2026.',
  },
  proyectos: {
    rotulo: 'Projects',
    titulo: 'What I built and what I helped build',
    texto:
      'The code is private and belongs to the companies. What I can show is the problem, the decisions, what is still missing and what git says about my part. The project pages are in Spanish; your browser can translate them.',
    entrar: 'Step inside →',
  },
  resumenes: {
    ahdo: {
      para: 'Several companies of Grupo Empresarial Prometeo',
      resumen:
        'One platform where the companies of a group train, assess, certify and invoice, each with its own brand and prices.',
    },
    conecta: {
      para: 'Five companies of Grupo Prometeo',
      resumen:
        'The group’s WhatsApp and forms channel. Five companies use it to reach patients, students and workers on their phones, talk with whoever replies and see what was delivered. An AI agent that answers is being tested.',
    },
    estudio: {
      para: 'AHDO',
      resumen:
        'The prototype of an engine that turns a document into an animated training video. Each frame is an Angular page that draws itself and gets photographed; FFmpeg joins the photos into an MP4.',
    },
    ocupasalud: {
      para: 'Ocupasalud and other clinics of the group',
      resumen:
        'The system several occupational health clinics use to see the workers sent by their employers: front desk, queue, exam rooms, certificates and invoicing. Running since 2017.',
    },
    cuality: {
      para: 'Cuality GAC S.A.S.',
      resumen: 'A system for evaluators to run workstation studies on the employees of client companies.',
    },
    prevent: {
      para: 'Prevent Group S.A.S.',
      resumen:
        'The platform of a training center for safe work at heights and in confined spaces: companies request courses, enroll their workers and every enrollment has its own required documents.',
    },
    backbone: {
      para: 'Grupo Empresarial Prometeo',
      resumen:
        'The group’s central AI service: platforms send it their users’ messages and it answers with Claude, using skills that query each company’s systems.',
    },
  },
  metodo: {
    rotulo: 'How I work',
    titulo: 'First the plan, then the code',
    texto:
      'I practice Spec-Driven Development with AI assistance. Every large module starts as a written plan, approved before the first line of code.',
    pasos: [
      { titulo: 'Technical plan', texto: 'What gets built, what changes in the database and what stays out of scope.' },
      { titulo: 'Acceptance criteria', texto: 'How we will know it is right, written before coding.' },
      { titulo: 'Reversible migration', texto: 'Every schema change ships with its way back.' },
      { titulo: 'Checklist deployment', texto: 'Nothing goes live without written steps and a rollback plan.' },
    ],
    pie: 'With AI it is the same: it proposes and the plan decides. I published the templates I use.',
    boton: 'Templates on GitHub ↗',
  },
  trayectoria: {
    rotulo: 'Experience',
    titulo: 'More than two years in production',
    hitos: [
      {
        fecha: 'Jun 2026 – today',
        titulo: 'Development Lead · AHDO',
        texto:
          'American Human Development Organization S.A.S. I lead one developer: I assign and review their work and onboard them with a six-phase plan I wrote. I still code.',
        tipo: 'trabajo',
        actual: true,
      },
      {
        fecha: 'Oct 2026 – today',
        titulo: 'Ocupasalud 2.0, as part of a team',
        texto:
          'In the new version of the system used by the group’s clinics I build the queue, transfers between sites, WhatsApp pre-registration and AI reading of medical exams. I work with tickets, branches and another developer’s review.',
        tipo: 'proyecto',
        actual: true,
      },
      {
        fecha: 'Sep 2026 – today',
        titulo: 'Conecta, from scratch',
        texto:
          'The group’s WhatsApp and forms channel: five companies use it and it has delivered more than 22,000 messages. I am now building its AI agent, which is being tested.',
        tipo: 'proyecto',
        actual: true,
      },
      {
        fecha: 'Sep 2024 – Jun 2026',
        titulo: 'Sole developer of AHDO',
        texto:
          'I built most of what is in production today: invoicing, receivables, psychometrics, practical assessments and AI.',
        tipo: 'trabajo',
      },
      {
        fecha: 'May 2024',
        titulo: 'Full Stack Developer · Ocupasalud IPS',
        texto:
          'I joined AHDO when it was a template and a base backend with no users. A mentor guided me for the first three months, and we went live together with the engineering team.',
        tipo: 'trabajo',
      },
      { fecha: 'Sep 2025', titulo: 'Modern Angular · Comfenalco · 50 h', tipo: 'formacion' },
      {
        fecha: 'Feb 2023 – Jan 2024',
        titulo: 'Technical degree in Software Programming · Campuslands · 2,080 h',
        tipo: 'formacion',
      },
    ],
    empleador: PERFIL.empleador,
  },
  contacto: {
    rotulo: 'Contact',
    titulo: 'Does your product need someone to keep it running?',
    texto: 'I work remotely from Colombia. Write to me in English or Spanish; calls, for now, in Spanish.',
    copiar: 'Copy email',
    copiado: 'Email copied.',
    seleccionado: 'Email selected. Copy it with Ctrl+C.',
    servicios: 'Services for companies (in Spanish)',
    idiomas: 'Native Spanish · English A2: I read technical documentation fluently and I am working on conversation',
  },
};

export const TEXTOS_INICIO: Record<CodigoIdioma, TextosInicio> = { es: ES, en: EN };
