import type { Locale } from "@/messages";

/** Coleção de conteúdo editorial simples (sem banco). Itens marcados sample=true são exemplos. */
export interface Post { slug: string; kind: "blog" | "reco"; date: string; sample: boolean; beachPointId?: number; t: Record<Locale, { title: string; summary: string; body: string[] }> }

export const posts: Post[] = [
  {
    slug: "como-ler-o-relatorio-do-ima", kind: "blog", date: "2026-12-13", sample: true,
    t: {
      pt: { title: "Como ler o relatório de balneabilidade do IMA", summary: "Própria, imprópria e o que a data da coleta quer dizer.", body: ["O IMA/SC coleta amostras de água semanalmente no verão e classifica cada ponto como próprio ou impróprio segundo a resolução Conama 274/2000.", "A condição vale para a data da coleta: depois de chuva forte, evite pontos perto de rios e canais mesmo que estejam próprios."] },
      es: { title: "Cómo leer el informe de balneabilidad del IMA", summary: "Apta, no apta y qué significa la fecha de la muestra.", body: ["El IMA/SC toma muestras de agua cada semana en verano y clasifica cada punto como apto o no apto según la resolución Conama 274/2000.", "La condición vale para la fecha de la muestra: después de lluvias fuertes, evita puntos cerca de ríos y canales aunque estén aptos."] },
      en: { title: "How to read the IMA bathing water report", summary: "Suitable, unsuitable and what the sample date means.", body: ["IMA/SC samples the water weekly in summer and classifies each point as suitable or not under Conama resolution 274/2000.", "The status refers to the sample date: after heavy rain, avoid points near rivers and canals even if they are suitable."] },
      ru: { title: "Как читать отчёт IMA о качестве воды", summary: "Пригодно, непригодно и что значит дата пробы.", body: ["Летом IMA/SC еженедельно отбирает пробы воды и классифицирует каждую точку по резолюции Conama 274/2000.", "Статус относится к дате пробы: после сильного дождя избегайте точек рядом с реками и каналами."] },
    },
  },
  {
    slug: "praias-para-dias-de-vento-sul", kind: "reco", date: "2026-12-13", sample: true, beachPointId: 35,
    t: {
      pt: { title: "Dia de vento sul? Pense no Norte da Ilha", summary: "Praias abrigadas costumam ficar mais calmas quando o vento vira.", body: ["Com vento sul forte, praias do Norte como Jurerê e Canasvieiras costumam ter mar mais calmo.", "Confira sempre a condição da água no QualPraia antes de sair."] },
      es: { title: "¿Día de viento sur? Piensa en el Norte de la Isla", summary: "Las playas abrigadas suelen estar más tranquilas cuando cambia el viento.", body: ["Con viento sur fuerte, playas del Norte como Jurerê y Canasvieiras suelen tener el mar más calmo.", "Revisa siempre la condición del agua en QualPraia antes de salir."] },
      en: { title: "Southerly wind? Think North of the Island", summary: "Sheltered beaches tend to be calmer when the wind turns.", body: ["With a strong southerly, northern beaches like Jurerê and Canasvieiras usually have calmer water.", "Always check the water status on QualPraia before heading out."] },
      ru: { title: "Южный ветер? Езжайте на север острова", summary: "Защищённые пляжи обычно спокойнее, когда меняется ветер.", body: ["При сильном южном ветре на северных пляжах, таких как Журере и Канасвиейрас, море обычно спокойнее.", "Перед выездом проверьте состояние воды в QualPraia."] },
    },
  },
];
