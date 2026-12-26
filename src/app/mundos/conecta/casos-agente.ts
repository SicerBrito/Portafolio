/** Casos de ejemplo del agente. Empresa, precios y personas son FICTICIOS y la página lo dice. */
export interface CasoAgente {
  boton: string;
  mensaje: string;
  /** Tres pasos: qué entendió, qué dice la guía y qué decide. */
  pasos: [string, string, string];
  decision: 'contesta' | 'pregunta' | 'pasa';
  respuesta: string;
}

export const ETIQUETA_DECISION: Record<CasoAgente['decision'], string> = {
  contesta: 'Contesta',
  pregunta: 'Pregunta antes de contestar',
  pasa: 'Se lo pasa a una persona',
};

export const CASOS_AGENTE: CasoAgente[] = [
  {
    boton: 'Pregunta un precio',
    mensaje: 'Hola, ¿cuánto vale el curso de primeros auxilios?',
    pasos: [
      'Quiere el precio de un curso.',
      'La guía lo tiene: $ 80.000, virtual, con certificado.',
      'El dato está escrito, así que lo da tal cual.',
    ],
    decision: 'contesta',
    respuesta:
      '¡Hola! Soy el asistente virtual. El curso de primeros auxilios vale $ 80.000, es virtual e incluye el certificado. ¿Te paso el enlace para inscribirte?',
  },
  {
    boton: 'Algo ambiguo',
    mensaje: '¿Y el de alturas para cuándo está?',
    pasos: [
      'Habla de un curso de alturas y de una fecha.',
      'La guía tiene dos: el básico y el de reentrenamiento.',
      'Falta un dato. Adivinar sería peor que preguntar.',
    ],
    decision: 'pregunta',
    respuesta: 'Tenemos dos cursos de alturas: el básico y el de reentrenamiento. ¿Cuál de los dos necesitas?',
  },
  {
    boton: 'Una duda de salud',
    mensaje: 'En mi examen salió alta la presión, ¿es grave?',
    pasos: [
      'Pide una opinión sobre un resultado médico.',
      'La regla manda sobre la guía: de salud no opina.',
      'Lo pasa a una persona y se lo dice al paciente.',
    ],
    decision: 'pasa',
    respuesta:
      'Entiendo que te preocupe. Sobre resultados médicos no te puedo orientar yo: ya le avisé a una persona del equipo para que te escriba. Si te sientes mal ahora, busca atención de urgencias.',
  },
  {
    boton: 'Lo que nadie escribió',
    mensaje: '¿Me hacen descuento si llevo a 20 trabajadores?',
    pasos: [
      'Pregunta por un descuento para un grupo.',
      'La guía no dice nada de descuentos por cantidad.',
      'No inventa una cifra. Lo pasa con el resumen hecho.',
    ],
    decision: 'pasa',
    respuesta:
      'Para un grupo de 20 personas te atiende un asesor: ya le pasé tu mensaje con el número de trabajadores, para que no tengas que repetirlo.',
  },
];
