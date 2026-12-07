/**
 * Zonas para las páginas "Carrocerías térmicas en <ciudad>".
 * Cada una tiene texto propio (Google penaliza las páginas por ciudad que solo cambian el nombre).
 * Las distancias son aproximadas por ruta desde la fábrica en Crespo: verificarlas y ajustarlas si hace falta.
 */

export type Zona = {
  slug: string;
  ciudad: string;
  provincia: "Entre Ríos" | "Santa Fe" | "Corrientes" | "Buenos Aires";
  km: number; // distancia aproximada por ruta desde Crespo
  ruta: string; // cómo se llega
  perfil: string; // párrafo propio de la zona
  cercanas: string[]; // localidades cercanas que también se mencionan
};

export const ZONAS: Zona[] = [
  // ── Entre Ríos ──────────────────────────────────────────────
  {
    slug: "crespo",
    ciudad: "Crespo",
    provincia: "Entre Ríos",
    km: 0,
    ruta: "Nuestra fábrica está en el Parque Industrial de Crespo, sobre la Ruta Nacional 12.",
    perfil:
      "Crespo, conocida como la Capital Nacional de la Avicultura, mueve todos los días alimentos que necesitan cadena de frío. Fabricamos acá desde 1985, así que podés ver tu carrocería térmica mientras se construye y resolver cualquier service a pocas cuadras.",
    cercanas: ["Ramírez", "Libertador San Martín", "Seguí", "Aldea Protestante", "Aldea Valle María"],
  },
  {
    slug: "parana",
    ciudad: "Paraná",
    provincia: "Entre Ríos",
    km: 45,
    ruta: "Desde Paraná son unos 45 km por la Ruta Nacional 12 hasta el Parque Industrial de Crespo.",
    perfil:
      "En la capital entrerriana el reparto urbano de alimentos, lácteos y bebidas exige furgones que aíslen bien y se limpien rápido. Diseñamos carrocerías térmicas para camiones de distribución que entran y salen de la ciudad todo el día.",
    cercanas: ["Oro Verde", "San Benito", "Colonia Avellaneda", "Sauce Montrull", "Viale"],
  },
  {
    slug: "diamante",
    ciudad: "Diamante",
    provincia: "Entre Ríos",
    km: 45,
    ruta: "Desde Diamante son unos 45 km hasta Crespo por rutas provinciales.",
    perfil:
      "Para productores y distribuidores del oeste entrerriano, tener la fábrica a menos de una hora simplifica todo: el relevamiento del chasis, las pruebas y el service posterior.",
    cercanas: ["Strobel", "General Ramírez", "Valle María", "Aldea Spatzenkutter"],
  },
  {
    slug: "nogoya",
    ciudad: "Nogoyá",
    provincia: "Entre Ríos",
    km: 55,
    ruta: "Desde Nogoyá son unos 55 km hacia el norte por la Ruta Nacional 12.",
    perfil:
      "Nogoyá está en plena cuenca lechera entrerriana, donde el transporte de leche, quesos y derivados necesita furgones isotérmicos confiables. Fabricamos carrocerías térmicas a medida para tambos, usinas y distribuidores de la zona.",
    cercanas: ["Lucas González", "Hernández", "Aranguren", "Don Cristóbal"],
  },
  {
    slug: "victoria",
    ciudad: "Victoria",
    provincia: "Entre Ríos",
    km: 115,
    ruta: "Desde Victoria son unos 115 km pasando por Nogoyá por la Ruta Nacional 12.",
    perfil:
      "Victoria conecta Entre Ríos con Rosario por el puente, y muchos transportistas de la zona trabajan entre las dos provincias. Una carrocería térmica bien aislada marca la diferencia en esos recorridos largos.",
    cercanas: ["Rosario del Tala", "Antelo", "Laguna del Pescado"],
  },
  {
    slug: "gualeguay",
    ciudad: "Gualeguay",
    provincia: "Entre Ríos",
    km: 140,
    ruta: "Desde Gualeguay son unos 140 km pasando por Nogoyá.",
    perfil:
      "En el sur entrerriano la producción agropecuaria y la distribución de alimentos necesitan furgones térmicos que aguanten caminos rurales y rutas. Los fabricamos a medida de cada chasis.",
    cercanas: ["Galarza", "General Galarza", "Larroque"],
  },
  {
    slug: "villaguay",
    ciudad: "Villaguay",
    provincia: "Entre Ríos",
    km: 165,
    ruta: "Desde Villaguay son unos 165 km por la Ruta Nacional 18 hasta Paraná y luego a Crespo.",
    perfil:
      "En el centro de la provincia, la avicultura y la distribución regional piden carrocerías térmicas resistentes y fáciles de higienizar. Te asesoramos según lo que transportás.",
    cercanas: ["Villa Clara", "Jubileo", "Villa Domínguez", "San Salvador"],
  },
  {
    slug: "la-paz",
    ciudad: "La Paz",
    provincia: "Entre Ríos",
    km: 200,
    ruta: "Desde La Paz son unos 200 km bajando por la Ruta Nacional 12.",
    perfil:
      "Para el norte entrerriano hacemos carrocerías térmicas pensadas para recorridos largos, con aislación que mantiene la temperatura entre una entrega y otra.",
    cercanas: ["Santa Elena", "Bovril", "Hasenkamp", "Federal"],
  },
  {
    slug: "gualeguaychu",
    ciudad: "Gualeguaychú",
    provincia: "Entre Ríos",
    km: 230,
    ruta: "Desde Gualeguaychú son unos 230 km por la Ruta Nacional 14 y la Ruta Nacional 12.",
    perfil:
      "Gualeguaychú tiene un parque industrial muy activo y está a mitad de camino entre Buenos Aires y el resto del Litoral. Fabricamos furgones térmicos para empresas de alimentos y logística de la zona.",
    cercanas: ["Larroque", "Urdinarrain", "Pueblo Belgrano", "Ceibas"],
  },
  {
    slug: "concepcion-del-uruguay",
    ciudad: "Concepción del Uruguay",
    provincia: "Entre Ríos",
    km: 280,
    ruta: "Desde Concepción del Uruguay son unos 280 km cruzando la provincia por la Ruta Nacional 18 o la 14.",
    perfil:
      "La costa del Uruguay concentra frigoríficos avícolas y empresas de alimentos que dependen de la cadena de frío. Diseñamos carrocerías térmicas para ese trabajo diario.",
    cercanas: ["Colón", "San José", "Caseros", "Basavilbaso"],
  },
  {
    slug: "concordia",
    ciudad: "Concordia",
    provincia: "Entre Ríos",
    km: 280,
    ruta: "Desde Concordia son unos 280 km por la Ruta Nacional 18.",
    perfil:
      "Concordia es el corazón de la citricultura entrerriana, donde la fruta fresca viaja mejor con temperatura controlada. Fabricamos furgones térmicos a medida para productores y distribuidores.",
    cercanas: ["Chajarí", "Federación", "Los Charrúas", "Estancia Grande"],
  },
  // ── Santa Fe ────────────────────────────────────────────────
  {
    slug: "santa-fe",
    ciudad: "Santa Fe",
    provincia: "Santa Fe",
    km: 70,
    ruta: "Desde Santa Fe son unos 70 km: cruzás el Túnel Subfluvial hacia Paraná y seguís por la Ruta 12 hasta Crespo.",
    perfil:
      "Del otro lado del túnel, Santa Fe capital y su área metropolitana tienen una demanda constante de distribución refrigerada. Estamos a poco más de una hora para que traigas tu chasis a la fábrica.",
    cercanas: ["Santo Tomé", "Recreo", "San José del Rincón", "Sauce Viejo", "Esperanza"],
  },
  {
    slug: "rafaela",
    ciudad: "Rafaela",
    provincia: "Santa Fe",
    km: 165,
    ruta: "Desde Rafaela son unos 165 km vía Santa Fe y el Túnel Subfluvial.",
    perfil:
      "Rafaela está en el centro de la cuenca lechera santafesina. Para el transporte de leche y derivados fabricamos carrocerías térmicas que cuidan el producto y resisten el uso intensivo.",
    cercanas: ["Sunchales", "Esperanza", "Frontera", "Susana"],
  },
  {
    slug: "rosario",
    ciudad: "Rosario",
    provincia: "Santa Fe",
    km: 180,
    ruta: "Desde Rosario son unos 180 km cruzando el puente Rosario–Victoria y siguiendo por la Ruta 12.",
    perfil:
      "Rosario es uno de los grandes polos logísticos del país. Con el puente a Victoria, Crespo queda más cerca de lo que parece para fabricar o reparar tu carrocería térmica.",
    cercanas: ["Funes", "Granadero Baigorria", "Villa Gobernador Gálvez", "Pérez"],
  },
  // ── Otras provincias ────────────────────────────────────────
  {
    slug: "corrientes",
    ciudad: "Corrientes",
    provincia: "Corrientes",
    km: 600,
    ruta: "Desde Corrientes son unos 600 km bajando por la Ruta Nacional 12.",
    perfil:
      "Para el NEA fabricamos carrocerías térmicas pensadas para el calor y los trayectos largos. Coordinamos por WhatsApp el relevamiento y los tiempos para que el viaje hasta Crespo valga la pena.",
    cercanas: ["Goya", "Esquina", "Bella Vista", "Resistencia"],
  },
  {
    slug: "buenos-aires",
    ciudad: "Buenos Aires",
    provincia: "Buenos Aires",
    km: 480,
    ruta: "Desde Buenos Aires son unos 480 km por la Ruta Nacional 14 o vía Rosario y el puente a Victoria.",
    perfil:
      "Para empresas de distribución del AMBA y el norte bonaerense, fabricar en Crespo es una alternativa a medida y con trato directo con la fábrica. Te asesoramos a distancia y coordinamos la visita.",
    cercanas: ["Zárate", "Campana", "San Nicolás", "Pilar"],
  },
];

export const getZona = (slug: string) => ZONAS.find((z) => z.slug === slug) ?? null;
export const zonasPorProvincia = () =>
  (["Entre Ríos", "Santa Fe", "Corrientes", "Buenos Aires"] as const).map((p) => ({ provincia: p, zonas: ZONAS.filter((z) => z.provincia === p) }));

export const kmText = (z: Zona) => (z.km === 0 ? "en la misma ciudad" : `a unos ${z.km} km`);
