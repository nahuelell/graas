/**
 * Guías: artículos útiles sobre carrocerías térmicas. Suman búsquedas informativas
 * ("qué es", "diferencia", "cómo elegir") y enlazan a la página principal de térmicas.
 */
export type Guia = {
  slug: string;
  title: string;
  description: string;
  date: string; // ISO
  sections: { h: string; p: string[] }[];
};

export const GUIAS: Guia[] = [
  {
    slug: "que-es-una-carroceria-termica",
    title: "Qué es una carrocería térmica y cómo elegir la tuya",
    description:
      "Qué es una carrocería térmica, para qué se usa, qué la diferencia de una seca y qué tener en cuenta al encargarla: carga, temperatura, medidas, puertas y accesorios.",
    date: "2026-12-07",
    sections: [
      {
        h: "Qué es una carrocería térmica",
        p: [
          "Una carrocería térmica es un furgón cerrado que se monta sobre el chasis de un camión o utilitario y que está construido con paneles aislantes. Su trabajo es que la temperatura de la carga cambie lo menos posible mientras viaja.",
          "Por eso es la carrocería que usan quienes transportan alimentos frescos o congelados, lácteos, carnes, pollos, helados, bebidas y cualquier producto que necesite cadena de frío.",
        ],
      },
      {
        h: "En qué se diferencia de una carrocería seca",
        p: [
          "Una carrocería seca, como un furgón de chapa o un sider, protege la carga del sol y la lluvia, pero no la aísla de la temperatura exterior. La térmica, en cambio, tiene paredes, techo, piso y puertas aislados y burletes que cierran herméticamente.",
          "Además, el interior suele tener una terminación lisa y lavable, pensada para higienizarse seguido cuando se transportan alimentos.",
        ],
      },
      {
        h: "Qué definir antes de pedir presupuesto",
        p: [
          "Qué vas a transportar y a qué temperatura. No es lo mismo repartir lácteos en la ciudad que llevar congelados a otra provincia: eso define el espesor de la aislación y si hace falta equipo de frío.",
          "El chasis. Marca, modelo y distancia entre ejes determinan las medidas máximas y el peso que puede llevar la carrocería.",
          "Cómo cargás y descargás. Puertas traseras, laterales o ambas; si usás zorra o autoelevador; si necesitás cortinas para no perder frío al abrir.",
          "Accesorios. Ganchos para carne, estantes, rieles, iluminación interior, cajón de herramientas, guardabarros y luces reglamentarias.",
        ],
      },
      {
        h: "Por qué conviene una fábrica cerca",
        p: [
          "Una carrocería térmica se fabrica a medida del chasis, así que el camión tiene que ir a la fábrica. Tenerla cerca simplifica el relevamiento, la entrega y, sobre todo, el service: reparaciones, cambio de burletes o de paneles.",
          "En Carrocerías Graas fabricamos en el Parque Industrial de Crespo, Entre Ríos, a 45 km de Paraná y a 70 km de Santa Fe.",
        ],
      },
    ],
  },
  {
    slug: "carroceria-isotermica-o-refrigerada",
    title: "Carrocería isotérmica o refrigerada: diferencias y cuál te conviene",
    description:
      "Diferencias entre una carrocería isotérmica y una refrigerada, cuándo alcanza con la aislación y cuándo hace falta equipo de frío.",
    date: "2026-12-07",
    sections: [
      {
        h: "Carrocería isotérmica",
        p: [
          "Es una carrocería aislada, sin equipo de frío. Conserva la temperatura con la que se cargó la mercadería durante un tiempo, que depende de la aislación, de la temperatura exterior y de cuántas veces se abren las puertas.",
          "Es la opción habitual para repartos cortos, con producto que sale ya frío de la cámara y llega a destino en pocas horas.",
        ],
      },
      {
        h: "Carrocería refrigerada",
        p: [
          "Es una carrocería isotérmica con un equipo de frío instalado, que enfría el interior y mantiene la temperatura constante durante todo el recorrido.",
          "Hace falta cuando el viaje es largo, cuando se transportan congelados o cuando el producto no puede variar de temperatura en ningún momento.",
        ],
      },
      {
        h: "Cuál elegir",
        p: [
          "Si hacés reparto urbano de lácteos o alimentos frescos con muchas paradas cortas, muchas veces alcanza con una buena carrocería isotérmica. Si recorrés grandes distancias o llevás congelados, vas a necesitar equipo de frío.",
          "Una buena práctica es fabricar la carrocería preparada para equipo de frío aunque al principio no lo instales: así, si tu trabajo cambia, lo sumás sin modificar la estructura.",
        ],
      },
      {
        h: "Cómo lo resolvemos en Graas",
        p: [
          "Fabricamos carrocerías térmicas a medida en Crespo, Entre Ríos, preparadas para instalar el equipo de refrigeración. Contanos qué transportás y te recomendamos la opción que mejor se adapta a tu trabajo.",
        ],
      },
    ],
  },
];

export const getGuia = (slug: string) => GUIAS.find((g) => g.slug === slug) ?? null;
