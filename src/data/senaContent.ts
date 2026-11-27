import type { CompetencyKey } from '../types/session.ts';

export interface SymbolElement {
  id: 'escudo' | 'bandera' | 'logosimbolo';
  title: string;
  subtitle: string;
  summary: string;
  parts: Array<{
    name: string;
    meaning: string;
  }>;
}

export interface IdentityPillar {
  id: string;
  title: string;
  tagline: string;
  description: string;
}

export interface SenaValue {
  name: string;
  meaning: string;
  practiceExample: string;
}

export interface SimulatorOption {
  label: string;
  isCorrect: boolean;
  normativeImpact: string;
  pedagogicalReflection: string;
}

export type RegulationChapterId = 'cap1' | 'cap2' | 'cap3' | 'cap4' | 'cap5';

export interface RegulationChapter {
  id: RegulationChapterId;
  shortLabel: string;
  title: string;
  articles: string;
  objective: string;
}

export interface SimulatorCase {
  id: string;
  chapterId: RegulationChapterId;
  chapterTitle: string;
  topic: string;
  articleRef: string;
  title: string;
  context: string;
  characters: string[];
  problem: string;
  question: string;
  options: SimulatorOption[];
  actionRecommendation: string;
}

export interface LiveDilemma {
  id: string;
  axis: string;
  articleRef: string;
  title: string;
  context: string;
  question: string;
  options: string[];
  recommendedIndex: number;
  institutionalCriterion: string;
  debatePrompt: string;
}

export interface QuizQuestion {
  id: string;
  competency: CompetencyKey;
  competencyLabel: string;
  articleRef: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  improvementRecommendation: string;
}

export const SENA_IDENTITY_PILLARS: IdentityPillar[] = [
  {
    id: 'mision',
    title: 'Misión Institucional',
    tagline: 'Desarrollo social y técnico para Colombia',
    description:
      'El SENA está encargado de cumplir la función que corresponde al Estado de invertir en el desarrollo social y técnico de los trabajadores colombianos, ofreciendo y ejecutando la formación profesional integral, para la incorporación y el desarrollo de las personas en actividades productivas que contribuyan al desarrollo social, económico y tecnológico del país.',
  },
  {
    id: 'vision',
    title: 'Visión y Proyección',
    tagline: 'Referente nacional en formación, empleo y emprendimiento',
    description:
      'Consolidarse como una entidad referente de formación profesional integral para el trabajo, aportando a la empleabilidad, la economía popular, la transición energética y el cierre de brechas tecnológicas en todas las regiones del país.',
  },
  {
    id: 'fpi',
    title: 'Formación Profesional Integral (FPI)',
    tagline: 'Saber, Saber Hacer y Saber Ser',
    description:
      'Proceso educativo teórico-práctico de carácter integral que articula conocimientos científicos y tecnológicos (Saber), habilidades procedimentales en ambientes reales (Saber Hacer) y competencias éticas, ciudadanas y socioemocionales (Saber Ser).',
  },
  {
    id: 'origen',
    title: 'Origen e Historia',
    tagline: 'Fundado el 21 de junio de 1957',
    description:
      'Creado mediante el Decreto 118 de 1957 bajo el liderazgo de Rodolfo Martínez Tono, con la convicción tripartita entre Estado, empleadores y trabajadores de brindar formación gratuita y pertinente para transformar proyectos de vida.',
  },
];

export const SENA_SYMBOLS: SymbolElement[] = [
  {
    id: 'escudo',
    title: 'Escudo del SENA',
    subtitle: 'Representación de los tres sectores económicos',
    summary:
      'El escudo refleja los pilares productivos que sostienen la economía nacional y en los cuales el SENA forma talento humano calificado.',
    parts: [
      {
        name: 'El Piñón',
        meaning: 'Representa el sector de la industria y la transformación tecnológica.',
      },
      {
        name: 'El Caduceo',
        meaning: 'Simboliza el sector de comercio, logística, administración y servicios.',
      },
      {
        name: 'El Ramo de Café',
        meaning: 'Representa el sector primario, agropecuario y extractivo del país.',
      },
    ],
  },
  {
    id: 'bandera',
    title: 'Bandera Institucional',
    subtitle: 'Paz, tranquilidad y libertad formativa',
    summary:
      'La bandera del SENA es de color blanco y lleva en el centro el escudo institucional. El blanco simboliza la paz, la armonía y la transparencia en el servicio público.',
    parts: [
      {
        name: 'Fondo Blanco',
        meaning: 'Expresa paz, serenidad, convivencia ciudadana y honestidad en la formación.',
      },
      {
        name: 'Escudo Central',
        meaning: 'Integra el compromiso productivo de los tres sectores económicos bajo una sola institución.',
      },
    ],
  },
  {
    id: 'logosimbolo',
    title: 'Logosímbolo',
    subtitle: 'El aprendiz trazando su propio horizonte',
    summary:
      'Muestra los caminos que conducen hacia el horizonte, integrados con la figura humana y el nombre SENA, recordando que el aprendiz es protagonista activo de su proyecto de vida.',
    parts: [
      {
        name: 'Caminos Convergentes',
        meaning: 'Representan la responsabilidad del aprendiz de construir su propia ruta hacia el futuro.',
      },
      {
        name: 'Figura Humana Central',
        meaning: 'Sitúa a la persona en el centro de la Formación Profesional Integral, por encima de la máquina o el proceso.',
      },
    ],
  },
];

export const SENA_VALUES: SenaValue[] = [
  {
    name: 'Honestidad',
    meaning: 'Actuar siempre con fundamento en la verdad, cumpliendo los deberes con transparencia y rectitud.',
    practiceExample: 'Presentar evidencias propias en Zajuna/LMS sin plagio ni suplantación.',
  },
  {
    name: 'Respeto',
    meaning: 'Reconocer, valorar y tratar de manera digna a todas las personas sin discriminación.',
    practiceExample: 'Mantener un trato respetuoso en talleres, foros virtuales y ambientes compartidos.',
  },
  {
    name: 'Compromiso',
    meaning: 'Asumir con responsabilidad el proceso formativo y el impacto social de cada acción.',
    practiceExample: 'Asistir puntualmente y cumplir los acuerdos del proyecto formativo con el equipo.',
  },
  {
    name: 'Diligencia',
    meaning: 'Cumplir con los deberes y objetivos asignados de forma oportuna, cuidando los recursos.',
    practiceExample: 'Cuidar equipos de laboratorio, herramientas y reportar oportunamente novedades académicas.',
  },
  {
    name: 'Justicia',
    meaning: 'Actuar con imparcialidad garantizando los derechos de las personas con equidad.',
    practiceExample: 'Respetar los turnos, el debido proceso y el trabajo colaborativo equitativo.',
  },
  {
    name: 'Solidaridad',
    meaning: 'Brindar apoyo genuino a compañeros y comunidad frente a dificultades o retos formativos.',
    practiceExample: 'Acompañar a integrantes de la ficha que requieran apoyo técnico o nivelación.',
  },
];

export const REGULATION_CHAPTERS: RegulationChapter[] = [
  {
    id: 'cap1',
    shortLabel: 'Cap. I · Definiciones',
    title: 'Capítulo I – Definiciones',
    articles: 'Artículos 1 al 4 · Definiciones, Alcance del reglamento, Principios orientadores y Centro de Convivencia',
    objective:
      'Que el aprendiz comprenda los conceptos fundamentales del reglamento, sus principios orientadores y el alcance de su aplicación.',
  },
  {
    id: 'cap2',
    shortLabel: 'Cap. II · Derechos',
    title: 'Capítulo II – Derechos del Aprendiz SENA',
    articles: 'Artículos 5 al 7 · Derechos del aprendiz SENA, Reconocimientos formativos y Representatividad de los aprendices',
    objective:
      'Que el aprendiz identifique sus derechos y reconozca los mecanismos de participación y representación.',
  },
  {
    id: 'cap3',
    shortLabel: 'Cap. III · Deberes',
    title: 'Capítulo III – Deberes del Aprendiz SENA',
    articles: 'Artículos 8 y 9 · Deberes del aprendiz SENA y Prohibiciones',
    objective:
      'Que el aprendiz identifique sus deberes y reconozca comportamientos que pueden estar prohibidos durante la formación.',
  },
  {
    id: 'cap4',
    shortLabel: 'Cap. IV · Permanencia',
    title: 'Capítulo IV – Ingreso, Permanencia y Certificación',
    articles:
      'Artículos 10 al 38 · Ingreso, matrícula, trámites, traslados, aplazamientos, reingreso, certificación, deserción, evaluación y revisión de resultados',
    objective:
      'Que el aprendiz comprenda las reglas de ingreso, permanencia, novedades académicas, evaluación del aprendizaje y causales de deserción o certificación.',
  },
  {
    id: 'cap5',
    shortLabel: 'Cap. V · Faltas y Sanciones',
    title: 'Capítulo V – Régimen de Faltas, Medidas Formativas, Disciplinarias y Sancionatorias',
    articles:
      'Artículos 39 al 53 · Faltas, medidas formativas, sanciones, Comité de Evaluación y Seguimiento, debido proceso y recursos',
    objective:
      'Que el aprendiz analice hechos, clasificación de faltas, medidas formativas vs. sancionatorias y garantías del debido proceso sin suplantar a las autoridades del SENA.',
  },
];

export const SIMULATOR_CASES: SimulatorCase[] = [
  // CAPÍTULO I – DEFINICIONES
  {
    id: 'cap1-desconoce-reglamento',
    chapterId: 'cap1',
    chapterTitle: 'Capítulo I – Definiciones',
    topic: 'Alcance y Conocimiento del Reglamento',
    articleRef: 'Acuerdo 009 de 2024 · Capítulo I, Artículos 1 y 2 (Definiciones y Alcance del reglamento)',
    title: 'El aprendiz que desconoce el reglamento',
    context:
      'Un aprendiz recién matriculado en un programa técnico del SENA inicia su etapa lectiva en el Centro de Formación y comenta ante sus compañeros que no está obligado a cumplir el Reglamento del Aprendiz porque nunca lo ha leído y considera que solamente debe obedecer las instrucciones verbales de su instructor.',
    characters: [
      'Aprendiz recién matriculado',
      'Compañeros de la ficha',
      'Instructor líder de formación',
    ],
    problem:
      'El aprendiz asume erróneamente que no haber leído el Reglamento lo exime de cumplirlo y que solo aplican las indicaciones verbales dadas en clase.',
    question:
      '¿Qué debería hacer el aprendiz para conocer sus derechos, deberes y responsabilidades?',
    options: [
      {
        label: 'A. Ignorar el reglamento hasta que ocurra un problema.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: el alcance del Reglamento del Aprendiz rige desde el momento de la matrícula para toda persona vinculada a procesos de formación del SENA, independientemente de si lo ha leído o no.',
        pedagogicalReflection:
          'Esperar a que surja una dificultad expone al aprendiz a incumplir deberes, perder plazos académicos o desconocer las garantías que lo protegen.',
      },
      {
        label: 'B. Consultar el reglamento y conocer sus disposiciones.',
        isCorrect: true,
        normativeImpact:
          'Opción adecuada: conforme a los Artículos 1 y 2 del Acuerdo 009 de 2024, el Reglamento define la condición de aprendiz y establece el alcance obligatorio de sus derechos, deberes, trámites y medidas en todo ambiente presencial, virtual o productivo.',
        pedagogicalReflection:
          'Conocer el reglamento desde la inducción empodera al aprendiz para ejercer sus derechos con criterio, cumplir sus compromisos formativos y tomar decisiones informadas.',
      },
      {
        label: 'C. Cumplir únicamente las instrucciones verbales.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: aunque el instructor orienta las actividades del ambiente, ninguna instrucción verbal sustituye ni deroga las normas generales contenidas en el Reglamento del Aprendiz.',
        pedagogicalReflection:
          'La autonomía del aprendiz en la Formación Profesional Integral exige conocer directamente el marco institucional y no depender solo de indicaciones informales.',
      },
      {
        label: 'D. Solicitar que otro aprendiz le explique solamente las sanciones.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: reducir el reglamento únicamente a sanciones deja por fuera definiciones clave, derechos, mecanismos de bienestar, evaluaciones y procedimientos de apoyo.',
        pedagogicalReflection:
          'El Reglamento del Aprendiz es un instrumento integral de convivencia y garantía de derechos, no un simple catálogo punitivo.',
      },
    ],
    actionRecommendation:
      'Descarga y revisa el Acuerdo 009 de 2024 desde los canales institucionales del SENA o la plataforma LMS durante la semana de inducción, y consulta con tu instructor o Bienestar al Aprendiz cualquier duda sobre su alcance.',
  },
  {
    id: 'cap1-convivencia-ambiente',
    chapterId: 'cap1',
    chapterTitle: 'Capítulo I – Definiciones',
    topic: 'Principios Orientadores y Centro de Convivencia',
    articleRef: 'Acuerdo 009 de 2024 · Capítulo I, Artículos 3 y 4 (Principios orientadores y Centro de Convivencia)',
    title: 'La convivencia en el ambiente de formación',
    context:
      'Dos aprendices de la misma ficha mantienen diferencias personales originadas fuera del aula y comienzan a interrumpir las prácticas grupales con discusiones tensas, afectando el clima de respeto y el avance de las actividades formativas del grupo.',
    characters: [
      'Dos aprendices con diferencias personales',
      'Grupo de aprendices de la ficha',
      'Instructor de ambiente y equipo de Centro de Convivencia / Bienestar',
    ],
    problem:
      'Las tensiones interpersonales están deteriorando la armonía del ambiente de aprendizaje y obstaculizando el desarrollo normal de la formación.',
    question:
      'De acuerdo con el Reglamento del Aprendiz, ¿qué principios y ruta deben orientar la solución de esta situación?',
    options: [
      {
        label: 'A. Imponer silencio inmediato sin diálogo y exigir que cada aprendiz resuelva su conflicto por fuera sin acompañamiento.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: desconoce el enfoque formativo de los Artículos 3 y 4, que promueven la convivencia pacífica y el acompañamiento del Centro de Convivencia antes de escalar conflictos.',
        pedagogicalReflection:
          'Ignorar un conflicto dentro del ambiente suele agravar la tensión y afectar el rendimiento colectivo de toda la ficha.',
      },
      {
        label: 'B. Orientar la solución bajo los principios de respeto, dignidad humana, autonomía y convivencia pacífica, acudiendo al diálogo formativo y al Centro de Convivencia si es necesario.',
        isCorrect: true,
        normativeImpact:
          'Opción adecuada: los Artículos 3 y 4 consagran la dignidad humana, el respeto, la autonomía, la participación y la convivencia como pilares que orientan toda actuación y habilitan espacios de mediación en el Centro de Convivencia.',
        pedagogicalReflection:
          'Resolver diferencias mediante el diálogo respetuoso y responsable fortalece las competencias socioemocionales del Saber Ser exigidas en la vida laboral.',
      },
      {
        label: 'C. Someter a votación del grupo qué aprendiz debe cambiar de ficha para eliminar el desacuerdo.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: los compañeros no tienen competencia para decidir traslados ni excluir a un aprendiz; hacerlo vulnera la dignidad, la equidad y el debido proceso.',
        pedagogicalReflection:
          'La convivencia democrática en el SENA protege a todas las personas y canaliza las diferencias por rutas institucionales objetivas.',
      },
      {
        label: 'D. Permitir que continúen las discusiones en clase bajo el argumento de la libre expresión sin límites.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: la autonomía y la expresión encuentran su límite en el respeto a la dignidad de los demás y en el derecho colectivo a un ambiente sano de aprendizaje.',
        pedagogicalReflection:
          'Ejercer la autonomía con madurez implica autorregular la conducta para no afectar el proceso formativo propio ni el del grupo.',
      },
    ],
    actionRecommendation:
      'Detener la escalada verbal, promover un espacio de diálogo respetuoso con mediación del instructor o del equipo de Bienestar / Centro de Convivencia y establecer acuerdos claros de respeto mutuo.',
  },

  // CAPÍTULO II – DERECHOS DEL APRENDIZ SENA
  {
    id: 'cap2-conocer-evaluacion',
    chapterId: 'cap2',
    chapterTitle: 'Capítulo II – Derechos del Aprendiz SENA',
    topic: 'Derecho a Conocer Criterios y Resultados de Evaluación',
    articleRef: 'Acuerdo 009 de 2024 · Capítulo II, Artículo 5 (Derechos del aprendiz SENA)',
    title: 'No me permiten conocer mi evaluación',
    context:
      'Un aprendiz solicita al instructor información detallada sobre los resultados de una evidencia de aprendizaje calificada en la plataforma. Sin embargo, el instructor le responde que no tiene derecho a conocer los criterios utilizados para evaluarlo ni las observaciones del juicio emitido.',
    characters: [
      'Aprendiz solicitante',
      'Instructor evaluador',
      'Coordinación Académica (instancia de respaldo)',
    ],
    problem:
      'Se restringe el acceso del aprendiz a conocer los criterios de evaluación y la retroalimentación objetiva de su desempeño.',
    question:
      '¿Qué derecho debe conocer y ejercer el aprendiz en esta situación?',
    options: [
      {
        label: 'A. Aceptar la evaluación sin solicitar información.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: renunciar pasivamente a conocer los criterios evaluativos impide identificar brechas de aprendizaje y deja sin ejercicio un derecho expreso del Artículo 5.',
        pedagogicalReflection:
          'La evaluación en el SENA es formativa y participativa; conocer en qué acertaste o qué debes mejorar es esencial para alcanzar el resultado de aprendizaje.',
      },
      {
        label: 'B. Solicitar información sobre su proceso evaluativo conforme al reglamento.',
        isCorrect: true,
        normativeImpact:
          'Opción adecuada: el Artículo 5 garantiza al aprendiz el derecho a ser evaluado de manera objetiva y transparente, conocer previamente los criterios de evaluación y recibir retroalimentación oportuna sobre sus evidencias.',
        pedagogicalReflection:
          'Ejercer este derecho de forma respetuosa y documentada fortalece la transparencia académica y permite activar planes de mejoramiento o revisión cuando corresponda.',
      },
      {
        label: 'C. Presentar una queja sin conocer los resultados.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: elevar una queja sin haber solicitado primero de manera formal la retroalimentación y los criterios dificulta el análisis objetivo del caso.',
        pedagogicalReflection:
          'Seguir el conducto regular —primero ante el instructor y luego ante Coordinación Académica si persiste la negativa— hace más efectiva la protección del derecho.',
      },
      {
        label: 'D. Abandonar la formación.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: retirarse de hecho expone al aprendiz a perder su cupo por deserción, cuando el ordenamiento SENA ofrece mecanismos claros para exigir transparencia evaluativa.',
        pedagogicalReflection:
          'Ninguna inconformidad académica justifica abandonar el proyecto formativo sin acudir antes a las instancias institucionales.',
      },
    ],
    actionRecommendation:
      'Solicitar respetuosamente por escrito o mediante el LMS los criterios e instrumentos aplicados en la valoración de la evidencia; si persiste la negativa, acudir a Coordinación Académica invocando el Artículo 5.',
  },
  {
    id: 'cap2-voz-aprendices',
    chapterId: 'cap2',
    chapterTitle: 'Capítulo II – Derechos del Aprendiz SENA',
    topic: 'Participación, Representatividad y Reconocimientos',
    articleRef: 'Acuerdo 009 de 2024 · Capítulo II, Artículos 6 y 7 (Reconocimientos formativos y Representatividad de los aprendices)',
    title: 'La voz de los aprendices',
    context:
      'Un grupo de aprendices identifica oportunidades de mejora en los horarios de uso de biblioteca, la dotación de implementos de práctica y las actividades de integración del Centro de Formación, y desea presentar propuestas formales ante las directivas.',
    characters: [
      'Grupo de aprendices de la ficha',
      'Vocero de ficha',
      'Representante de aprendices del Centro de Formación',
    ],
    problem:
      'Los aprendices quieren incidir positivamente en las condiciones de formación y convivencia del Centro, pero no saben qué mecanismo institucional canaliza sus propuestas.',
    question:
      '¿Qué mecanismo de participación o representación puede utilizarse de acuerdo con el reglamento?',
    options: [
      {
        label: 'A. Canalizar las propuestas mediante los voceros de ficha y los representantes de aprendices elegidos ante los espacios de participación y el Comité del Centro.',
        isCorrect: true,
        normativeImpact:
          'Opción adecuada: el Artículo 7 regula la representatividad de los aprendices (voceros y representantes de centro) como mecanismo legítimo y democrático para presentar propuestas, inquietudes e iniciativas de mejora institucional.',
        pedagogicalReflection:
          'La participación organizada fortalece el liderazgo ciudadano y permite que las iniciativas estudiantiles contribuyan también a reconocimientos formativos (Art. 6) y mejoras reales.',
      },
      {
        label: 'B. Suspender unilateralmente las clases de la ficha hasta que la Subdirección apruebe las solicitudes.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: obstruir o sabotear actividades formativas sin agotar los canales representativos puede configurar una falta disciplinaria según los deberes y prohibiciones.',
        pedagogicalReflection:
          'El liderazgo constructivo se ejerce con argumentos, propuestas viables y uso de las instancias democráticas previstas en el SENA.',
      },
      {
        label: 'C. Publicar acusaciones anónimas en redes sociales sin radicar ninguna propuesta ante el Centro.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: no activa ningún trámite institucional ni respeta los mecanismos formales de representatividad previstos en el Artículo 7.',
        pedagogicalReflection:
          'Las propuestas documentadas y presentadas por los canales oficiales permiten seguimiento real y respuestas verificables.',
      },
      {
        label: 'D. Esperar a que los instructores adivinen las necesidades del grupo porque los aprendices no tienen voz en la gestión del Centro.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: contradice directamente el derecho de participación y representatividad consagrado en los Artículos 5 y 7 del Reglamento.',
        pedagogicalReflection:
          'El aprendiz SENA es sujeto activo de su comunidad educativa y su voz aporta al mejoramiento continuo del Centro.',
      },
    ],
    actionRecommendation:
      'Organizar las propuestas concretas con el vocero de la ficha y el representante de aprendices del Centro para radicarlas ante Bienestar al Aprendiz, Coordinación Académica o el Comité correspondiente.',
  },

  // CAPÍTULO III – DEBERES DEL APRENDIZ SENA
  {
    id: 'cap3-evidencia-copiada',
    chapterId: 'cap3',
    chapterTitle: 'Capítulo III – Deberes del Aprendiz SENA',
    topic: 'Deberes Académicos, Honestidad y Prohibiciones',
    articleRef: 'Acuerdo 009 de 2024 · Capítulo III, Artículos 8 y 9 (Deberes del aprendiz SENA y Prohibiciones)',
    title: 'La evidencia copiada',
    context:
      'Durante la valoración de una competencia técnica, un aprendiz descarga la actividad elaborada íntegramente por otro compañero, cambia únicamente el nombre en la portada y la entrega en la plataforma como si fuera de su propia autoría.',
    characters: [
      'Aprendiz que entrega la copia',
      'Compañero autor original del trabajo',
      'Instructor que detecta la coincidencia',
    ],
    problem:
      'Se presenta como propia una evidencia elaborada por otra persona, comprometiendo la autenticidad del aprendizaje y la integridad académica.',
    question:
      '¿Qué deber o prohibición podría estar relacionado con esta conducta?',
    options: [
      {
        label: 'A. Es una práctica válida si ambos aprendices están de acuerdo.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: el consentimiento entre compañeros no autoriza el fraude ni el plagio; el Reglamento prohíbe presentar como propias evidencias ajenas o facilitar su uso indebido.',
        pedagogicalReflection:
          'La autoría individual garantiza que cada aprendiz adquiera las competencias reales que luego responderán por su desempeño laboral.',
      },
      {
        label: 'B. Debe analizarse conforme a los deberes y prohibiciones establecidos en el reglamento.',
        isCorrect: true,
        normativeImpact:
          'Opción adecuada: los Artículos 8 y 9 imponen el deber de actuar con honestidad académica, respetar los derechos de autor y abstenerse de cometer plagio o fraude en las evidencias de aprendizaje, siguiendo el análisis formal correspondiente.',
        pedagogicalReflection:
          'La honestidad académica protege el valor de la certificación SENA y forma profesionales íntegros, confiables para las empresas y la sociedad.',
      },
      {
        label: 'C. No tiene importancia porque la actividad fue entregada.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: cumplir formalmente con subir un archivo copiado desconoce el sentido de la evidencia de conocimiento o producto y vulnera los deberes del Artículo 8.',
        pedagogicalReflection:
          'Una entrega sin aprendizaje genuino engaña al propio aprendiz y deteriora la calidad de su perfil técnico.',
      },
      {
        label: 'D. Solamente el instructor puede decidir si existe una conducta irregular, sin revisar el reglamento.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: toda valoración de presuntas conductas irregulares debe contrastarse objetivamente con el Reglamento del Aprendiz y respetar las instancias competentes y el debido proceso.',
        pedagogicalReflection:
          'La norma escrita garantiza decisiones justas, transparentes y libres de subjetividades.',
      },
    ],
    actionRecommendation:
      'Elaborar siempre tus propias evidencias citando las fuentes consultadas, evitar compartir archivos terminados para que sean copiados y, ante dudas técnicas, solicitar orientación al instructor antes del cierre de entrega.',
  },
  {
    id: 'cap3-uso-recursos',
    chapterId: 'cap3',
    chapterTitle: 'Capítulo III – Deberes del Aprendiz SENA',
    topic: 'Cuidado de Bienes Institucionales y Uso Responsable',
    articleRef: 'Acuerdo 009 de 2024 · Capítulo III, Artículos 8 y 9 (Deberes sobre recursos institucionales y Prohibiciones)',
    title: 'Uso inadecuado de los recursos',
    context:
      'Un aprendiz aprovecha el acceso al laboratorio o taller para utilizar equipos especializados, herramientas e insumos institucionales en trabajos particulares externos con fines de lucro personal, sin autorización del Centro.',
    characters: [
      'Aprendiz que utiliza los equipos para fines personales',
      'Instructor responsable del ambiente',
      'Compañeros que requieren los equipos para su formación',
    ],
    problem:
      'Se destinan bienes públicos e infraestructura formativa a actividades personales no autorizadas, generando desgaste, riesgo operativo y posible afectación a la disponibilidad para otros aprendices.',
    question:
      '¿Qué deberes y prohibiciones deben revisarse para analizar esta situación?',
    options: [
      {
        label: 'A. El deber de cuidar y hacer uso adecuado y exclusivo para fines formativos de las instalaciones, equipos, herramientas y materiales, así como la prohibición de darles uso no autorizado o indebido.',
        isCorrect: true,
        normativeImpact:
          'Opción adecuada: los Artículos 8 y 9 obligan a proteger los bienes institucionales como patrimonio público y prohíben utilizarlos para actividades particulares no autorizadas o ponerlos en riesgo.',
        pedagogicalReflection:
          'Cuidar los recursos del SENA asegura la sostenibilidad de la formación gratuita para las futuras cohortes de aprendices en todo el país.',
      },
      {
        label: 'B. No existe deber aplicable mientras el equipo no sufra un daño visible inmediato.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: el uso no autorizado de bienes públicos y el consumo indebido de insumos contravienen el Reglamento aun sin destrucción evidente.',
        pedagogicalReflection:
          'La responsabilidad frente a los bienes públicos exige respetar tanto su integridad física como su destinación exclusivamente formativa.',
      },
      {
        label: 'C. Basta con que el aprendiz pague directamente al instructor por las horas de uso del laboratorio.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: los ambientes y equipos del SENA no pueden alquilarse ni negociarse informalmente; dicha conducta infringe deberes y prohibiciones institucionales.',
        pedagogicalReflection:
          'La transparencia administrativa protege la gratuidad e integridad del servicio público de formación.',
      },
      {
        label: 'D. El aprendiz puede disponer libremente de cualquier herramienta fuera de clase por estar matriculado.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: la matrícula otorga acceso regulado a los ambientes de aprendizaje dentro de la planeación formativa, nunca disposición privada sobre bienes estatales.',
        pedagogicalReflection:
          'El uso responsable y autorizado previene accidentes, pérdidas de inventario y conflictos de convivencia.',
      },
    ],
    actionRecommendation:
      'Utilizar equipos, herramientas y plataformas únicamente para actividades autorizadas del proyecto formativo, siguiendo protocolos de seguridad y reportando cualquier falla en la bitácora del ambiente.',
  },

  // CAPÍTULO IV – INGRESO, PERMANENCIA Y CERTIFICACIÓN
  {
    id: 'cap4-aplazamiento',
    chapterId: 'cap4',
    chapterTitle: 'Capítulo IV – Ingreso, Permanencia y Certificación',
    topic: 'Novedades Académicas · Aplazamiento y Reintegro',
    articleRef: 'Acuerdo 009 de 2024 · Capítulo IV, Artículos 16 y 18 (Trámites, Novedades y Aplazamiento)',
    title: 'Necesito aplazar mi formación',
    context:
      'Un aprendiz de etapa lectiva enfrenta una situación médica o calamidad doméstica grave que le impide asistir temporalmente durante las próximas semanas. Desea pausar su formación sin perder definitivamente su cupo en el SENA.',
    characters: [
      'Aprendiz con incapacidad o situación personal justificada',
      'Instructor líder de ficha',
      'Coordinación Académica y Comité de Evaluación y Seguimiento',
    ],
    problem:
      'El aprendiz necesita suspender temporalmente su proceso formativo y desconoce qué trámite formal, requisitos y soportes debe verificar antes de ausentarse.',
    question:
      '¿Qué procedimiento debe consultar y qué requisitos debe verificar antes de presentar su solicitud?',
    options: [
      {
        label: 'A. Dejar de asistir sin avisar y volver cuando mejore su situación, pidiendo verbalmente el reintegro al instructor.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: ausentarse sin formalizar la novedad activa el conteo de inasistencias y puede derivar en deserción conforme al Capítulo IV.',
        pedagogicalReflection:
          'Las novedades académicas solo protegen el cupo cuando se registran formalmente en el sistema institucional con sus respectivos soportes.',
      },
      {
        label: 'B. Consultar el trámite de aplazamiento en el reglamento, radicar la solicitud formal en el sistema académico con los soportes válidos que justifiquen la causa (salud, calamidad, fuerza mayor o razones soportadas) y verificar la aprobación y plazos de reintegro.',
        isCorrect: true,
        normativeImpact:
          'Opción adecuada: conforme al Artículo 18 del Acuerdo 009 de 2024, el aplazamiento requiere solicitud formal con soportes válidos, estudio del Comité y aprobación de la Subdirección; puede otorgarse hasta por tres (3) meses prorrogables por tres (3) meses más, debiendo solicitar el reintegro al menos tres (3) días hábiles antes de vencer el término.',
        pedagogicalReflection:
          'Verificar requisitos y plazos reales en el artículo evita errores de trámite, protege los derechos del aprendiz y facilita su retorno ordenado.',
      },
      {
        label: 'C. Solicitar al vocero que congele su matrícula por un año sin anexar documentos médicos ni justificación.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: ni el vocero tiene competencia para aprobar novedades, ni el reglamento permite un año sin soporte ni exceder los términos previstos en la norma.',
        pedagogicalReflection:
          'Confirmar siempre los límites reales en el Reglamento evita falsas expectativas sobre tiempos o autoridades competentes.',
      },
      {
        label: 'D. Pedir un retiro voluntario inmediato pensando que es igual al aplazamiento temporal.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: el retiro voluntario finaliza de manera definitiva la matrícula en el programa, mientras que el aplazamiento suspende temporalmente el proceso conservando la posibilidad de reintegro.',
        pedagogicalReflection:
          'Distinguir entre suspensión temporal y retiro definitivo es fundamental para cuidar tu proyecto formativo.',
      },
    ],
    actionRecommendation:
      'Consultar el Artículo 18 del Acuerdo 009 de 2024, reunir los soportes documentales pertinentes, registrar la novedad formal de aplazamiento ante Coordinación Académica / sistema académico y agendar la solicitud de reintegro al menos 3 días hábiles antes de su vencimiento.',
  },
  {
    id: 'cap4-reingreso',
    chapterId: 'cap4',
    chapterTitle: 'Capítulo IV – Ingreso, Permanencia y Certificación',
    topic: 'Novedades · Reingreso, Traslado y Retiro Voluntario',
    articleRef: 'Acuerdo 009 de 2024 · Capítulo IV, Artículos 16 al 19 (Traslado, Retiro voluntario y Reingreso)',
    title: 'Quiero regresar al SENA',
    context:
      'Una persona que anteriormente estuvo matriculada en un programa SENA se retiró antes de finalizar su formación y ahora desea volver a vincularse para culminar sus estudios, pero confunde si debe pedir un traslado, un reintegro o un reingreso.',
    characters: [
      'Exaprendiz interesado en retomar su formación',
      'Coordinación Académica del Centro de Formación',
      'Equipo de administración educativa (SOFÍA Plus / LMS)',
    ],
    problem:
      'Existe confusión sobre las condiciones del reingreso y sobre las diferencias reglamentarias frente al traslado y al retiro voluntario.',
    question:
      '¿Qué condiciones y procedimiento debe revisar para solicitar el reingreso y cómo se diferencia de otras novedades?',
    options: [
      {
        label: 'A. Revisar los requisitos de reingreso en el reglamento: aplica para quien perdió la condición de aprendiz sin certificarse (por retiro o cancelación), está sujeto a disponibilidad de cupo, vigencia del programa y cumplimiento de eventuales sanciones, a diferencia del traslado (aprendiz activo que cambia de centro, jornada o modalidad) y del retiro voluntario (desvinculación definitiva formal).',
        isCorrect: true,
        normativeImpact:
          'Opción adecuada: el Reglamento distingue con precisión el traslado (para aprendices activos dentro de la misma red o programa), el retiro voluntario (solicitud formal de salida definitiva) y el reingreso (nueva oportunidad de vinculación condicionada a cupos, diseño curricular vigente y ausencia de inhabilidad disciplinaria vigente).',
        pedagogicalReflection:
          'Comprender cada figura normativa permite radicar el trámite correcto según tu estado real en la plataforma académica.',
      },
      {
        label: 'B. Presentar una solicitud de traslado directo, ya que traslado y reingreso significan exactamente lo mismo.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: el traslado exige tener matrícula activa vigente, mientras que quien ya se desvinculó requiere validar condiciones de reingreso o nueva inscripción según el caso.',
        pedagogicalReflection:
          'Usar términos equivocados retrasa la atención académica y puede ocasionar el rechazo de la novedad.',
      },
      {
        label: 'C. Ingresar directamente al ambiente de formación sin trámite, porque la matrícula anterior nunca prescribe ni requiere validación de cupos.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: el reingreso no es automático; depende de solicitud formal, verificación del estado en el sistema, vigencia del diseño curricular y disponibilidad de cupos en el Centro.',
        pedagogicalReflection:
          'La planeación de cupos y currículos en el SENA requiere verificación administrativa previa antes de asistir a formación.',
      },
      {
        label: 'D. Solicitar un retiro voluntario retroactivo para borrar cualquier antecedente académico anterior.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: el retiro voluntario no borra antecedentes ni sustituye las condiciones reglamentarias exigidas para estudiar un reingreso.',
        pedagogicalReflection:
          'Todo trámite académico debe ajustarse a los registros históricos reales y a las causales previstas en la norma.',
      },
    ],
    actionRecommendation:
      'Verificar tu estado histórico en el sistema académico, revisar en el Capítulo IV (Arts. 16–19) las condiciones vigentes de reingreso según tu causal de salida y radicar la solicitud formal ante Coordinación Académica del Centro.',
  },
  {
    id: 'cap4-revision-evaluacion',
    chapterId: 'cap4',
    chapterTitle: 'Capítulo IV – Ingreso, Permanencia y Certificación',
    topic: 'Evaluación del Aprendizaje y Revisión de Resultados',
    articleRef: 'Acuerdo 009 de 2024 · Capítulo IV, Artículos 34 al 38 (Evaluación, evidencias, juicios y revisión de resultados)',
    title: 'No estoy de acuerdo con mi evaluación',
    context:
      'Tras la publicación del juicio evaluativo de una evidencia de producto, un aprendiz observa que fue valorada como «No Aprobada» y considera que cumplió cabalmente con los criterios establecidos en la guía e instrumento de evaluación.',
    characters: [
      'Aprendiz inconforme con el juicio de evaluación',
      'Instructor que emitió el juicio evaluativo',
      'Coordinador Académico del área',
    ],
    problem:
      'El aprendiz discrepa del resultado asignado a su evidencia y necesita saber cómo solicitar formalmente una revisión sin exceder los plazos ni irrespetar el conducto.',
    question:
      '¿Cuál es el procedimiento reglamentario para solicitar la revisión de los resultados de evaluación?',
    options: [
      {
        label: 'A. Presentar al instructor una solicitud escrita y argumentada de revisión dentro de los dos (2) días hábiles siguientes a la publicación o entrega del resultado; si persiste el desacuerdo tras su respuesta, acudir a Coordinación Académica para designar un segundo evaluador.',
        isCorrect: true,
        normativeImpact:
          'Opción adecuada: conforme al Capítulo IV (revisión de resultados), la petición debe formularse por escrito con argumentos técnicos dentro de los dos (2) días hábiles siguientes ante el instructor, quien responde en igual término, habilitando la revisión ante Coordinación Académica en caso de mantenerse la inconformidad.',
        pedagogicalReflection:
          'Argumentar con base en los criterios de evaluación fortalece la autonomía intelectual y garantiza una valoración justa y objetiva.',
      },
      {
        label: 'B. Esperar hasta el último día de la etapa lectiva para reclamar verbalmente todos los juicios acumulados.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: deja vencer el plazo reglamentario de dos (2) días hábiles y omite la formalidad escrita exigida para estudiar la revisión.',
        pedagogicalReflection:
          'Atender oportunamente cada juicio evaluativo evita represamientos académicos antes del paso a etapa productiva.',
      },
      {
        label: 'C. Exigir al vocero de la ficha que modifique el juicio evaluativo directamente en la plataforma.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: el vocero no evalúa evidencias ni tiene acceso para modificar juicios evaluativos en el sistema académico.',
        pedagogicalReflection:
          'Respetar las competencias de instructores y Coordinación Académica asegura la validez de la certificación.',
      },
      {
        label: 'D. Volver a subir exactamente la misma evidencia diez veces hasta que cambie la calificación automáticamente.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: la plataforma no aprueba automáticamente y repetir el envío sin sustento ni solicitud formal no activa el procedimiento de revisión.',
        pedagogicalReflection:
          'El diálogo técnico sustentado en evidencias e instrumentos es el camino profesional para resolver diferencias evaluativas.',
      },
    ],
    actionRecommendation:
      'Radicar por escrito (o canal oficial definido) dentro de los 2 días hábiles siguientes los argumentos frente a cada criterio de la rúbrica ante el instructor; si no hay acuerdo tras su respuesta, escalar el soporte a Coordinación Académica.',
  },
  {
    id: 'cap4-ausencias-desercion',
    chapterId: 'cap4',
    chapterTitle: 'Capítulo IV – Ingreso, Permanencia y Certificación',
    topic: 'Cumplimiento, Inasistencias y Deserción',
    articleRef: 'Acuerdo 009 de 2024 · Capítulo IV, Artículos 28 al 31 (Cumplimiento, Incumplimiento y Deserción)',
    title: 'Ausencias durante la formación',
    context:
      'Un aprendiz atraviesa un inconveniente de salud o transporte que le genera inasistencias repetidas durante la semana. Teme que lo declaren en deserción de inmediato sin darle oportunidad de explicar lo sucedido.',
    characters: [
      'Aprendiz con inasistencias',
      'Instructor de seguimiento de ficha',
      'Coordinación Académica',
    ],
    problem:
      'El aprendiz desconoce la diferencia entre ausencias justificadas e injustificadas y cómo opera el requerimiento previo antes de declarar deserción.',
    question:
      '¿Qué establece el Reglamento frente a las ausencias, su justificación y el trámite de posible deserción?',
    options: [
      {
        label: 'A. Las ausencias por fuerza mayor o incapacidad deben justificarse oportunamente con soportes; si se acumulan 3 días consecutivos injustificados (o 3 encuentros programados en modalidad a distancia), se envía requerimiento formal para que el aprendiz presente justificación antes de cualquier cancelación por deserción.',
        isCorrect: true,
        normativeImpact:
          'Opción adecuada: los Artículos 28 al 31 diferencian el incumplimiento justificado del injustificado, fijan los supuestos de deserción (como 3 días continuos sin excusa en formación presencial, virtual o productiva) y garantizan el requerimiento previo para que el aprendiz aporte soportes dentro del término establecido.',
        pedagogicalReflection:
          'Comunicar a tiempo y conservar soportes médicos o de fuerza mayor previene la deserción y su consecuente inhabilidad temporal para programas titulados.',
      },
      {
        label: 'B. Una sola llegada tarde o un día de falta por enfermedad implica cancelación automática sin aviso previo.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: desconoce los umbrales reglamentarios, la validez de las excusas soportadas y la garantía de requerimiento previo.',
        pedagogicalReflection:
          'El SENA protege la permanencia del aprendiz y exige verificar las causas reales antes de desvincular a alguien.',
      },
      {
        label: 'C. Si el aprendiz no asiste durante dos semanas pero llama a un compañero, nunca puede iniciarse proceso de deserción.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: avisar informalmente a un compañero no reemplaza la notificación y soporte formal ante el instructor o Coordinación Académica.',
        pedagogicalReflection:
          'La trazabilidad oficial en el correo o plataforma institucional es lo que respalda legalmente la justificación.',
      },
      {
        label: 'D. En formación virtual o etapa productiva no existe control de asistencia ni causal de deserción.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: en formación virtual (desconexión o incumplimiento de actividades sin justificación) y en etapa productiva también aplican causales de deserción reguladas en el Capítulo IV.',
        pedagogicalReflection:
          'En todas las modalidades del SENA la permanencia requiere participación continua y comunicación oportuna.',
      },
    ],
    actionRecommendation:
      'Informar inmediatamente al instructor ante cualquier imposibilidad de asistencia, radicar el soporte oficial (incapacidad, certificado o calamidad) y responder cualquier requerimiento de Coordinación dentro del plazo indicado.',
  },

  // CAPÍTULO V – RÉGIMEN DE FALTAS, MEDIDAS FORMATIVAS, DISCIPLINARIAS Y SANCIONATORIAS
  {
    id: 'cap5-conflicto-ambiente',
    chapterId: 'cap5',
    chapterTitle: 'Capítulo V – Régimen de Faltas, Medidas Formativas, Disciplinarias y Sancionatorias',
    topic: 'Análisis Objetivo de Hechos y Enfoque Formativo',
    articleRef: 'Acuerdo 009 de 2024 · Capítulo V, Artículos 39 al 44 (Faltas, calificación, circunstancias y medidas formativas)',
    title: 'Conflicto en el ambiente de formación',
    context:
      'Durante un proyecto grupal, se produce una discusión acalorada en el ambiente de aprendizaje con palabras ofensivas entre integrantes de un equipo. Algunos asistentes piden que se declare culpable de inmediato al aprendiz que habló más fuerte y se le imponga una sanción en ese mismo instante.',
    characters: [
      'Aprendices involucrados en el incidente',
      'Testigos del grupo',
      'Instructor y Comité de Evaluación y Seguimiento',
    ],
    problem:
      'Se pretende calificar automáticamente una falta e imponer una sanción sin verificar los hechos, escuchar a las partes ni valorar si aplican medidas formativas.',
    question:
      'Conforme al Capítulo V del reglamento, ¿cómo debe analizarse esta situación sin suplantar a las autoridades del SENA?',
    options: [
      {
        label: 'A. Verificar objetivamente los hechos ocurridos, analizar las circunstancias y posible clasificación de la conducta, priorizar el diálogo y medidas formativas si proceden, y respetar el procedimiento establecido garantizando el derecho de las partes a ser escuchadas.',
        isCorrect: true,
        normativeImpact:
          'Opción adecuada: el Capítulo V exige analizar hechos verificables, circunstancias atenuantes o agravantes, proporcionalidad y gradualidad, diferenciando si basta una medida formativa o si amerita informe ante el Comité, sin declarar culpabilidad automática.',
        pedagogicalReflection:
          'Evitar juicios apresurados protege la justicia institucional y enseña a resolver conflictos bajo criterios normativos y restaurativos.',
      },
      {
        label: 'B. Declarar automáticamente una falta gravísima contra quien alzó la voz sin escuchar su versión ni revisar antecedentes.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: vulnera la presunción de inocencia, la valoración integral de las circunstancias y la prohibición de imponer sanciones sin procedimiento previo.',
        pedagogicalReflection:
          'Ninguna persona debe ser sancionada sin que se verifique qué ocurrió realmente y se escuchen todas las versiones.',
      },
      {
        label: 'C. Someter a votación de los compañeros cuál de los dos aprendices debe ser sancionado inmediatamente.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: la potestad disciplinaria recae exclusivamente en las instancias institucionales definidas por el Acuerdo 009 de 2024, nunca en votaciones del grupo.',
        pedagogicalReflection:
          'La imparcialidad del procedimiento disciplinario depende de que lo conduzcan órganos competentes y objetivos.',
      },
      {
        label: 'D. No registrar ni abordar el incidente en absoluto porque los conflictos de equipo son privados.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: las agresiones verbales en el ambiente afectan la convivencia formativa y requieren orientación pedagógica o trámite oportuno según su gravedad.',
        pedagogicalReflection:
          'Atender oportunamente las tensiones evita que escalen hacia faltas de mayor impacto.',
      },
    ],
    actionRecommendation:
      'Documentar de forma objetiva los hechos sin calificaciones precipitadas, promover la escucha respetuosa de las partes y canalizar el caso hacia medida formativa o informe ante Coordinación / Comité según lo previsto en el Capítulo V.',
  },
  {
    id: 'cap5-queja-aprendiz',
    chapterId: 'cap5',
    chapterTitle: 'Capítulo V – Régimen de Faltas, Medidas Formativas, Disciplinarias y Sancionatorias',
    topic: 'Debido Proceso, Presunción de Inocencia y Defensa',
    articleRef: 'Acuerdo 009 de 2024 · Capítulo V, Artículos 45 al 50 (Procedimiento, descargos y debido proceso)',
    title: 'Una queja contra un aprendiz',
    context:
      'Se radica una queja formal contra un aprendiz por un presunto comportamiento indebido durante una salida técnica. El aprendiz recibe la citación y teme quedar expulsado sin poder mostrar pruebas o explicar su versión de los hechos.',
    characters: [
      'Aprendiz frente a la queja',
      'Persona que presenta el informe o queja',
      'Comité de Evaluación y Seguimiento',
    ],
    problem:
      'El aprendiz desconoce qué garantías procesales protegen su defensa mientras se esclarecen los hechos objeto de la queja.',
    question:
      '¿Qué garantías del debido proceso aplican durante el trámite de una queja según el Capítulo V?',
    options: [
      {
        label: 'A. La presunción de inocencia, confidencialidad del trámite, conocimiento claro de los hechos reportados, oportunidad de presentar descargos y pruebas ante el Comité, y decisión motivada por autoridad competente.',
        isCorrect: true,
        normativeImpact:
          'Opción adecuada: el Capítulo V consagra el debido proceso constitucional en el ámbito SENA: nadie es culpable por la sola queja; deben comunicarse los hechos y presuntas normas infringidas, valorarse pruebas y descargos en Comité y motivarse cualquier recomendación.',
        pedagogicalReflection:
          'Conocer estas garantías da tranquilidad al aprendiz para ejercer una defensa respetuosa, ordenada y basada en evidencias.',
      },
      {
        label: 'B. La sola presentación de la queja equivale a prueba plena de culpabilidad y suspende de inmediato todos los derechos del aprendiz.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: contradice frontalmente el principio de presunción de inocencia y la obligación de verificar los hechos antes de adoptar medidas sancionatorias.',
        pedagogicalReflection:
          'Una queja abre una indagación o análisis objetivo, jamás una condena automática.',
      },
      {
        label: 'C. El aprendiz tiene prohibido aportar testigos o evidencias en la sesión del Comité.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: el derecho de defensa y contradicción incluye precisamente presentar descargos, argumentos y pruebas pertinentes.',
        pedagogicalReflection:
          'Escuchar al aprendiz permite esclarecer malentendidos o circunstancias atenuantes determinantes.',
      },
      {
        label: 'D. El trámite se publica en las carteleras del Centro con nombre completo antes de la decisión final.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: vulnera la reserva, la confidencialidad y el buen nombre protegidos durante el procedimiento disciplinario.',
        pedagogicalReflection:
          'La confidencialidad preserva la dignidad de todas las personas involucradas en un proceso formativo.',
      },
    ],
    actionRecommendation:
      'Leer cuidadosamente la citación y el informe remitido, preparar de forma respetuosa los descargos junto con las pruebas o testigos pertinentes, y asistir puntualmente a la sesión del Comité de Evaluación y Seguimiento.',
  },
  {
    id: 'cap5-medida-o-sancion',
    chapterId: 'cap5',
    chapterTitle: 'Capítulo V – Régimen de Faltas, Medidas Formativas, Disciplinarias y Sancionatorias',
    topic: 'Diferencia entre Medida Formativa y Sanción',
    articleRef: 'Acuerdo 009 de 2024 · Capítulo V, Artículos 42 al 47 (Medidas formativas y medidas sancionatorias)',
    title: '¿Medida formativa o sanción?',
    context:
      'Un aprendiz presenta retrasos leves en entregas académicas e incumple por primera vez un acuerdo puntual de puntualidad en el ambiente. En la ficha debaten si corresponde orientar un plan de mejoramiento o aplicar de inmediato una cancelación de matrícula.',
    characters: [
      'Aprendiz con primer incumplimiento leve',
      'Instructor del componente técnico',
      'Vocero y grupo de ficha',
    ],
    problem:
      'Se confunden las medidas formativas de carácter pedagógico con las sanciones disciplinarias reservadas para faltas que ameritan estudio del Comité y acto administrativo.',
    question:
      '¿Cuál es la diferencia fundamental entre una medida formativa y una sanción según el Reglamento?',
    options: [
      {
        label: 'A. Las medidas formativas (como el llamado de atención pedagógico o el plan de mejoramiento) buscan orientar y corregir oportunamente el proceso sin requerir sanción formal; las sanciones (llamado de atención escrito formal, condicionamiento o cancelación de matrícula) proceden tras debido proceso en Comité y decisión del Subdirector.',
        isCorrect: true,
        normativeImpact:
          'Opción adecuada: los Artículos 42 al 47 distinguen la naturaleza preventiva y pedagógica de las medidas formativas frente a las medidas sancionatorias, reservando estas últimas a conductas valoradas según su gravedad y previo debido proceso completo.',
        pedagogicalReflection:
          'El propósito primordial del SENA es acompañar el crecimiento del aprendiz; la sanción es el último recurso cuando las medidas formativas no bastan o la gravedad lo exige.',
      },
      {
        label: 'B. Medida formativa y sanción son sinónimos exactos, y ambas implican pérdida inmediata del cupo.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: confunde herramientas pedagógicas de mejora continua con actos sancionatorios formales sujetos a competencia del Subdirector.',
        pedagogicalReflection:
          'Un plan de mejoramiento es una oportunidad concreta de superación académica o actitudinal, no una expulsión.',
      },
      {
        label: 'C. Solo pueden aplicarse sanciones; las medidas formativas desaparecieron en el reglamento actual.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: el Acuerdo 009 de 2024 mantiene expresamente las medidas formativas académicas y disciplinarias como eje del modelo pedagógico SENA.',
        pedagogicalReflection:
          'La formación integral privilegia la autorregulación y el acompañamiento antes que el castigo.',
      },
      {
        label: 'D. Cualquier aprendiz o instructor puede imponer condicionamiento de matrícula mediante un mensaje informal de chat.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: el condicionamiento y la cancelación de matrícula requieren recomendación del Comité de Evaluación y Seguimiento y acto motivado del Subdirector de Centro.',
        pedagogicalReflection:
          'Las formalidades del procedimiento garantizan seguridad jurídica para el aprendiz.',
      },
    ],
    actionRecommendation:
      'Aprovechar las medidas formativas y cumplir rigurosamente los compromisos pactados en el plan de mejoramiento concertado para superar la dificultad antes de escalar a instancia sancionatoria.',
  },
  {
    id: 'cap5-decision-disciplinaria',
    chapterId: 'cap5',
    chapterTitle: 'Capítulo V – Régimen de Faltas, Medidas Formativas, Disciplinarias y Sancionatorias',
    topic: 'Criterios de Decisión, Competencia y Recursos',
    articleRef: 'Acuerdo 009 de 2024 · Capítulo V, Artículos 48 al 53 (Decisión, proporcionalidad, notificación y recursos)',
    title: 'La decisión disciplinaria',
    context:
      'El Comité de Evaluación y Seguimiento estudia un caso disciplinario tras escuchar descargos y revisar pruebas. Un aprendiz pregunta cómo se determina la decisión final y qué puede hacer el implicado si considera que existió un error en la valoración.',
    characters: [
      'Comité de Evaluación y Seguimiento',
      'Subdirector de Centro (autoridad decisoria)',
      'Aprendiz investigado',
    ],
    problem:
      'Se desconoce qué criterios normativos fundamentan la recomendación y decisión disciplinaria, quién tiene la competencia legal y qué recursos proceden.',
    question:
      '¿Qué criterios y garantías rigen la toma de una decisión disciplinaria en el SENA?',
    options: [
      {
        label: 'A. Se valoran los hechos probados, la calificación de la falta (leve, grave o gravísima), las circunstancias atenuantes o agravantes y la proporcionalidad; el Comité recomienda y el Subdirector de Centro profiere acto administrativo motivado contra el cual procede recurso de reposición.',
        isCorrect: true,
        normativeImpact:
          'Opción adecuada: conforme a los Artículos 48 al 53, el análisis combina tipicidad reglamentaria, prueba, proporcionalidad y competencia exclusiva del Subdirector de Centro, garantizando la notificación formal y el derecho a interponer recurso de reposición dentro del término legal.',
        pedagogicalReflection:
          'Comprender la estructura de la decisión evita arbitrariedades, enseña rigor jurídico-formativo y respeta el papel exclusivo de las autoridades competentes del SENA.',
      },
      {
        label: 'B. El instructor decide la sanción en solitario y su determinación verbal no admite ningún recurso.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: el instructor no tiene competencia para imponer sanciones disciplinarias formales ni puede negarse el recurso frente a un acto administrativo sancionatorio.',
        pedagogicalReflection:
          'La separación entre quien reporta, el órgano colegiado que analiza (Comité) y quien decide (Subdirector) asegura imparcialidad.',
      },
      {
        label: 'C. Todas las faltas, sin importar si son leves o gravísimas, reciben exactamente la misma sanción de cancelación.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: desconoce el principio de proporcionalidad y la graduación entre faltas leves, graves y gravísimas.',
        pedagogicalReflection:
          'La justicia formativa exige correspondencia entre la conducta comprobada, sus circunstancias y la medida adoptada.',
      },
      {
        label: 'D. La decisión se toma únicamente con base en rumores del grupo para dar ejemplo rápido a la ficha.',
        isCorrect: false,
        normativeImpact:
          'Opción inadecuada: toda decisión sancionatoria exige soporte probatorio válido y motivación expresa; las suposiciones o rumores carecen de validez.',
        pedagogicalReflection:
          'El respeto por el debido proceso dignifica tanto a la institución como al aprendiz.',
      },
    ],
    actionRecommendation:
      'Recordar que este simulador orienta el análisis normativo sin sustituir a las autoridades del SENA; ante cualquier acto administrativo disciplinario, revisar la motivación, fechas de notificación y plazos para ejercer el recurso de reposición.',
  },
];

export const LIVE_DILEMMAS: LiveDilemma[] = [
  {
    id: 'live-identidad',
    axis: 'Identidad y Orgullo SENA',
    articleRef: 'Principios Éticos · Compromiso y Dignidad del Trabajo',
    title: '¿Para qué me formo realmente en el SENA?',
    context:
      'Un aprendiz de primer trimestre comenta en voz alta durante la inducción: «Yo solo vine por un certificado rápido para mostrar en la hoja de vida, no importa si aprendo bien o si respeto las normas del centro».',
    question:
      'Si pudieras responderle desde la Identidad SENA, ¿qué postura representa mejor el sentido de la Formación Profesional Integral?',
    options: [
      'A. Lo importante es aprobar rápido las guías, sin importar cómo se trabaje en equipo.',
      'B. El SENA es gratis y público gracias al aporte del país: formarse con excelencia es un compromiso ético personal y social.',
      'C. Las normas solo aplican cuando el instructor está vigilando el ambiente.',
      'D. El aprendizaje técnico basta; los valores y el trato con los demás no influyen en el empleo.',
    ],
    recommendedIndex: 1,
    institutionalCriterion:
      'La Formación Profesional Integral une el Saber, el Saber Hacer y el Saber Ser. Cada cupo en el SENA es una inversión pública de Colombia en el proyecto de vida de un ciudadano capaz de transformar su entorno con ética y calidad.',
    debatePrompt:
      'Pregunta al grupo: ¿Qué diferencia a un egresado técnico excelente de alguien que solo busca un papel?',
  },
  {
    id: 'live-convivencia-digital',
    axis: 'Convivencia y Respeto Digital',
    articleRef: 'Deberes y Prohibiciones · Respeto en Entornos Virtuales',
    title: 'Burla en grupo de chat de la ficha',
    context:
      'Durante una exposición en clase, un aprendiz nervioso comete un error de pronunciación. Esa misma tarde, alguien comparte un meme burlándose de él en el grupo de mensajería de la ficha.',
    question:
      'Frente al Reglamento del Aprendiz y la convivencia SENA, ¿cómo debe actuar la ficha?',
    options: [
      'A. Ignorarlo porque ocurrió en una red social privada fuera del horario del centro.',
      'B. Reírse en el grupo para no quedar como alguien rígido ante los demás.',
      'C. Rechazar la burla con respeto, pedir el retiro de la imagen y recordar que el respeto aplica en ambientes presenciales y digitales.',
      'D. Responder con otra burla hacia quien publicó el meme para equilibrar la situación.',
    ],
    recommendedIndex: 2,
    institutionalCriterion:
      'El respeto a la dignidad humana y la prevención del acoso o matoneo (presencial o digital) es un deber expreso del aprendiz. El ambiente sano de aprendizaje también se construye en los canales de comunicación de la ficha.',
    debatePrompt:
      'Pregunta al grupo: ¿En qué momento una "broma entre compañeros" cruza la línea hacia la falta disciplinaria y afecta el bienestar de la ficha?',
  },
  {
    id: 'live-integridad',
    axis: 'Honestidad Académica',
    articleRef: 'Faltas Académicas · Transparencia en Evidencias',
    title: 'El atajo de copiar la evidencia del compañero',
    context:
      'Faltan 20 minutos para cerrar la entrega en la plataforma y un compañero te pide tu código o archivo terminado «solo para guiarse», pero sabes que lo va a subir casi idéntico porque no trabajó en la semana.',
    question:
      '¿Cuál es la decisión más coherente con el valor de la Honestidad y el Reglamento?',
    options: [
      'A. Compartirle el archivo completo para demostrar solidaridad con el grupo.',
      'B. Explicarle la estructura del ejercicio para que construya su propia evidencia, sin entregarle el archivo listo para copiar.',
      'C. Cobrarle por hacerle el trabajo y así ambos se benefician.',
      'D. Decirle que sí y luego reportarlo en secreto sin haberlo orientado.',
    ],
    recommendedIndex: 1,
    institutionalCriterion:
      'La solidaridad genuina ayuda al compañero a desarrollar su competencia, no a evadirla. Facilitar archivos para suplantar o copiar involucra disciplinariamente tanto a quien copia como a quien facilita el fraude.',
    debatePrompt:
      'Pregunta al grupo: ¿Por qué entregar un trabajo ajeno termina perjudicando al aprendiz cuando llega a su empresa patrocinadora?',
  },
  {
    id: 'live-corresponsabilidad',
    axis: 'Cuidado de Bienes Públicos',
    articleRef: 'Deberes del Aprendiz · Infraestructura y Recursos',
    title: 'Equipos dañados sin reporte en el taller',
    context:
      'Al terminar la jornada vespertina, notas que una fuente de poder o herramienta del taller quedó averiada por mal uso de otro grupo, pero nadie lo reportó en la bitácora del ambiente.',
    question:
      '¿Qué acción fortalece la cultura SENA y evita sanciones injustas al grupo siguiente?',
    options: [
      'A. No decir nada para evitar problemas o sospechas sobre nuestro grupo.',
      'B. Dejar el equipo guardado en el estante como si estuviera funcionando.',
      'C. Reportar de inmediato la novedad al instructor antes de iniciar la práctica, dejando evidencia en la bitácora del ambiente.',
      'D. Intentar repararlo por cuenta propia sin autorización ni herramientas adecuadas.',
    ],
    recommendedIndex: 2,
    institutionalCriterion:
      'El reporte oportuno del estado de los ambientes y equipos protege al aprendiz, garantiza la seguridad industrial y preserva el patrimonio público del SENA.',
    debatePrompt:
      'Pregunta al grupo: ¿Cómo impacta en nuestra formación el cuidado cotidiano de los equipos y puestos de trabajo?',
  },
  {
    id: 'live-bienestar',
    axis: 'Bienestar y Permanencia',
    articleRef: 'Derechos del Aprendiz · Bienestar y Acompañamiento',
    title: 'Compañero en riesgo de abandonar la formación',
    context:
      'Un integrante de tu equipo te confiesa que piensa retirarse del programa porque atraviesa dificultades económicas y emocionales, y lleva dos días sin asistir.',
    question:
      '¿Qué derechos y rutas institucionales del SENA deberías recordarle hoy mismo?',
    options: [
      'A. Que el SENA solo ofrece clases técnicas y no tiene apoyo psicosocial ni económico.',
      'B. Que debe esperar a que lo cancelen por deserción y volver a presentarse el próximo año.',
      'C. Que tiene derecho a los servicios de Bienestar al Aprendiz (orientación psicosocial, apoyos de sostenimiento/transporte según convocatoria) y a solicitar aplazamiento justificado si es necesario.',
      'D. Que deje de asistir mientras resuelve sus asuntos sin avisar a nadie.',
    ],
    recommendedIndex: 2,
    institutionalCriterion:
      'El aprendiz tiene derecho a recibir acompañamiento integral a través de Bienestar al Aprendiz y a utilizar figuras reglamentarias como el aplazamiento o traslado para no perder su proceso formativo.',
    debatePrompt:
      'Pregunta al grupo: ¿Conocen dónde queda la oficina de Bienestar al Aprendiz de nuestro Centro y qué servicios ofrece?',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    competency: 'identidad',
    competencyLabel: 'Identidad y FPI',
    articleRef: 'Marco Institucional SENA',
    prompt:
      '¿Cuáles son los tres saberes que articula la Formación Profesional Integral (FPI) del SENA?',
    options: [
      'Saber memorizar, saber repetir y saber obedecer.',
      'Saber (conocimientos), Saber Hacer (habilidades prácticas) y Saber Ser (valores y actitudes).',
      'Saber leer, saber programar y saber emprender.',
      'Saber técnico, saber administrativo y saber jurídico.',
    ],
    correctIndex: 1,
    explanation:
      'La FPI desarrolla integralmente el componente cognitivo (Saber), el procedimental en contextos reales (Saber Hacer) y el ético-ciudadano (Saber Ser).',
    improvementRecommendation:
      'Reforzar en la inducción el esquema práctico de los 3 saberes aplicado al proyecto formativo de la ficha.',
  },
  {
    id: 'q2',
    competency: 'identidad',
    competencyLabel: 'Identidad y FPI',
    articleRef: 'Historia y Misión SENA',
    prompt:
      '¿En qué año fue fundado el SENA y quién lideró su creación como institución tripartita?',
    options: [
      '1957, impulsado por Rodolfo Martínez Tono.',
      '1974, impulsado por el Ministerio de Educación Nacional.',
      '1991, creado por la Asamblea Nacional Constituyente.',
      '1968, fundado por gremios cafeteros exclusivamente.',
    ],
    correctIndex: 0,
    explanation:
      'El SENA nació el 21 de junio de 1957 mediante el Decreto 118, bajo el liderazgo de Rodolfo Martínez Tono.',
    improvementRecommendation:
      'Dedicar 5 minutos de contexto histórico sobre el origen tripartito (Estado, empresarios y trabajadores) y la gratuidad.',
  },
  {
    id: 'q3',
    competency: 'simbolos',
    competencyLabel: 'Símbolos y Valores',
    articleRef: 'Identidad Visual SENA',
    prompt:
      'En el Escudo del SENA, ¿qué representan respectivamente el piñón, el caduceo y el ramo de café?',
    options: [
      'Educación superior, salud pública y minería.',
      'Sector industria, sector comercio y servicios, y sector primario/extractivo.',
      'Tecnología digital, deporte y cultura regional.',
      'Ingeniería civil, banca internacional y exportación.',
    ],
    correctIndex: 1,
    explanation:
      'Los tres elementos del escudo sintetizan los sectores productivos de Colombia: industria (piñón), comercio y servicios (caduceo) y sector primario y extractivo (café).',
    improvementRecommendation:
      'Utilizar la actividad interactiva del Escudo y vincular cada símbolo con el sector productivo al que pertenece la ficha.',
  },
  {
    id: 'q4',
    competency: 'simbolos',
    competencyLabel: 'Símbolos y Valores',
    articleRef: 'Símbolos Institucionales',
    prompt:
      '¿Qué simboliza el logosímbolo del SENA (los caminos que convergen hacia la figura humana)?',
    options: [
      'La jerarquía administrativa entre directivos e instructores.',
      'La responsabilidad del aprendiz de trazar su propio camino hacia el horizonte del progreso.',
      'Las rutas de transporte entre los centros de formación del país.',
      'La exclusividad de los programas presenciales sobre los virtuales.',
    ],
    correctIndex: 1,
    explanation:
      'El logosímbolo representa al ser humano en el centro del proceso, asumiendo con autonomía el camino hacia su realización personal y laboral.',
    improvementRecommendation:
      'Conectar el significado del logosímbolo con el proyecto de vida y autonomía del aprendiz durante el taller de identidad.',
  },
  {
    id: 'q5',
    competency: 'derechos_deberes',
    competencyLabel: 'Derechos y Deberes',
    articleRef: 'Reglamento · Derechos del Aprendiz',
    prompt:
      '¿Cuál de los siguientes corresponde a un derecho fundamental del aprendiz SENA?',
    options: [
      'Eximirse de las evaluaciones prácticas cuando tenga experiencia laboral previa sin certificar.',
      'Recibir formación profesional integral acorde con el programa, en ambientes seguros y con trato digno y respetuoso.',
      'Utilizar los equipos del centro para negocios personales fuera de guía de aprendizaje.',
      'Cambiar de ficha automáticamente sin trámite ante Coordinación Académica.',
    ],
    correctIndex: 1,
    explanation:
      'El aprendiz tiene derecho a recibir formación de calidad, ambientes seguros, evaluación objetiva, bienestar integral y respeto al debido proceso.',
    improvementRecommendation:
      'Socializar el mapa completo de derechos junto con los canales reales de Bienestar al Aprendiz y Representación.',
  },
  {
    id: 'q6',
    competency: 'derechos_deberes',
    competencyLabel: 'Derechos y Deberes',
    articleRef: 'Reglamento · Deberes del Aprendiz',
    prompt:
      'Frente al cuidado de los recursos y la seguridad en ambientes de formación, es deber obligatorio del aprendiz:',
    options: [
      'Usar los Elementos de Protección Personal (EPP) requeridos y hacer uso responsable de instalaciones, equipos y plataformas.',
      'Llevarse herramientas del taller a casa cuando requiera practicar el fin de semana sin autorización.',
      'Compartir su usuario y contraseña de Sofía Plus / LMS con compañeros para agilizar entregas.',
      'Portar el carné únicamente el día de la ceremonia de certificación.',
    ],
    correctIndex: 0,
    explanation:
      'El cumplimiento de normas SST, el porte de EPP, la custodia de credenciales personales y el cuidado de bienes públicos son deberes esenciales.',
    improvementRecommendation:
      'Realizar una verificación práctica de EPP y seguridad informática en la primera semana de ambiente.',
  },
  {
    id: 'q7',
    competency: 'faltas_proceso',
    competencyLabel: 'Faltas y Debido Proceso',
    articleRef: 'Reglamento · Deserción por Inasistencia',
    prompt:
      '¿Cuántos días consecutivos de inasistencia injustificada en formación presencial configuran causal para iniciar trámite de deserción?',
    options: [
      '1 día sin excusa.',
      '3 días consecutivos sin justificación.',
      '10 días continuos sin avisar.',
      'Solo al finalizar el trimestre completo.',
    ],
    correctIndex: 1,
    explanation:
      'La inasistencia injustificada durante tres (3) días consecutivos al centro o empresa activa el reporte y requerimiento por posible deserción.',
    improvementRecommendation:
      'Enfatizar con ejemplos reales el plazo de 3 días consecutivos y el canal oficial para radicar excusas médicas o laborales.',
  },
  {
    id: 'q8',
    competency: 'faltas_proceso',
    competencyLabel: 'Faltas y Debido Proceso',
    articleRef: 'Reglamento · Medidas Formativas y Comité',
    prompt:
      'Cuando un aprendiz comete una falta académica o disciplinaria que requiere estudio colegiado, ¿qué instancia analiza el caso y recomienda la sanción?',
    options: [
      'El vocero de la ficha de manera individual.',
      'El Comité de Evaluación y Seguimiento, garantizando el derecho a descargos y el debido proceso.',
      'Cualquier compañero designado por sorteo en el ambiente.',
      'El personal de vigilancia en la portería del centro.',
    ],
    correctIndex: 1,
    explanation:
      'El Comité de Evaluación y Seguimiento estudia el caso escuchando al aprendiz (descargos) y emite recomendación motivada al Subdirector de Centro.',
    improvementRecommendation:
      'Explicar paso a paso el flujo del debido proceso: medida formativa, plan de mejoramiento, Comité y recurso de reposición.',
  },
  {
    id: 'q9',
    competency: 'etapa_productiva',
    competencyLabel: 'Etapa Productiva y Novedades',
    articleRef: 'Reglamento · Alternativas Etapa Productiva',
    prompt:
      'Además del contrato de aprendizaje, ¿cuáles son alternativas válidas para desarrollar la etapa productiva en el SENA?',
    options: [
      'Únicamente presentar un examen escrito adicional al terminar la lectiva.',
      'Vinculación laboral afín, pasantía, proyecto productivo, apoyo a unidad productiva familiar o monitoría (previo aval).',
      'Trabajo informal no relacionado con el programa de formación.',
      'Asistir como oyente a otro programa técnico distinto.',
    ],
    correctIndex: 1,
    explanation:
      'El Reglamento contempla múltiples alternativas avaladas por Coordinación Académica para garantizar que el aprendiz aplique sus competencias en entorno real.',
    improvementRecommendation:
      'Invitar a un enlace de Etapa Productiva / Contrato de Aprendizaje durante la inducción para aclarar requisitos de cada alternativa.',
  },
  {
    id: 'q10',
    competency: 'etapa_productiva',
    competencyLabel: 'Etapa Productiva y Novedades',
    articleRef: 'Reglamento · Novedades Académicas',
    prompt:
      'Si un aprendiz enfrenta una situación médica o familiar que le impide continuar temporalmente, ¿qué novedad académica evita que pierda su cupo por deserción?',
    options: [
      'Dejar de asistir sin notificar y regresar seis meses después.',
      'Solicitar formalmente el aplazamiento justificado ante Coordinación Académica.',
      'Pedir al vocero que lo retire temporalmente de la lista del instructor.',
      'Inscribirse simultáneamente en otro programa para congelar el actual.',
    ],
    correctIndex: 1,
    explanation:
      'El aplazamiento es la novedad académica oficial mediante la cual el aprendiz solicita suspender temporalmente su proceso por fuerza mayor o caso fortuito debidamente soportado.',
    improvementRecommendation:
      'Repasar las novedades académicas en Sofía Plus (traslado, aplazamiento, reingreso y retiro voluntario) para evitar abandonos silenciosos.',
  },
];
