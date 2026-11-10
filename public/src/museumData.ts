export interface OSConcept {
  term: string;
  definition: string;
}

export interface OSInfo {
  name: string;
  detail: string;
}

export interface Room {
  id: string;
  num: string;
  era: string;
  icon: string;
  title: string;
  subtitle: string;
  description: string;
  fact: string;
  systems: string[];
  systemDetails: OSInfo[];
  concepts: OSConcept[];
  accent: string;
  accentSoft: string;
  bg: string;
}

export const rooms: Room[] = [
  {
    id: 'texto',
    num: 'SALA 01 / 08',
    era: '1960 – 1980',
    icon: '/logo-texto.jpeg',
    title: 'Modo Texto',
    subtitle: 'Cuando las computadoras solo hablaban en texto',
    description:
      'Antes de las ventanas y los iconos, las computadoras solo hablaban en texto. En pantallas negras con letras verdes, los primeros sistemas operativos como Unix (1969) y MS-DOS (1981) obligaban al usuario a escribir comandos para hacer cualquier cosa. No había mouse, ni colores, ni ayuda visual: solo una línea parpadeante esperando órdenes. Fue la era de los expertos, donde cada tecla contaba y cada error se pagaba caro. Pero ahí, en esa oscuridad de fósforo verde, nació todo lo que vendría después.',
    fact: 'MS-DOS llegó a dominar cerca del 90% de los computadores personales durante los años 80.',
    systems: ['Unix', 'CP/M', 'MS-DOS', 'VMS'],
    systemDetails: [
      { name: 'Unix', detail: 'Creado en 1969 por Ken Thompson y Dennis Ritchie en Bell Labs. Es la base de Linux y macOS. Su filosofía: "haz una cosa y hazla bien".' },
      { name: 'MS-DOS', detail: 'Microsoft Disk Operating System (1981). Sistema de comandos que dominó el mercado de PCs en los 80. Base de las primeras versiones de Windows.' },
      { name: 'CP/M', detail: 'Sistema operativo de los años 70 para microcomputadoras. Predecesor de MS-DOS.' },
      { name: 'VMS', detail: 'Sistema operativo de Digital Equipment Corporation para mainframes y servidores.' },
    ],
    concepts: [
      { term: 'Unix', definition: 'Sistema operativo multitareas creado en 1969 por Bell Labs. Base de Linux y macOS.' },
      { term: 'CP/M', definition: 'Sistema operativo de los años 70 para microcomputadoras. Predecesor de MS-DOS.' },
      { term: 'MS-DOS', definition: 'Sistema operativo de Microsoft basado en comandos (1981). Dominó el mercado de PCs.' },
      { term: 'VMS', definition: 'Sistema operativo de Digital Equipment Corporation para mainframes y servidores.' },
      { term: 'CLI', definition: 'Interfaz de Línea de Comandos: solo texto, sin gráficos. El usuario escribe instrucciones.' },
    ],
    accent: '#00FF00',
    accentSoft: '#16A34A',
    bg: 'radial-gradient(circle at 50% 0%, rgba(0,255,0,0.10), transparent 60%), #020402',
  },
  {
    id: 'gui',
    num: 'SALA 02 / 08',
    era: '1980 – 1984',
    icon: '💻',
    title: 'Nacen las GUI',
    subtitle: 'La revolución de las ventanas',
    description:
      'En 1984, Apple cambió la historia con el Macintosh: por primera vez, el usuario común podía usar ventanas, iconos y un ratón. Ya no había que memorizar comandos: bastaba con hacer clic. Microsoft respondió con Windows 3.1 y luego con Windows 95, que se convirtió en un fenómeno cultural global. El botón Inicio, la barra de tareas y el escritorio tal como los conocemos nacieron aquí. La computadora dejó de ser una máquina de expertos para convertirse en una herramienta del hogar.',
    fact: 'Windows 95 vendió 7 millones de copias en solo cinco semanas tras su lanzamiento.',
    systems: ['Mac OS Classic', 'Windows 3.1', 'Windows 95', 'OS/2'],
    systemDetails: [
      { name: 'Mac OS Classic', detail: 'Sistema operativo de Apple para Macintosh (1984–2001). Introdujo la GUI al mercado masivo.' },
      { name: 'Windows 95', detail: 'Lanzado el 24 de agosto de 1995. Introdujo el botón Inicio, la barra de tareas y el escritorio moderno. Vendió 7 millones de copias en 5 semanas.' },
      { name: 'Windows 3.1', detail: 'Versión de Windows (1992) que popularizó la GUI en PCs. Gran éxito comercial.' },
      { name: 'OS/2', detail: 'Sistema operativo de IBM (1987) que compitió con Windows en los 90.' },
    ],
    concepts: [
      { term: 'GUI', definition: 'Interfaz Gráfica de Usuario: ventanas, iconos, menús y mouse. Reemplazó a los comandos.' },
      { term: 'Mac OS Classic', definition: 'Sistema operativo de Apple para Macintosh (1984–2001). Introdujo la GUI al mercado masivo.' },
      { term: 'Windows 3.1', definition: 'Versión de Windows (1992) que popularizó la GUI en PCs. Gran éxito comercial.' },
      { term: 'Windows 95', definition: 'Sistema operativo de Microsoft (1995) con botón Inicio, barra de tareas y multitarea.' },
      { term: 'OS/2', definition: 'Sistema operativo de IBM (1987) que compitió con Windows en los 90.' },
      { term: 'Ratón / Mouse', definition: 'Dispositivo de entrada que permite mover un cursor y hacer clic en la pantalla.' },
    ],
    accent: '#C0C0C0',
    accentSoft: '#000080',
    bg: 'radial-gradient(circle at 50% 0%, rgba(192,192,192,0.10), transparent 60%), #0a0a14',
  },
  {
    id: 'win95',
    num: 'SALA 03 / 08',
    era: '1990 – 2000',
    icon: '/logo-win95.jpeg',
    title: 'Windows 95',
    subtitle: 'El escritorio que cambió la computación',
    description:
      'Windows 95 marcó el momento en que la interfaz gráfica se convirtió en estándar mundial. Con su barra de tareas verde, su botón Inicio y la capacidad de apilar varias ventanas, permitió a cualquier persona usar una computadora sin conocimientos técnicos. El Bloc de notas, Paint y la Calculadora venían incluidos. Fue la democratización total del PC: en cinco semanas vendió 7 millones de copias y definió el escritorio moderno tal como lo conocemos hoy.',
    fact: 'Windows 95 incluía por primera vez Internet Explorer y el concepto de "Plug and Play" para instalar dispositivos sin reiniciar.',
    systems: ['Windows 95', 'Windows 98', 'Windows 3.1', 'OS/2 Warp'],
    systemDetails: [
      { name: 'Windows 95', detail: 'Lanzado el 24 de agosto de 1995. Introdujo el botón Inicio, la barra de tareas y el escritorio moderno. Vendió 7 millones de copias en 5 semanas.' },
      { name: 'Windows 98', detail: 'Sucesor de Windows 95 (1998). Mejoró el soporte USB y la integración con Internet.' },
      { name: 'Windows 3.1', detail: 'Versión de Windows (1992) que popularizó la GUI en PCs. Gran éxito comercial.' },
      { name: 'OS/2 Warp', detail: 'Versión de OS/2 de IBM (1994) que intentó competir con Windows 95.' },
    ],
    concepts: [
      { term: 'Botón Inicio', definition: 'Elemento de la barra de tareas de Windows 95 que abre el menú de programas y opciones.' },
      { term: 'Barra de tareas', definition: 'Banda inferior de la pantalla que muestra las ventanas abiertas y el reloj del sistema.' },
      { term: 'Plug and Play', definition: 'Tecnología de Windows 95 que detecta e instala dispositivos automáticamente.' },
      { term: 'Multitarea', definition: 'Capacidad de ejecutar varios programas a la vez, cada uno en su propia ventana.' },
      { term: 'Internet Explorer', definition: 'Navegador web incluido por primera vez en Windows 95.' },
    ],
    accent: '#22C55E',
    accentSoft: '#000080',
    bg: 'radial-gradient(circle at 50% 0%, rgba(34,197,94,0.12), transparent 60%), #060b16',
  },
  {
    id: 'xp',
    num: 'SALA 04 / 08',
    era: '2000 – 2010',
    icon: '/logo-xp.jpeg',
    title: 'Windows XP / Internet',
    subtitle: 'La masificación de Internet y la multimedia',
    description:
      'Windows XP marcó a toda una generación con su fondo de césped verde y su icónico sonido de inicio. Fue la era de los CD-ROM, los reproductores multimedia, los juegos en 3D y, sobre todo, la llegada de Internet al hogar. El navegador se convirtió en la ventana al mundo: millones de personas navegaron por primera vez, descargaron música y descubrieron la red. La computadora dejó de ser solo una herramienta de trabajo para volverse el centro multimedia y de comunicación de la familia.',
    fact: 'Windows XP fue el sistema operativo más longevo de Microsoft: estuvo activo oficialmente desde 2001 hasta 2014.',
    systems: ['Windows XP', 'Mac OS X', 'Ubuntu', 'BeOS'],
    systemDetails: [
      { name: 'Windows XP', detail: 'Lanzado en 2001. Famoso por su estabilidad y su fondo de césped verde (Bliss). Fue el SO más longevo de Microsoft: 13 años de soporte oficial.' },
      { name: 'Mac OS X', detail: 'Sistema operativo de Apple basado en Unix (2001). Introdujo la interfaz Aqua.' },
      { name: 'Ubuntu', detail: 'Distribución de Linux (2004) que popularizó el software libre en el escritorio.' },
      { name: 'BeOS', detail: 'Sistema operativo multimedia (1995) conocido por su velocidad y capacidad para audio/video.' },
    ],
    concepts: [
      { term: 'Windows XP', definition: 'Sistema operativo de Microsoft (2001–2014). Famoso por su estabilidad y diseño colorido.' },
      { term: 'Mac OS X', definition: 'Sistema operativo de Apple basado en Unix (2001). Introdujo la interfaz Aqua.' },
      { term: 'Ubuntu', definition: 'Distribución de Linux (2004) que popularizó el software libre en el escritorio.' },
      { term: 'Multimedia', definition: 'Integración de texto, audio, video, gráficos y animación en un mismo sistema.' },
      { term: 'Navegador web', definition: 'Programa que permite ver páginas de Internet (Internet Explorer, Firefox).' },
      { term: 'CD-ROM', definition: 'Disco compacto de solo lectura que almacenaba hasta 700 MB de datos, música o video.' },
    ],
    accent: '#3B82F6',
    accentSoft: '#22C55E',
    bg: 'radial-gradient(circle at 50% 0%, rgba(59,130,246,0.14), transparent 60%), #060b16',
  },
  {
    id: 'movil',
    num: 'SALA 05 / 08',
    era: '2005 – 2015',
    icon: '/logo-movil.jpeg',
    title: 'Movilidad y Táctil',
    subtitle: 'El mundo en la palma de la mano',
    description:
      'El iPhone en 2007 y Android en 2008 redefinieron lo que significaba un sistema operativo. Ya no bastaba con funcionar en una computadora: había que caber en un bolsillo, responder al tacto y durar todo un día de batería. Las apps se convirtieron en el nuevo ecosistema, y las tiendas de aplicaciones transformaron la economía digital. BlackBerry y Windows Phone intentaron competir, pero la batalla quedó entre dos gigantes: iOS y Android. El mundo entero se mudó a la palma de la mano.',
    fact: 'En 2010, Android superó a iOS en cuota de mercado global y nunca volvió a mirar atrás.',
    systems: ['Android', 'iOS', 'Windows Phone', 'BlackBerry OS'],
    systemDetails: [
      { name: 'Android', detail: 'Lanzado en 2008 por Google. Basado en Linux. Hoy es el SO móvil más usado del mundo, con más del 70% de cuota de mercado global.' },
      { name: 'iOS', detail: 'Lanzado en 2007 con el primer iPhone. Conocido por su fluidez, seguridad y ecosistema cerrado. Solo funciona en dispositivos Apple.' },
      { name: 'Windows Phone', detail: 'Sistema operativo móvil de Microsoft (2010–2017) con interfaz de mosaicos.' },
      { name: 'BlackBerry OS', detail: 'Sistema operativo de Research In Motion (1999) famoso por su teclado físico y correo push.' },
    ],
    concepts: [
      { term: 'Android', definition: 'Sistema operativo móvil de Google basado en Linux (2008). Líder global en smartphones.' },
      { term: 'iOS', definition: 'Sistema operativo móvil de Apple para iPhone (2007). Conocido por su fluidez y seguridad.' },
      { term: 'Windows Phone', definition: 'Sistema operativo móvil de Microsoft (2010–2017) con interfaz de mosaicos.' },
      { term: 'BlackBerry OS', definition: 'Sistema operativo de Research In Motion (1999) famoso por su teclado físico y correo push.' },
      { term: 'App', definition: 'Aplicación móvil descargable desde una tienda digital (App Store, Google Play).' },
      { term: 'Pantalla táctil', definition: 'Tecnología que permite interactuar con el dispositivo tocando la pantalla directamente.' },
    ],
    accent: '#EC4899',
    accentSoft: '#06B6D4',
    bg: 'radial-gradient(circle at 50% 0%, rgba(236,72,153,0.14), transparent 60%), #0e0712',
  },
  {
    id: 'asistente',
    num: 'SALA 06 / 08',
    era: '2015 – 2020',
    icon: '/logo-voz.jpeg',
    title: 'Asistentes de Voz',
    subtitle: 'Hablar con la máquina',
    description:
      'Siri, Google Assistant y Alexa cambiaron la forma de interactuar con la tecnología: ya no hacías clic, hablabas. Los asistentes de voz se integraron en el sistema operativo y permitieron preguntar la hora, poner música, crear recordatorios o saber el clima con una simple frase. La pantalla dejó de ser el único canal de comunicación: el micrófono y el altavoz se volvieron tan importantes como el teclado. Fue el primer paso hacia una IA que no espera órdenes, sino que conversa contigo.',
    fact: 'Siri se lanzó en 2011 con el iPhone 4S y fue el primer asistente de voz integrado en un sistema operativo móvil masivo.',
    systems: ['Siri (Apple)', 'Google Assistant', 'Amazon Alexa', 'Microsoft Cortana'],
    systemDetails: [
      { name: 'Siri', detail: 'Asistente de voz de Apple lanzado en 2011 con el iPhone 4S. Pionero en integrar voz en el sistema operativo móvil.' },
      { name: 'Google Assistant', detail: 'Asistente de Google lanzado en 2016. Integrado en Android, Chrome OS y dispositivos del hogar.' },
      { name: 'Amazon Alexa', detail: 'Asistente de voz de Amazon (2014) presente en los altavoces Echo y dispositivos del hogar conectado.' },
      { name: 'Microsoft Cortana', detail: 'Asistente de Microsoft (2014) integrado en Windows 10. Descontinuado en 2023.' },
    ],
    concepts: [
      { term: 'Asistente de voz', definition: 'IA que entiende comandos hablados o escritos y responde en lenguaje natural.' },
      { term: 'Siri', definition: 'Asistente de voz de Apple lanzado en 2011. Pionero en sistemas operativos móviles.' },
      { term: 'Reconocimiento de voz', definition: 'Tecnología que convierte el habla en texto que la computadora puede procesar.' },
      { term: 'Procesamiento de lenguaje natural', definition: 'Capacidad de la IA para entender y generar lenguaje humano.' },
      { term: 'Casa inteligente', definition: 'Hogar con dispositivos conectados que se controlan por voz o desde el teléfono.' },
    ],
    accent: '#A855F7',
    accentSoft: '#22D3EE',
    bg: 'radial-gradient(circle at 50% 0%, rgba(168,85,247,0.16), transparent 60%), #0a0714',
  },
  {
    id: 'generativa',
    num: 'SALA 07 / 08',
    era: '2020 – Presente',
    icon: '/logo-ia.jpeg',
    title: 'IA Generativa',
    subtitle: 'El sistema operativo que crea contigo',
    description:
      'La inteligencia artificial dejó de responder comandos para empezar a crear: imágenes, textos, código y organizar información automáticamente. Copilot en Windows, ChatGPT y Gemini ya no solo ejecutan lo que pides: generan cosas que no existían antes. El sistema operativo pasó de ser una herramienta pasiva a un colaborador activo que resume, diseña y ordena por ti. La frontera entre usuario y creador se difumina: ahora basta con describir lo que imaginas y la máquina lo materializa.',
    fact: 'ChatGPT alcanzó 100 millones de usuarios en solo dos meses tras su lanzamiento, convirtiéndose en la aplicación de consumo con crecimiento más rápido de la historia.',
    systems: ['Windows 11 + Copilot', 'ChatGPT', 'Google Gemini', 'Apple Intelligence'],
    systemDetails: [
      { name: 'Copilot', detail: 'Asistente de IA integrado en Windows 11. Puede escribir, resumir, generar imágenes y automatizar tareas. Basado en modelos de OpenAI.' },
      { name: 'ChatGPT', detail: 'Chatbot de OpenAI lanzado en 2022. Puede generar texto, código, imágenes y mantener conversaciones complejas.' },
      { name: 'Google Gemini', detail: 'Modelo de IA de Google que procesa texto, imágenes, audio y video. Integrado en Android y los servicios de Google.' },
      { name: 'Apple Intelligence', detail: 'Sistema de IA de Apple (2024). Integrado en macOS, iOS e iPadOS. Procesa datos en el dispositivo para proteger la privacidad.' },
    ],
    concepts: [
      { term: 'IA generativa', definition: 'IA que crea contenido nuevo (texto, imágenes, código) a partir de una descripción o prompt.' },
      { term: 'Prompt', definition: 'Instrucción escrita que se le da a una IA para que genere algo (texto, imagen, código).' },
      { term: 'Copilot', definition: 'Asistente de IA integrado en Windows 11 que ayuda a escribir, resumir y generar contenido.' },
      { term: 'Modelo de lenguaje', definition: 'Sistema entrenado con grandes volúmenes de texto que predice y genera lenguaje coherente.' },
      { term: 'Alucinación', definition: 'Error de la IA cuando genera información falsa con apariencia de ser correcta.' },
      { term: 'Prompt engineering', definition: 'Arte de escribir instrucciones efectivas para obtener mejores resultados de una IA.' },
    ],
    accent: '#6366F1',
    accentSoft: '#A855F7',
    bg: 'radial-gradient(circle at 50% 0%, rgba(99,102,241,0.16), transparent 60%), #080712',
  },
  // ▼▼▼ SALA 08 — NUEVA ▼▼▼
  {
    id: 'procesos',
    num: 'SALA 08 / 08',
    era: '1960 – Presente',
    icon: '⚙️',
    title: 'Procesos y Planificación',
    subtitle: 'El arte de decidir quién usa la CPU',
    description:
  'Imagina que tienes tres aplicaciones abiertas —un editor, música y una descarga— y una sola CPU. Solo una puede ejecutarse en cada instante. ¿Cuál va primero? ¿Por cuánto tiempo? ¿Qué pasa si el editor se bloquea esperando que escribas? El planificador del sistema operativo es quien responde esas preguntas, miles de veces por segundo. En esta sala vas a ver cómo lo hace, entenderás los cinco estados por los que pasa cada proceso, y podrás probar tú mismo los cinco algoritmos que usan los sistemas operativos reales para repartir el tiempo de CPU.',
    fact:
  'Tu computadora tiene cientos de procesos "vivos" ahora mismo —WhatsApp, el antivirus, el navegador, el reloj— y la CPU solo ejecuta uno por núcleo a la vez. El planificador los alterna en milisegundos tan rápido que parece magia.',
    systems: ['Unix', 'Linux', 'Windows NT', 'RTOS (FreeRTOS)'],
    systemDetails: [
      { name: 'Unix (1969)', detail: 'Introdujo el proceso, fork(), señales y planificación por prioridades. Base conceptual de casi todos los SO modernos.' },
      { name: 'Linux', detail: 'Planificador CFS (Completely Fair Scheduler), semáforos POSIX, mutex, memoria compartida (shm) y futex. Multitarea real y masiva.' },
      { name: 'Windows NT', detail: 'Modelo de procesos y threads con objetos, prioridades (32 niveles) y planificación multinivel con realimentación.' },
      { name: 'RTOS (FreeRTOS, VxWorks)', detail: 'Planificación en tiempo real con prioridades estrictas y deadlines. Aquí el planificador es determinista y medible.' },
    ],
    concepts: [
      { term: 'Proceso', definition: 'Programa en ejecución con su propio espacio de memoria, estado y recursos asignados por el SO.' },
      { term: 'PCB (Process Control Block)', definition: 'Estructura del SO con el estado del proceso: PID, PC, registros, prioridad, memoria, archivos abiertos.' },
      { term: 'Estados del proceso', definition: 'Nuevo → Listo → Ejecutando → Bloqueado → Terminado, con transiciones controladas por el planificador y los eventos de E/S.' },
      { term: 'Cambio de contexto', definition: 'Guardar el PCB del proceso saliente y restaurar el del entrante. Tiene costo (overhead) y conviene minimizarlo.' },
      { term: 'FCFS', definition: 'First Come First Served: el primero en llegar corre primero. Simple pero puede generar efecto convoy.' },
      { term: 'SJF', definition: 'Shortest Job First: primero el de menor ráfaga. Óptimo en espera promedio pero puede causar inanición.' },
      { term: 'Round Robin', definition: 'Cada proceso recibe un quantum de tiempo y vuelve a la cola. Justo y apropiativo; el quantum define el trade-off.' },
      { term: 'Prioridades', definition: 'El proceso con mayor prioridad corre primero. Requiere envejecimiento (aging) para evitar inanición.' },
      { term: 'Colas multinivel', definition: 'Varias colas con políticas distintas (ej. interactivos vs batch). Los procesos se asignan según su tipo.' },
      { term: 'Semáforo / Mutex', definition: 'Mecanismos de sincronización: wait/signal en semáforos, lock/unlock en mutex. Garantizan exclusión mutua en la sección crítica.' },
      { term: 'Memoria compartida', definition: 'Región de memoria accesible por varios procesos. Rápida, pero requiere sincronización explícita.' },
      { term: 'Throughput / Uso de CPU', definition: 'Métricas globales: procesos completados por unidad de tiempo y % del tiempo en que la CPU estuvo ocupada.' },
    ],
    accent: '#22D3EE',
    accentSoft: '#0E7490',
    bg: 'radial-gradient(circle at 50% 0%, rgba(34,211,238,0.14), transparent 60%), #06090f',
  },
];

export const futureRoom = {
  id: 'futuro',
  title: '¿Qué viene después?',
  subtitle: 'El futuro del sistema operativo',
  icon: '🌌',
  description:
    'El futuro apunta a sistemas operativos neuronales capaces de adaptarse completamente al usuario, interfaces cerebro-computadora que eliminen teclados y ratones, y asistentes tan integrados que serán indistinguibles del propio sistema. Quizás el próximo sistema operativo no se instale: se entrene. Y quizás, algún día, dejemos de hablar de "usar" una computadora para simplemente pensar con ella. La frontera entre humano y máquina se dibuja, y el museo se prepara para su próxima sala.',
  fact: 'Investigaciones actuales ya prueban interfaces que traducen señales cerebrales en comandos para el sistema operativo.',
  concepts: [
    { term: 'SO neuronales', definition: 'Sistemas operativos basados en redes neuronales que aprenden y se adaptan al usuario.' },
    { term: 'Interfaces cerebro-computadora (BCI)', definition: 'Tecnología que conecta el cerebro humano directamente con una computadora, sin teclado ni mouse.' },
    { term: 'Asistentes anticipatorios', definition: 'IA que predice lo que necesitas antes de que lo pidas, basándose en tus hábitos.' },
    { term: 'Computación ambiental', definition: 'Tecnología integrada en el entorno que responde a la presencia y necesidades del usuario sin que este lo note.' },
  ],
};

export const timeline = [
  { year: '1960', label: 'Texto' },
  { year: '1980', label: 'GUI' },
  { year: '1990', label: 'Win 95' },
  { year: '2000', label: 'XP' },
  { year: '2005', label: 'Móvil' },
  { year: '2015', label: 'Voz' },
  { year: '2020', label: 'IA' },
  { year: '2024', label: 'Procesos' },
];

export const glossary = [
  { term: 'Sistema Operativo (SO)', definition: 'Software principal que gestiona el hardware y permite usar la computadora. Intermediario entre usuario y máquina.' },
  { term: 'CLI', definition: 'Interfaz de Línea de Comandos. Solo texto, sin gráficos. El usuario escribe instrucciones.' },
  { term: 'GUI', definition: 'Interfaz Gráfica de Usuario. Ventanas, iconos, menús y mouse.' },
  { term: 'Kernel', definition: 'Núcleo del sistema operativo. Gestiona la memoria, el procesador y los dispositivos.' },
  { term: 'Multitarea', definition: 'Capacidad de ejecutar varios programas a la vez.' },
  { term: 'Multiusuario', definition: 'Capacidad de que varios usuarios usen el sistema al mismo tiempo.' },
  { term: 'Driver', definition: 'Programa que permite al SO comunicarse con un dispositivo (impresora, mouse, etc.).' },
  { term: 'Proceso', definition: 'Programa en ejecución con su propio espacio de memoria y estado.' },
  { term: 'PCB', definition: 'Bloque de Control de Proceso: estructura del SO que guarda el estado del proceso (PID, PC, registros).' },
  { term: 'Planificador de CPU', definition: 'Componente del SO que decide qué proceso se ejecuta y por cuánto tiempo.' },
  { term: 'FCFS / SJF / RR', definition: 'Algoritmos de planificación: First Come First Served, Shortest Job First y Round Robin.' },
  { term: 'Semáforo / Mutex', definition: 'Mecanismos de sincronización entre procesos para evitar condiciones de carrera.' },
  { term: 'Prompt', definition: 'Instrucción escrita que se le da a una IA para que genere algo (texto, imagen, código).' },
  { term: 'Nube', definition: 'Servidores remotos donde se almacenan datos y se ejecutan programas.' },
  { term: 'App', definition: 'Aplicación móvil descargable desde una tienda digital.' },
  { term: 'IA', definition: 'Inteligencia Artificial. Tecnología que simula la inteligencia humana.' },
  { term: 'IA generativa', definition: 'IA que crea contenido nuevo (texto, imágenes, código) a partir de una descripción.' },
  { term: 'BCI', definition: 'Interfaz Cerebro-Computadora. Conexión directa entre el cerebro y una máquina.' },
  { term: 'Asistente de voz', definition: 'IA que entiende comandos hablados o escritos y responde en lenguaje natural.' },
  { term: 'Museo digital', definition: 'Experiencia interactiva online tipo museo físico.' },
  { term: 'One-page', definition: 'Página web de una sola página con scroll vertical.' },
  { term: 'Responsive', definition: 'Diseño que se adapta a cualquier tamaño de pantalla.' },
  { term: 'Prompt engineering', definition: 'Arte de escribir instrucciones efectivas para una IA.' },
];

export const floatingLogos = [
  'MS-DOS', 'Unix', 'Macintosh', 'Windows 95', 'Windows XP',
  'macOS', 'Android', 'iOS', 'Ubuntu', 'ChatGPT',
  'FCFS', 'Round Robin', 'Mutex', 'PCB',
];

export const navItems = [
  { id: 'texto', label: 'Texto' },
  { id: 'gui', label: 'GUI' },
  { id: 'win95', label: 'Win 95' },
  { id: 'xp', label: 'XP' },
  { id: 'movil', label: 'Móvil' },
  { id: 'asistente', label: 'Voz' },
  { id: 'generativa', label: 'IA' },
  { id: 'procesos', label: 'Procesos' }, // ← nuevo
];