/**
 * Servicios por proyecto. Cada uno sale de algo que ya está en producción: la "prueba" dice
 * dónde, y no se ofrece nada que no se haya hecho antes (mismas reglas del CV maestro).
 */
export interface Servicio {
  id: 'facturacion' | 'pagos' | 'whatsapp' | 'ia';
  /** Etiqueta corta del destino, la misma del diagrama de la portada. */
  destino: string;
  nombre: string;
  problema: string;
  entregables: string[];
  plazo: string;
  nota?: string;
  prueba: { texto: string; enlace: string; etiqueta: string };
}

export const SERVICIOS: Servicio[] = [
  {
    id: 'facturacion',
    destino: 'DIAN · Siigo',
    nombre: 'Facturación electrónica con Siigo',
    problema:
      'Tu sistema vende, pero la factura se hace a mano en otro programa. Se cuelan errores, el trabajo se hace dos veces y la cartera no cuadra.',
    entregables: [
      'Facturas emitidas ante la DIAN desde tu sistema, en un solo envío.',
      'Clientes y productos sincronizados, sin digitarlos dos veces.',
      'Registro de cada envío y su respuesta, para saber qué pasó con cada factura.',
      'Los rechazos explicados en lenguaje claro, no en códigos.',
    ],
    plazo: '2 a 4 semanas',
    nota: '¿Facturas con Alegra u otro proveedor con API? Lo revisamos en la llamada.',
    prueba: {
      texto: 'En AHDO la factura nace como borrador y se emite vía Siigo en un solo envío; la cartera sale de un libro de pagos.',
      enlace: '/proyectos/ahdo',
      etiqueta: 'Ver el caso AHDO',
    },
  },
  {
    id: 'pagos',
    destino: 'Pagos · Wompi',
    nombre: 'Pagos en línea con Wompi',
    problema:
      'Cobras por transferencia y confirmas cada pago revisando el banco. El cliente espera y alguien concilia a mano.',
    entregables: [
      'Botón o enlace de pago dentro de tu sistema.',
      'Confirmación automática cuando el pago se aprueba, sin revisar el banco.',
      'Control de pagos repetidos y de los que llegan tarde.',
      'Un reporte de qué se cobró, qué falta y qué se rechazó.',
    ],
    plazo: '1 a 3 semanas',
    prueba: {
      texto: 'En AHDO el pago aprobado activa la matrícula y le avisa al estudiante por correo, sin que nadie intervenga.',
      enlace: '/proyectos/ahdo',
      etiqueta: 'Ver el caso AHDO',
    },
  },
  {
    id: 'whatsapp',
    destino: 'WhatsApp',
    nombre: 'WhatsApp con la API oficial',
    problema:
      'Tus avisos se pierden en el correo o salen del celular de alguien. Necesitas mensajes que lleguen, a nombre de tu empresa.',
    entregables: [
      'Plantillas de mensaje aprobadas por Meta para tu número de empresa.',
      'Recordatorios y avisos automáticos que salen desde tu sistema.',
      'Envíos con tope diario y fila de espera, para que ningún mensaje se pierda en silencio.',
      'El estado de cada mensaje: enviado, entregado, leído o fallido.',
    ],
    plazo: '2 a 4 semanas',
    nota: 'Más el tiempo que tarde Meta en aprobar la cuenta y las plantillas.',
    prueba: {
      texto: 'Conecta, el canal de WhatsApp y formularios que usan varias empresas de un grupo, lo construí desde cero y lo opero en producción.',
      enlace: '/proyectos/conecta',
      etiqueta: 'Ver el caso Conecta',
    },
  },
  {
    id: 'ia',
    destino: 'IA · Claude',
    nombre: 'IA aplicada a tus documentos',
    problema:
      'Alguien de tu equipo pasa horas leyendo PDFs, copiando datos o escribiendo el mismo informe con otras palabras.',
    entregables: [
      'Lectura de PDFs y formularios, con los datos guardados en tu base.',
      'Informes que redacta la IA y revisa una persona antes de salir.',
      'El costo por documento medido desde el primer día.',
      'Reintentos y fila de espera para cuando la IA no responde.',
    ],
    plazo: '2 a 4 semanas',
    prueba: {
      texto: 'En AHDO la IA genera el informe de una prueba psicológica y un profesional lo revisa antes de entregarlo.',
      enlace: '/proyectos/ahdo',
      etiqueta: 'Ver el caso AHDO',
    },
  },
];

export const PARA_QUIEN = [
  {
    titulo: 'Casas de software y agencias',
    texto:
      'Te falta alguien que ya haya pasado por la DIAN o por Meta. Trabajo en tu repositorio, con tus reglas, y te dejo la documentación.',
  },
  {
    titulo: 'Empresas con sistema propio',
    texto: 'Tienes un software hecho a la medida y cobrar, facturar o avisar sigue siendo trabajo manual.',
  },
  {
    titulo: 'Implementadores y contadores',
    texto: 'Tus clientes te piden conectar su sistema con Siigo y programar no es tu oficio.',
  },
];

export const PROCESO = [
  { titulo: 'Llamada de 30 minutos', texto: 'Me cuentas el caso y miro tu sistema. En español y sin costo.' },
  {
    titulo: 'Propuesta escrita',
    texto: 'Qué se construye, qué queda fuera, cómo se comprueba que quedó bien, el plazo y un precio cerrado.',
  },
  { titulo: 'Entregas semanales', texto: 'Avances que pruebas en tu ambiente de pruebas, no un mes de silencio.' },
  { titulo: 'Paso a producción', texto: 'Con lista de pasos y un plan para devolverse si algo falla.' },
  { titulo: 'Garantía de 30 días', texto: 'Si algo de lo acordado falla, lo corrijo sin costo. El soporte después es opcional.' },
];

export const CONDICIONES = [
  { termino: 'Precio', texto: 'Cerrado y por escrito antes de empezar. Sin horas abiertas.' },
  { termino: 'Código', texto: 'Es tuyo cuando se paga. Queda en tu repositorio, con su documentación.' },
  {
    termino: 'Accesos',
    texto: 'Trabajo con credenciales de pruebas. Las de producción las configuras tú o viajan por un canal seguro, nunca por chat.',
  },
  {
    termino: 'Horario',
    texto: 'Respondo por escrito en menos de un día hábil. Las reuniones, al final de la tarde o el fin de semana.',
  },
  { termino: 'Idioma', texto: 'Español. La documentación puede ir en inglés si tu equipo la necesita.' },
];

export const DATOS_CONTACTO = [
  'Qué sistema tienes y en qué está hecho.',
  'Qué quieres conectar: facturación, pagos, WhatsApp o IA.',
  'Cuántas facturas, pagos o mensajes manejas al mes.',
  'Para cuándo lo necesitas.',
];
