export const familyPt = {
  "title": "Como o QualPraia escolhe praias para famílias",
  "rationale": "A nota pensa em turistas e famílias que querem entrar na água com tranquilidade. A qualidade da água continua sendo o maior peso, e pontos impróprios nunca entram no Top 5. Ondas e vento somam 45%, porque são o que mais agita o mar. A temperatura ganhou um pouco mais de importância; nuvens e UV, menos, já que um dia nublado ainda pode ser bom para nadar. Os limites abaixo são regras do QualPraia, não limites oficiais de segurança.",
  "windTitle": "Vento: do mar, da terra ou de lado",
  "wind": "Usamos a direção do vento e as rajadas a 10 m de altura da Open-Meteo. A direção indica de onde o vento vem. Comparamos essa direção com o lado para o qual a praia está voltada: o vento é separado em uma parte que vem do mar (ou da terra) e outra que sopra de lado. Vento vindo do mar agita mais a água e pesa até 25% mais; vento vindo da terra costuma deixar a água mais calma e pesa até 35% menos. Vento muito forte continua reduzindo a nota em qualquer direção. A nota do vento combina 60% do vento médio e 40% da rajada máxima, entre 9h e 17h. Sem direção ou orientação, vale apenas a força do vento.",
  "orientTitle": "Orientação aproximada das praias",
  "orient": "A orientação de cada ponto foi calculada a partir da linha de costa do OpenStreetMap e das margens da Lagoa da Conceição e da Lagoa do Peri (dados de 28/12/2026). Usamos a perpendicular à costa, em direção à água, com média dos trechos a até 1,2 km. É um valor aproximado: morros, píeres e curvas da praia podem mudar o vento sentido no local.",
  "waveTitle": "Ondas",
  "wave": "O servidor consulta a altura e o período das ondas na Open-Meteo Marine para cada ponto e guarda o maior valor entre 6h e 19h. Até 0,5 m, a nota de ondas é 100; com 2 m ou mais, é 0, com queda gradual entre esses valores. Ondas com período acima de 10 segundos trazem mais energia e são consideradas até 15% maiores. Nas lagoas, o modelo devolve ondas do oceano próximo; por isso, não mostramos essas ondas e usamos a nota do vento local no lugar.",
  "grid": "A previsão de ondas usa uma grade marinha de aproximadamente 8 a 9 km (os dados recebidos ficam a cerca de 0,083°). Outros modelos da Open-Meteo Marine vão até cerca de 25 km. Várias praias podem compartilhar a mesma previsão, e a onda real na areia pode ser diferente.",
  "failTitle": "Se faltar a previsão de ondas",
  "fail": "Se a Open-Meteo Marine falhar, devolver dados inválidos ou a previsão tiver mais de 20 horas, o último arquivo válido fica guardado, mas não entra na nota. O site mostra um aviso, não exibe ondas antigas e dá nota neutra de 50 para as ondas daquele ponto. Um ponto sem dados nunca é tratado como mar calmo. As regras de água imprópria continuam valendo.",
  "stale": "Previsão de ondas indisponível ou desatualizada. A falta de dados não significa mar calmo; confira o mar ao chegar."
};

export const familyMethod: Record<"pt" | "es" | "en" | "ru", typeof familyPt> = {
 pt: familyPt,
es: {
  "title": "Cómo elige QualPraia las playas para familias",
  "rationale": "El puntaje está pensado para turistas y familias que quieren bañarse con tranquilidad. La calidad del agua sigue teniendo el mayor peso, y los puntos no aptos nunca entran al Top 5. Las olas y el viento suman 45%, porque son lo que más agita el mar. La temperatura ganó algo de importancia y las nubes y el UV perdieron, ya que un día nublado también puede servir para bañarse. Los límites siguientes son reglas de QualPraia, no límites oficiales de seguridad.",
  "windTitle": "Viento: desde el mar, desde tierra o de lado",
  "wind": "Usamos la dirección del viento y las ráfagas a 10 m de altura de Open-Meteo. La dirección indica desde dónde viene el viento. La comparamos con el lado hacia el que mira la playa y separamos el viento en una parte que viene del mar (o de tierra) y otra que sopla de lado. El viento desde el mar agita más el agua y pesa hasta un 25% más; el viento desde tierra suele dejar el agua más tranquila y pesa hasta un 35% menos. Un viento muy fuerte sigue bajando el puntaje en cualquier dirección. El puntaje del viento combina 60% del viento medio y 40% de la ráfaga máxima, entre las 9 y las 17 h. Si falta la dirección o la orientación, solo cuenta la fuerza del viento.",
  "orientTitle": "Orientación aproximada de las playas",
  "orient": "La orientación de cada punto se calculó con la línea de costa de OpenStreetMap y las orillas de la Lagoa da Conceição y la Lagoa do Peri (datos del 28/12/2026). Usamos la perpendicular a la costa hacia el agua, promediando los tramos hasta 1,2 km. Es un valor aproximado: los cerros, muelles y curvas de la playa pueden cambiar el viento que se siente en el lugar.",
  "waveTitle": "Olas",
  "wave": "El servidor consulta la altura y el período de las olas en Open-Meteo Marine para cada punto y guarda el valor máximo entre las 6 y las 19 h. Hasta 0,5 m, el puntaje de olas es 100; con 2 m o más es 0, y baja gradualmente entre ambos. Las olas con período superior a 10 segundos traen más energía y se consideran hasta un 15% mayores. En las lagunas, el modelo entrega olas del océano cercano; por eso no mostramos esas olas y usamos en su lugar el puntaje del viento local.",
  "grid": "El pronóstico de olas usa una grilla marina de aproximadamente 8 a 9 km (los datos recibidos están separados por unos 0,083°). Otros modelos de Open-Meteo Marine llegan a unos 25 km. Varias playas pueden compartir el mismo pronóstico, y la ola real en la orilla puede ser distinta.",
  "failTitle": "Si falta el pronóstico de olas",
  "fail": "Si Open-Meteo Marine falla, entrega datos inválidos o el pronóstico tiene más de 20 horas, se conserva el último archivo válido, pero no se usa en el puntaje. El sitio muestra un aviso, no exhibe olas antiguas y asigna un puntaje neutro de 50 a las olas de ese punto. Un punto sin datos nunca se trata como mar en calma. Las reglas sobre agua no apta siguen vigentes.",
  "stale": "Pronóstico de olas no disponible o desactualizado. No consideramos el mar en calma por falta de datos; revisa el mar al llegar."
},
en: {
  "title": "How QualPraia chooses beaches for families",
  "rationale": "The score is designed for tourists and families who want a calm swim. Water quality remains the largest weight, and unsuitable points never enter the Top 5. Waves and wind together account for 45%, because they do the most to roughen the water. Temperature gained some importance, while clouds and UV lost some, since a cloudy day can still be good for swimming. The thresholds below are QualPraia rules, not official safety limits.",
  "windTitle": "Wind: from the sea, from land, or sideways",
  "wind": "We use Open-Meteo wind direction and gusts at 10 m. Direction tells where the wind comes from. We compare it with the direction the beach faces and split the wind into a part coming from the sea (or from land) and a part blowing sideways. Wind from the sea makes the water rougher and counts up to 25% more; wind from land usually leaves the water calmer and counts up to 35% less. Very strong wind still lowers the score in any direction. The wind score combines 60% average wind and 40% maximum gusts, from 9:00 to 17:00. If direction or orientation is missing, only wind strength is used.",
  "orientTitle": "Approximate beach orientation",
  "orient": "Each point's orientation was calculated from the OpenStreetMap coastline and the shores of Lagoa da Conceição and Lagoa do Peri (data from 28/12/2026). We use the perpendicular to the shore, pointing toward the water, averaged over segments within 1.2 km. This is approximate: hills, piers and curves in the beach can change the wind you feel there.",
  "waveTitle": "Waves",
  "wave": "The server requests wave height and period from Open-Meteo Marine for each point and stores the maximum between 6:00 and 19:00. Up to 0.5 m, the wave score is 100; at 2 m or more it is 0, decreasing gradually in between. Waves with a period over 10 seconds carry more energy and are treated as up to 15% higher. For lagoons, the model returns waves from the nearby ocean, so we do not show those waves and use the local wind score instead.",
  "grid": "The wave forecast uses a marine grid of about 8 to 9 km (the returned data are about 0.083° apart). Other Open-Meteo Marine models are up to about 25 km. Several beaches may share the same forecast, and the actual waves at the shore may differ.",
  "failTitle": "If the wave forecast is missing",
  "fail": "If Open-Meteo Marine fails, returns invalid data, or the forecast is more than 20 hours old, the last valid file is kept but not used in the score. The site shows a warning, does not display old waves, and gives that point a neutral wave score of 50. A point without data is never treated as a calm sea. The rules for unsuitable water still apply.",
  "stale": "Wave forecast unavailable or out of date. Missing wave data is not treated as a calm sea; check the sea when you arrive."
},
ru: {
  "title": "Как QualPraia выбирает пляжи для семей",
  "rationale": "Оценка рассчитана на туристов и семьи, которые хотят спокойно купаться. Качество воды по-прежнему имеет наибольший вес, а непригодные точки никогда не попадают в топ-5. Волны и ветер вместе дают 45%, потому что сильнее всего влияют на волнение воды. Температура стала немного важнее, а облачность и УФ — менее важными, поскольку в пасмурный день тоже можно купаться. Пороги ниже — правила QualPraia, а не официальные пределы безопасности.",
  "windTitle": "Ветер: с моря, с суши или вдоль берега",
  "wind": "Мы используем направление ветра и порывы на высоте 10 м от Open-Meteo. Направление показывает, откуда дует ветер. Мы сравниваем его с направлением, в которое обращён пляж, и разделяем ветер на составляющую с моря (или с суши) и боковую. Ветер с моря сильнее волнует воду и учитывается с увеличением до 25%; ветер с суши обычно оставляет воду спокойнее и учитывается с уменьшением до 35%. Очень сильный ветер снижает оценку при любом направлении. Оценка ветра: 60% — средний ветер и 40% — максимальные порывы с 9:00 до 17:00. Если направление или ориентация неизвестны, учитывается только сила ветра.",
  "orientTitle": "Приблизительная ориентация пляжей",
  "orient": "Ориентация каждой точки рассчитана по береговой линии OpenStreetMap и берегам лагун Лагоа-да-Консейсан и Лагоа-ду-Пери (данные на 28.12.2026). Берётся перпендикуляр к берегу в сторону воды, усреднённый по участкам в радиусе 1,2 км. Это приблизительное значение: холмы, пирсы и изгибы пляжа могут менять ветер на месте.",
  "waveTitle": "Волны",
  "wave": "Сервер запрашивает высоту и период волн в Open-Meteo Marine для каждой точки и сохраняет максимум с 6:00 до 19:00. До 0,5 м оценка волн равна 100; при 2 м и более — 0, между ними она плавно снижается. Волны с периодом более 10 секунд несут больше энергии и считаются до 15% выше. Для лагун модель возвращает волны соседнего океана, поэтому мы не показываем эти волны и вместо них используем оценку местного ветра.",
  "grid": "Прогноз волн использует морскую сетку примерно 8–9 км (полученные данные разделены примерно на 0,083°). Другие модели Open-Meteo Marine имеют сетку до примерно 25 км. Несколько пляжей могут иметь одинаковый прогноз, а реальные волны у берега могут отличаться.",
  "failTitle": "Если нет прогноза волн",
  "fail": "Если Open-Meteo Marine не работает, возвращает неверные данные или прогнозу больше 20 часов, последний корректный файл сохраняется, но не используется в оценке. Сайт показывает предупреждение, не отображает старые волны и даёт волнам этой точки нейтральную оценку 50. Точка без данных никогда не считается спокойным морем. Правила для непригодной воды продолжают действовать.",
  "stale": "Прогноз волн недоступен или устарел. Отсутствие данных не означает спокойное море; проверьте море по прибытии."
}
};
