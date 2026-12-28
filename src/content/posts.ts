import type { Locale } from "@/messages";
import guides from "./guides.json";

export interface PostImage {
  src: string;
  width: number;
  height: number;
  credit: string;
  license: string;
  sourceUrl: string;
  alt: Record<Locale, string>;
  caption: Record<Locale, string>;
}

export interface InlinePostImage extends PostImage {
  afterIndex: number;
}

/** Coleção de conteúdo editorial simples (sem banco). Itens marcados sample=true são exemplos. */
export interface Post {
  updated?: string;
  sources?: { name: string; url: string; names?: Partial<Record<Locale, string>> }[];
  related?: string[];
  guide?: Record<Locale, { sections: { heading: string; paragraphs: string[] }[]; faq: string[][] }>;
  slug: string;
  kind: "blog" | "reco";
  date: string;
  sample: boolean;
  beachPointId?: number;
  image: PostImage;
  inlineImages?: InlinePostImage[];
  t: Record<Locale, { title: string; summary: string; body: string[] }>;
}

const basePosts: Post[] = [
  {
    slug: "como-ler-o-relatorio-do-ima",
    kind: "blog",
    date: "2026-12-13",
    sample: false,
    image: {
      src: "/images/blog/praia-campeche-floripa.webp",
      width: 1280,
      height: 853,
      credit: "Daniel Vianna / MTur Destinos",
      license: "Domínio público",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:DanielVianna_Praia_do_Campeche_Florianopolis_SC_(41528477152).jpg",
      alt: {
        pt: "Beira-mar da Praia do Campeche em Florianópolis com ondas suaves e aves na areia.",
        es: "Orilla de la Praia do Campeche en Florianópolis con olas suaves y aves sobre la arena.",
        en: "Shoreline of Praia do Campeche in Florianópolis with gentle surf and shorebirds on the sand.",
        ru: "Берег пляжа Прая-ду-Кампеши во Флорианополисе с волнами и птицами на песке.",
      },
      caption: {
        pt: "Praia do Campeche, Florianópolis: cada ponto de coleta do IMA avalia um trecho específico da orla.",
        es: "Praia do Campeche, Florianópolis: cada punto de muestreo del IMA evalúa un tramo específico.",
        en: "Praia do Campeche, Florianópolis: each IMA sampling point covers a specific stretch of shore.",
        ru: "Пляж Кампеши, Флорианополис: каждая точка отбора IMA оценивает конкретный участок берега.",
      },
    },
    t: {
      pt: { title: "Como ler o relatório de balneabilidade do IMA", summary: "Própria, imprópria e o que a data da coleta quer dizer.", body: ["O IMA/SC coleta amostras de água semanalmente no verão e classifica cada ponto como próprio ou impróprio segundo a resolução Conama 274/2000.", "A condição vale para a data da coleta: depois de chuva forte, evite pontos perto de rios e canais mesmo que estejam próprios."] },
      es: { title: "Cómo leer el informe de balneabilidad del IMA", summary: "Apta, no apta y qué significa la fecha de la muestra.", body: ["El IMA/SC toma muestras de agua cada semana en verano y clasifica cada punto como apto o no apto según la resolución Conama 274/2000.", "La condición vale para la fecha de la muestra: después de lluvias fuertes, evita puntos cerca de ríos y canales aunque estén aptos."] },
      en: { title: "How to read the IMA bathing water report", summary: "Suitable, unsuitable and what the sample date means.", body: ["IMA/SC samples the water weekly in summer and classifies each point as suitable or not under Conama resolution 274/2000.", "The status refers to the sample date: after heavy rain, avoid points near rivers and canals even if they are suitable."] },
      ru: { title: "Как читать отчёт IMA о качестве воды", summary: "Пригодно, непригодно и что значит дата пробы.", body: ["Летом IMA/SC еженедельно отбирает пробы воды и классифицирует каждую точку по резолюции Conama 274/2000.", "Статус относится к дате пробы: после сильного дождя избегайте точек рядом с реками и каналами."] },
    },
  },
  {
    slug: "praias-para-dias-de-vento-sul",
    kind: "reco",
    date: "2026-12-13",
    sample: false,
    beachPointId: 35,
    image: {
      src: "/images/blog/praia-jurere-forte-floripa.webp",
      width: 1280,
      height: 720,
      credit: "Douglas da Silva Braga",
      license: "CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Jurere_praia_do_forte.jpg",
      alt: {
        pt: "Vista do mar calmo da baía norte entre Jurerê e Praia do Forte, em Florianópolis.",
        es: "Vista del mar calmo de la bahía norte entre Jurerê y Praia do Forte, en Florianópolis.",
        en: "Calm north bay waters between Jurerê and Praia do Forte in Florianópolis.",
        ru: "Спокойные воды северной бухты между Журере и Прая-ду-Форти во Флорианополисе.",
      },
      caption: {
        pt: "Canal norte entre Jurerê e Praia do Forte, abrigado do vento sul.",
        es: "Canal norte entre Jurerê y Praia do Forte, resguardado del viento sur.",
        en: "North channel between Jurerê and Praia do Forte, sheltered from southerly winds.",
        ru: "Северный пролив между Журере и Прая-ду-Форти, защищённый от южного ветра.",
      },
    },
    t: {
      pt: { title: "Dia de vento sul? Pense no Norte da Ilha", summary: "Praias abrigadas costumam ficar mais calmas quando o vento vira.", body: ["Com vento sul forte, praias do Norte como Jurerê e Canasvieiras costumam ter mar mais calmo.", "Confira sempre a condição da água no QualPraia antes de sair."] },
      es: { title: "¿Día de viento sur? Piensa en el Norte de la Isla", summary: "Las playas abrigadas suelen estar más tranquilas cuando cambia el viento.", body: ["Con viento sur fuerte, playas del Norte como Jurerê y Canasvieiras suelen tener el mar más calmo.", "Revisa siempre la condición del agua en QualPraia antes de salir."] },
      en: { title: "Southerly wind? Think North of the Island", summary: "Sheltered beaches tend to be calmer when the wind turns.", body: ["With a strong southerly, northern beaches like Jurerê and Canasvieiras usually have calmer water.", "Always check the water status on QualPraia before heading out."] },
      ru: { title: "Южный ветер? Езжайте на север острова", summary: "Защищённые пляжи обычно спокойнее, когда меняется ветер.", body: ["При сильном южном ветре на северных пляжах, таких как Журере и Канасвиейрас, море обычно спокойнее.", "Перед выездом проверьте состояние воды в QualPraia."] },
    },
  },
  {
    slug: "top-10-coisas-para-fazer-em-floripa-alem-da-praia",
    kind: "blog",
    date: "2026-12-13",
    sample: false,
    image: {
      src: "/images/blog/lagoa-da-conceicao-floripa.webp",
      width: 1280,
      height: 869,
      credit: "Ezarate",
      license: "CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:ViewLagoadaConceicao-feb2015.JPG",
      alt: {
        pt: "Vista da Lagoa da Conceição com morros verdes e casas à beira da água em Florianópolis.",
        es: "Vista de la Lagoa da Conceição con morros verdes y casas junto al agua en Florianópolis.",
        en: "View across Lagoa da Conceição with green hills and waterfront houses in Florianópolis.",
        ru: "Вид на лагуну Лагоа-да-Консейсан с зелёными холмами во Флорианополисе.",
      },
      caption: {
        pt: "Lagoa da Conceição: alternativa clássica quando o mar aberto está agitado.",
        es: "Lagoa da Conceição: alternativa clásica cuando el mar abierto está agitado.",
        en: "Lagoa da Conceição: a classic alternative when the open ocean is rough.",
        ru: "Лагоа-да-Консейсан: классический вариант, когда в океане неспокойно.",
      },
    },
    inlineImages: [
      {
        afterIndex: 1,
        src: "/images/blog/mercado-publico-floripa.webp",
        width: 1280,
        height: 960,
        credit: "Luluhgomes",
        license: "CC BY-SA 4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Mercado_P%C3%BAblico_um_lugar_imperd%C3%ADvel_com_toda_sua_import%C3%A2ncia_hist%C3%B3rica.jpg",
        alt: {
          pt: "Fachada histórica amarela do Mercado Público de Florianópolis no centro da cidade.",
          es: "Fachada histórica amarilla del Mercado Público de Florianópolis en el centro.",
          en: "Historic yellow facade of the Florianópolis Public Market in the city centre.",
          ru: "Исторический жёлтый фасад Центрального рынка Флорианополиса.",
        },
        caption: {
          pt: "Mercado Público Municipal (1899), no Centro Histórico de Florianópolis.",
          es: "Mercado Público Municipal (1899), en el Centro Histórico de Florianópolis.",
          en: "Municipal Public Market (1899) in downtown Florianópolis.",
          ru: "Муниципальный рынок (1899) в историческом центре Флорианополиса.",
        },
      },
      {
        afterIndex: 8,
        src: "/images/blog/dunas-joaquina-floripa.webp",
        width: 1280,
        height: 850,
        credit: "Mike Vondran",
        license: "CC BY 2.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Praia_da_Joaquina_Dunes.jpg",
        alt: {
          pt: "Dunas da Joaquina com lagoas pluviais e o oceano Atlântico ao fundo em Florianópolis.",
          es: "Dunas de la Joaquina con lagunas y el océano Atlántico al fondo en Florianópolis.",
          en: "Joaquina dunes with rain lagoons and the Atlantic Ocean in the background.",
          ru: "Дюны Жоакина и Атлантический океан на заднем плане во Флорианополисе.",
        },
        caption: {
          pt: "Dunas da Joaquina e vista para o litoral leste da Ilha.",
          es: "Dunas de la Joaquina y vista al litoral este de la Isla.",
          en: "Joaquina Dunes overlooking the east coast of the island.",
          ru: "Дюны Жоакина и вид на восточное побережье острова.",
        },
      },
    ],
    t: {
      pt: { title: "Top 10 coisas para fazer em Floripa além da praia", summary: "Choveu, ventou ou a praia está imprópria? Dez planos para aproveitar Florianópolis sem depender do banho de mar.", body: [
        "Nem todo dia em Florianópolis é dia de praia: vento sul, chuva ou um ponto impróprio no relatório do IMA podem mudar o plano. A boa notícia é que a Ilha da Magia tem muito além da areia. Aqui vão dez ideias, do centro histórico às trilhas.",
        "1. Mercado Público e Centro Histórico — O Mercado Público Municipal, de 1899, é o coração gastronômico da cidade: ostras, pastel de berbigão e cerveja gelada nas bancas. Ao redor, a Praça XV com sua figueira centenária, a Catedral e o Palácio Cruz e Sousa contam a história da antiga Desterro em poucas quadras.",
        "2. Santo Antônio de Lisboa — Vila açoriana de casinhas coloridas e rua de pedra à beira da baía norte. É o lugar clássico para comer frutos do mar sem pressa e ver o pôr do sol sobre o continente.",
        "3. Ribeirão da Ilha — No sul, outra vila açoriana, famosa pelas ostras cultivadas nas águas calmas da baía. Restaurantes familiares servem ostra gratinada, ao bafo e in natura a poucos metros de onde ela sai do mar.",
        "4. Lagoa da Conceição — O bairro mais boêmio da ilha: bares, restaurantes, feirinha de artesanato e o mirante da Lagoa, com vista para as dunas e o mar. Dá para alugar caiaque ou stand up paddle na lagoa quando o mar está revolto.",
        "5. Trilha da Costa da Lagoa — Caminho histórico entre a Lagoa e o norte da ilha, passando por cachoeira e comunidades que só se alcançam a pé ou de barco. No fim, restaurantes ribeirinhos servem peixe fresco; a volta de barquinho pelo canal é parte do passeio.",
        "6. Fortaleza de São José da Ponta Grossa — No norte, entre Jurerê e Daniela, a fortaleza do século XVIII guarda canhões, capela e uma das vistas mais bonitas do canal norte. Combine com o pôr do sol na Praia do Forte.",
        "7. Projeto Tamar, na Barra da Lagoa — Centro de conservação das tartarugas marinhas com tanques, museu e visitas guiadas. Programa perfeito com crianças em dia de chuva, e a renda ajuda a proteger as tartarugas do litoral brasileiro.",
        "8. Dunas da Joaquina e sandboard — As dunas mais famosas da ilha viram pista de sandboard e skibunda. Mesmo sem descer, o visual da Lagoa de um lado e do mar do outro vale a parada.",
        "9. Mirantes da ilha — Mirante do Morro da Cruz, perto do centro, e mirante da Lagoa são os clássicos. Em dia limpo, dá para ver as duas baías, as pontes e boa parte da ilha de uma vez.",
        "10. Passeio de barco e Ilha do Campeche — No verão, escunas saem de Canasvieiras e da Barra da Lagoa. A Ilha do Campeche, com água transparente e inscrições rupestres, tem visitação limitada por dia: reserve com antecedência e confira as regras do patrimônio.",
        "Dica final: antes de trocar o plano, confira o Top 5 do dia no QualPraia. Às vezes a sua praia está imprópria ou ventando, mas outro ponto da ilha está próprio e calmo — e aí o plano B vira só mudar de praia.",
      ] },
      es: { title: "Top 10 cosas para hacer en Floripa además de la playa", summary: "¿Lluvia, viento o playa no apta? Diez planes para disfrutar Florianópolis sin depender del baño de mar.", body: [
        "No todos los días en Florianópolis son de playa: el viento sur, la lluvia o un punto no apto en el informe del IMA pueden cambiar el plan. La buena noticia es que la Isla de la Magia tiene mucho más que arena. Aquí van diez ideas, del centro histórico a los senderos.",
        "1. Mercado Público y Centro Histórico — El Mercado Público Municipal, de 1899, es el corazón gastronómico de la ciudad: ostras, pastel de berbigão y cerveza fría. Alrededor, la Praça XV con su higuera centenaria, la Catedral y el Palacio Cruz e Sousa cuentan la historia de la antigua Desterro en pocas cuadras.",
        "2. Santo Antônio de Lisboa — Pueblo azoriano de casitas de colores y calle de piedra a orillas de la bahía norte. Es el lugar clásico para comer mariscos sin apuro y ver el atardecer sobre el continente.",
        "3. Ribeirão da Ilha — En el sur, otro pueblo azoriano, famoso por las ostras cultivadas en las aguas calmas de la bahía. Restaurantes familiares sirven ostra gratinada y al natural a pocos metros de donde sale del mar.",
        "4. Lagoa da Conceição — El barrio más bohemio de la isla: bares, restaurantes, feria de artesanía y el mirador de la Lagoa, con vista a las dunas y el mar. Se puede alquilar kayak o stand up paddle en la laguna cuando el mar está revuelto.",
        "5. Sendero de la Costa da Lagoa — Camino histórico entre la Lagoa y el norte de la isla, con cascada y comunidades a las que solo se llega a pie o en barco. Al final, restaurantes ribereños sirven pescado fresco; la vuelta en barquito por el canal es parte del paseo.",
        "6. Fortaleza de São José da Ponta Grossa — En el norte, entre Jurerê y Daniela, la fortaleza del siglo XVIII guarda cañones, capilla y una de las vistas más lindas del canal norte. Combínala con el atardecer en la Praia do Forte.",
        "7. Proyecto Tamar, en Barra da Lagoa — Centro de conservación de tortugas marinas con estanques, museo y visitas guiadas. Programa perfecto con niños en día de lluvia, y el ingreso ayuda a proteger las tortugas del litoral brasileño.",
        "8. Dunas da Joaquina y sandboard — Las dunas más famosas de la isla se convierten en pista de sandboard. Aunque no bajes, la vista de la laguna de un lado y el mar del otro vale la parada.",
        "9. Miradores de la isla — El mirador del Morro da Cruz, cerca del centro, y el de la Lagoa son los clásicos. En un día despejado se ven las dos bahías, los puentes y buena parte de la isla de una vez.",
        "10. Paseo en barco e Ilha do Campeche — En verano salen escunas desde Canasvieiras y Barra da Lagoa. La Ilha do Campeche, de agua transparente e inscripciones rupestres, tiene visitas limitadas por día: reserva con anticipación.",
        "Consejo final: antes de cambiar el plan, revisa el Top 5 del día en QualPraia. A veces tu playa está no apta o con viento, pero otro punto de la isla está apto y calmo — y el plan B es solo cambiar de playa.",
      ] },
      en: { title: "Top 10 things to do in Floripa beyond the beach", summary: "Rain, wind or an unsuitable beach? Ten plans to enjoy Florianópolis without depending on a swim.", body: [
        "Not every day in Florianópolis is a beach day: a southerly wind, rain or an unsuitable sampling point in the IMA report can change your plans. The good news is the Magic Island has plenty beyond the sand. Here are ten ideas, from the historic centre to the trails.",
        "1. Public Market and Historic Centre — The Municipal Public Market, from 1899, is the city's food heart: oysters, berbigão pastries and cold beer. Around it, Praça XV with its century-old fig tree, the Cathedral and Cruz e Sousa Palace tell the story of old Desterro within a few blocks.",
        "2. Santo Antônio de Lisboa — An Azorean village of colourful houses and a cobbled street on the north bay. The classic spot for a slow seafood lunch and sunset over the mainland.",
        "3. Ribeirão da Ilha — In the south, another Azorean village, famous for oysters farmed in the calm bay waters. Family restaurants serve them gratinated, steamed and raw, metres from where they leave the sea.",
        "4. Lagoa da Conceição — The island's bohemian neighbourhood: bars, restaurants, a craft fair and the Lagoa viewpoint over dunes and sea. Rent a kayak or stand-up paddle on the lagoon when the ocean is rough.",
        "5. Costa da Lagoa trail — A historic path between the Lagoa and the north of the island, past a waterfall and communities reachable only on foot or by boat. Riverside restaurants serve fresh fish at the end; the little boat back along the channel is part of the trip.",
        "6. São José da Ponta Grossa Fortress — In the north, between Jurerê and Daniela, this 18th-century fortress holds cannons, a chapel and one of the finest views of the north channel. Pair it with sunset at Praia do Forte.",
        "7. Projeto Tamar, Barra da Lagoa — A sea-turtle conservation centre with tanks, a museum and guided visits. Perfect with kids on a rainy day, and your ticket helps protect Brazil's turtles.",
        "8. Joaquina dunes and sandboarding — The island's most famous dunes become a sandboard slope. Even without sliding down, the view of lagoon on one side and sea on the other is worth the stop.",
        "9. Island viewpoints — Morro da Cruz viewpoint near the centre and the Lagoa viewpoint are the classics. On a clear day you can see both bays, the bridges and much of the island at once.",
        "10. Boat trips and Campeche Island — In summer, schooners leave from Canasvieiras and Barra da Lagoa. Campeche Island, with clear water and rock inscriptions, limits daily visitors: book ahead.",
        "Final tip: before switching plans, check today's Top 5 on QualPraia. Sometimes your beach is unsuitable or windy, but another point on the island is suitable and calm — and plan B is simply a different beach.",
      ] },
      ru: { title: "Топ-10 дел во Флорипе помимо пляжа", summary: "Дождь, ветер или непригодный пляж? Десять планов, как насладиться Флорианополисом без купания.", body: [
        "Не каждый день во Флорианополисе пляжный: южный ветер, дождь или непригодная точка в отчёте IMA могут изменить планы. Хорошая новость: на «волшебном острове» есть много всего помимо песка. Вот десять идей — от исторического центра до троп.",
        "1. Центральный рынок и исторический центр — Муниципальный рынок 1899 года — гастрономическое сердце города: устрицы, пирожки с бербиганом и холодное пиво. Вокруг — площадь XV со столетним фикусом, собор и дворец Круз-и-Соуза: история старого Дестерро за несколько кварталов.",
        "2. Санту-Антониу-ди-Лисбоа — Азорская деревня с цветными домиками и мощёной улицей на берегу северной бухты. Классическое место для неспешного обеда с морепродуктами и заката над материком.",
        "3. Рибейран-да-Илья — На юге ещё одна азорская деревня, знаменитая устрицами из спокойных вод бухты. Семейные рестораны подают их запечёнными, на пару и сырыми в нескольких метрах от моря.",
        "4. Лагоа-да-Консейсан — Самый богемный район острова: бары, рестораны, ярмарка ремёсел и смотровая площадка над дюнами и морем. Когда океан неспокоен, можно взять каяк или сап на лагуне.",
        "5. Тропа Коста-да-Лагоа — Исторический путь между Лагоа и севером острова: водопад и посёлки, куда добираются только пешком или на лодке. В конце — рестораны у воды со свежей рыбой, а обратный путь на лодочке по каналу — часть прогулки.",
        "6. Крепость Сан-Жозе-да-Понта-Гроса — На севере, между Журере и Даниэлой, крепость XVIII века с пушками, часовней и одним из лучших видов на северный пролив. Совместите с закатом на Прая-ду-Форти.",
        "7. Проект Тамар в Барра-да-Лагоа — Центр охраны морских черепах: бассейны, музей и экскурсии. Отличный план с детьми в дождливый день, а билет помогает защищать черепах Бразилии.",
        "8. Дюны Жоакина и сэндбординг — Самые известные дюны острова превращаются в трассу для сэндборда. Даже без спуска вид на лагуну с одной стороны и море с другой стоит остановки.",
        "9. Смотровые площадки — Морру-да-Крус рядом с центром и площадка над Лагоа — классика. В ясный день видны обе бухты, мосты и большая часть острова сразу.",
        "10. Морские прогулки и остров Кампеши — Летом шхуны выходят из Канасвиейрас и Барра-да-Лагоа. На острове Кампеши с прозрачной водой и наскальными рисунками число посетителей ограничено: бронируйте заранее.",
        "Совет напоследок: прежде чем менять план, посмотрите сегодняшний Топ-5 на QualPraia. Иногда ваш пляж непригоден или ветрено, но другая точка острова пригодна и спокойна — и план Б превращается просто в другой пляж.",
      ] },
    },
  },
];

const imageByFile = (file: string): PostImage => {
  for (const p of basePosts) {
    for (const img of [p.image, ...(p.inlineImages ?? [])]) {
      if (img.src === "/images/blog/" + file) return img;
    }
  }
  throw new Error("Imagem não encontrada: " + file);
};
const guideImages: Record<string, PostImage> = {
  dunas: imageByFile("dunas-joaquina-floripa.webp"),
  jurere: imageByFile("praia-jurere-forte-floripa.webp"),
  mercado: imageByFile("mercado-publico-floripa.webp"),
  lagoa: imageByFile("lagoa-da-conceicao-floripa.webp"),
  campeche: imageByFile("praia-campeche-floripa.webp"),
};

const guidePosts: Post[] = Object.values(guides).map((g) => {
  const existing = basePosts.find((p) => p.slug === g.slug);
  const tr = (l: Locale) => ({ title: g.t[l].title, summary: g.t[l].summary, body: g.t[l].sections.flatMap((s) => s.paragraphs) });
  return {
    slug: g.slug,
    kind: "blog" as const,
    date: existing?.date ?? "2026-12-28",
    updated: "2026-12-28",
    sample: false,
    image: existing?.image ?? guideImages[g.image],
    sources: g.sources,
    related: g.related,
    guide: {
      pt: { sections: g.t.pt.sections, faq: g.t.pt.faq },
      es: { sections: g.t.es.sections, faq: g.t.es.faq },
      en: { sections: g.t.en.sections, faq: g.t.en.faq },
      ru: { sections: g.t.ru.sections, faq: g.t.ru.faq },
    },
    t: { pt: tr("pt"), es: tr("es"), en: tr("en"), ru: tr("ru") },
  };
});

export const posts: Post[] = [...guidePosts, ...basePosts.filter((p) => !guidePosts.some((g) => g.slug === p.slug))];
