/**
 * Contenido de la línea de carrocerías térmicas (la palabra clave principal del sitio).
 * Revisar con Graas: materiales, alcance del equipo de frío y servicios reales.
 */

export const TERMICOS_FEATURES = [
  { icon: "snowflake", title: "Paneles isotérmicos", text: "Paneles de alta aislación para sostener la cadena de frío en cada viaje." },
  { icon: "droplets", title: "Terminación sanitaria", text: "Interiores lisos, fáciles de lavar y aptos para el transporte de alimentos." },
  { icon: "fan", title: "Listos para equipo de frío", text: "Estructura preparada para instalar el equipo de refrigeración." },
  { icon: "door", title: "Puertas a medida", text: "Traseras y laterales, con burletes y herrajes reforzados." },
  { icon: "ruler", title: "A medida de tu chasis", text: "Relevamos tu camión y diseñamos la carrocería según su uso y su carga." },
  { icon: "shield", title: "Certificado para homologar", text: "Se entregan con el certificado de fabricación para que hagas la homologación." },
] as const;

export const TERMICOS_USOS = [
  { icon: "milk", title: "Lácteos", text: "Distribución de leche, quesos y derivados." },
  { icon: "beef", title: "Carnes y frigoríficos", text: "Transporte de carnes, pollos y productos congelados." },
  { icon: "basket", title: "Alimentos y bebidas", text: "Reparto a comercios, supermercados y autoservicios." },
  { icon: "truck", title: "Reparto refrigerado", text: "Última milla y distribución urbana con frío." },
] as const;

export const TERMICOS_PROCESO = [
  { title: "Relevamos tu chasis", text: "Medimos el camión y conversamos sobre qué vas a transportar." },
  { title: "Diseñamos a medida", text: "Definimos medidas, puertas, aislación y accesorios." },
  { title: "Fabricamos en Crespo", text: "Construcción en nuestro taller del Parque Industrial." },
  { title: "Homologamos y entregamos", text: "Lista para trabajar, con service y repuestos en el mismo lugar." },
] as const;

/** Guía corta que explica el producto: texto real y útil, no relleno. */
export const TERMICOS_GUIA = [
  {
    h: "¿Qué es una carrocería térmica?",
    p: [
      "Una carrocería térmica es un furgón cerrado, montado sobre el chasis de un camión o utilitario, construido con paneles aislantes para que la temperatura de la carga cambie lo menos posible durante el viaje.",
      "Se usa para transportar alimentos frescos o congelados, lácteos, carnes, bebidas y cualquier producto que necesite cadena de frío. Puede trabajar sola, conservando la temperatura con la que se cargó la mercadería, o con un equipo de frío que la mantiene constante.",
    ],
  },
  {
    h: "Isotérmica, térmica o refrigerada: ¿cuál es la diferencia?",
    p: [
      "Isotérmica es la carrocería con aislación y sin equipo: mantiene la temperatura por un tiempo. Es la opción para repartos cortos.",
      "Refrigerada es una carrocería isotérmica con un equipo de frío instalado, que enfría y sostiene la temperatura durante todo el recorrido. En el día a día se las llama a las dos carrocerías térmicas o furgones térmicos.",
    ],
  },
  {
    h: "Cómo elegir tu carrocería térmica",
    p: [
      "Lo primero es qué vas a llevar y a qué temperatura: no es lo mismo repartir lácteos en la ciudad que transportar congelados a otra provincia. Eso define el espesor de la aislación y si hace falta equipo de frío.",
      "Después vienen las medidas, que dependen del chasis y del volumen de carga; las puertas (traseras, laterales o ambas) según cómo descargás; y los accesorios como cortinas, ganchos o estantes. En Graas lo definimos juntos a partir de tu camión.",
    ],
  },
];

export const TERMICOS_FAQ = [
  {
    q: "¿Para qué camiones fabrican carrocerías térmicas?",
    a: "Las fabricamos a medida de cada chasis. Antes de diseñar relevamos el vehículo para definir medidas, peso y tipo de puertas.",
  },
  {
    q: "¿La carrocería térmica incluye el equipo de frío?",
    a: "Entregamos la carrocería preparada para instalar el equipo de refrigeración. Consultanos por la provisión e instalación del equipo que necesites.",
  },
  {
    q: "¿Cuánto cuesta una carrocería térmica?",
    a: "Depende de las medidas, el espesor de la aislación, las puertas y los accesorios. Mandanos marca y modelo del chasis y qué vas a transportar, y te pasamos un presupuesto a medida.",
  },
  {
    q: "¿Se entregan homologadas?",
    a: "Cada carrocería se entrega con el certificado de fabricación para homologarla. Te explicamos los pasos y la documentación que necesitás.",
  },
  {
    q: "¿Reparan o reacondicionan carrocerías térmicas?",
    a: "Sí. En nuestro taller de Crespo hacemos reparaciones, cambio de paneles y puertas, y reacondicionamiento de furgones térmicos.",
  },
  {
    q: "¿Trabajan con clientes de otras ciudades y provincias?",
    a: "Sí. Estamos en Crespo, Entre Ríos, a 45 km de Paraná y a 70 km de Santa Fe. Atendemos toda la provincia y clientes de Santa Fe, Corrientes y Buenos Aires: coordinamos por WhatsApp para que traigas el chasis a la fábrica.",
  },
] as const;
