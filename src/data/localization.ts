import type { UniverseObject } from '../types/object'

export type Language = 'en' | 'ru'

export type LocalizedObject = Partial<Pick<
  UniverseObject,
  | 'name'
  | 'description'
  | 'mass'
  | 'radius'
  | 'distanceFromSun'
  | 'distanceFromEarth'
  | 'orbitalPeriod'
  | 'rotationPeriod'
  | 'temperature'
  | 'discoveredYear'
  | 'facts'
  | 'sources'
>> & { aliases: string[] }

const russianObjects: Record<string, LocalizedObject> = {
  sun: {
    name: 'Солнце', aliases: ['Солнце'],
    description: 'Звезда в центре Солнечной системы — почти идеальная сфера раскалённой плазмы.',
    distanceFromSun: '0 а.е.', distanceFromEarth: '149,6 млн км',
    orbitalPeriod: 'Около 230 млн лет вокруг центра Млечного Пути',
    rotationPeriod: 'Около 25–35 суток', temperature: 'Около 5 500 °C (поверхность)',
    facts: ['В Солнце сосредоточено около 99,86% массы Солнечной системы.', 'Солнечный свет достигает Земли примерно за 8 минут 20 секунд.'],
    sources: ['NASA — Солнце'],
  },
  mercury: {
    name: 'Меркурий', aliases: ['Меркурий'],
    description: 'Самая маленькая и ближайшая к Солнцу планета Солнечной системы.',
    distanceFromSun: '57,91 млн км', distanceFromEarth: 'Меняется в зависимости от положения на орбите',
    orbitalPeriod: '87,97 земных суток', rotationPeriod: '58,646 земных суток',
    temperature: 'От −180 до 430 °C',
    facts: ['У Меркурия почти нет атмосферы.', 'Солнечные сутки на Меркурии длятся почти два его года.'],
    sources: ['NASA — Исследование Солнечной системы'],
  },
  venus: {
    name: 'Венера', aliases: ['Венера'],
    description: 'Вторая планета от Солнца, скрытая плотной атмосферой из углекислого газа.',
    distanceFromSun: '108,21 млн км', distanceFromEarth: 'Меняется в зависимости от положения на орбите',
    orbitalPeriod: '224,7 земных суток', rotationPeriod: '243 земных суток', temperature: 'Около 465 °C',
    facts: ['Венера вращается в направлении, противоположном вращению большинства планет.', 'Это самая горячая планета Солнечной системы.'],
    sources: ['NASA — Исследование Солнечной системы'],
  },
  earth: {
    name: 'Земля', aliases: ['Земля', 'планета Земля'],
    description: 'Наш дом: на Земле много жидкой воды, есть азотно-кислородная атмосфера и защищающее её магнитное поле.',
    distanceFromSun: '149,6 млн км', distanceFromEarth: '0 км', orbitalPeriod: '365,256 земных суток',
    rotationPeriod: '23 ч 56 мин', temperature: 'Средняя — около 15 °C',
    facts: ['Около 71% поверхности Земли покрыто водой.', 'Атмосфера Земли защищает живые организмы от вредного излучения.', 'Круговорот воды переносит влагу между океанами, сушей и атмосферой.'],
    sources: ['NASA — Земля', 'Natural Earth — физические полигоны суши 1:50m (общественное достояние)'],
  },
  moon: {
    name: 'Луна', aliases: ['Луна', 'естественный спутник Земли'],
    description: 'Единственный естественный спутник Земли. Её древняя поверхность покрыта кратерами, оставленными ударами за миллиарды лет.',
    distanceFromSun: 'Меняется в зависимости от положения на орбите',
    distanceFromEarth: 'В среднем 384 400 км', orbitalPeriod: '27,32 земных суток',
    rotationPeriod: '27,32 земных суток', temperature: 'От −173 до 127 °C',
    facts: ['Луна помогает стабилизировать наклон земной оси.', 'Луна почти всегда обращена к Земле одной и той же стороной.', 'Тёмные лунные моря — древние лавовые потоки, заполнившие крупные ударные бассейны.'],
    sources: ['NASA — Луна'],
  },
  iss: {
    name: 'Международная космическая станция (МКС)', aliases: ['МКС', 'Международная космическая станция', 'ISS', 'International Space Station'],
    description: 'Модульная научная лаборатория на низкой околоземной орбите, созданная международным сотрудничеством.',
    mass: 'Около 420 000 кг; меняется при прибытии и отстыковке кораблей',
    radius: 'Около 109 м от края до края', distanceFromEarth: 'Высота около 400 км',
    orbitalPeriod: 'Около 90 минут', rotationPeriod: 'Положение станции контролируется',
    temperature: 'Меняется на освещённой и затенённой сторонах',
    facts: ['Первый модуль МКС был запущен в 1998 году.', 'Станция движется со скоростью около 28 000 км/ч и совершает примерно 16 витков в сутки.', 'На этой визуализации орбита и размеры станции увеличены, чтобы её было видно.', 'Движение станции замедлено: реальный виток занимает около 90 минут.'],
    sources: ['NASA — Международная космическая станция'],
  },
  mars: {
    name: 'Марс', aliases: ['Марс', 'красная планета'],
    description: 'Красная планета с разреженной атмосферой и самым высоким вулканом Солнечной системы.',
    distanceFromSun: '227,94 млн км', distanceFromEarth: 'Меняется в зависимости от положения на орбите',
    orbitalPeriod: '686,98 земных суток', rotationPeriod: '24 ч 37 мин', temperature: 'В среднем около −63 °C',
    facts: ['Высота марсианского вулкана Олимп — около 21 км.', 'Пылевые бури иногда охватывают всю планету.'],
    sources: ['NASA — Марс'],
  },
  jupiter: {
    name: 'Юпитер', aliases: ['Юпитер'],
    description: 'Самая большая планета Солнечной системы — газовый гигант, состоящий преимущественно из водорода и гелия.',
    distanceFromSun: '778,57 млн км', distanceFromEarth: 'Меняется в зависимости от положения на орбите',
    orbitalPeriod: '11,86 земных лет', rotationPeriod: '9 ч 56 мин', temperature: 'Около −110 °C',
    facts: ['Большое Красное Пятно — гигантский шторм.', 'У Юпитера есть слабая система колец и множество спутников.'],
    sources: ['NASA — Юпитер'],
  },
  io: {
    name: 'Ио', aliases: ['Ио', 'спутник Юпитера Ио'],
    description: 'Спутник Юпитера с исключительно активным вулканизмом.',
    distanceFromSun: 'Меняется в зависимости от положения на орбите',
    distanceFromEarth: 'Меняется в зависимости от положения на орбите',
    orbitalPeriod: '1,769 земных суток', rotationPeriod: 'Синхронное вращение', temperature: 'В среднем около −130 °C',
    facts: ['Ио — самое вулканически активное тело Солнечной системы.', 'Приливные силы Юпитера постоянно нагревают недра Ио.'],
    sources: ['NASA — спутники Юпитера'],
  },
  saturn: {
    name: 'Сатурн', aliases: ['Сатурн'],
    description: 'Газовый гигант, известный своей яркой и сложной системой колец.',
    distanceFromSun: '1,433 млрд км', distanceFromEarth: 'Меняется в зависимости от положения на орбите',
    orbitalPeriod: '29,46 земных лет', rotationPeriod: '10 ч 42 мин', temperature: 'Около −140 °C',
    facts: ['Кольца Сатурна состоят из бесчисленных частиц льда и камня.', 'Средняя плотность Сатурна меньше плотности воды.'],
    sources: ['NASA — Сатурн'],
  },
  uranus: {
    name: 'Уран', aliases: ['Уран'],
    description: 'Ледяной гигант голубовато-зелёного цвета с необычно сильно наклонённой осью вращения.',
    distanceFromSun: '2,872 млрд км', distanceFromEarth: 'Меняется в зависимости от положения на орбите',
    orbitalPeriod: '84,01 земных года', rotationPeriod: '17 ч 14 мин', temperature: 'Около −195 °C',
    discoveredYear: '1781',
    facts: ['Наклон оси Урана составляет почти 98 градусов.', 'Метан в атмосфере способствует голубовато-зелёному цвету планеты.'],
    sources: ['NASA — Уран'],
  },
  neptune: {
    name: 'Нептун', aliases: ['Нептун'],
    description: 'Самая далёкая от Солнца планета Солнечной системы — ледяной гигант с мощными ветрами.',
    distanceFromSun: '4,495 млрд км', distanceFromEarth: 'Меняется в зависимости от положения на орбите',
    orbitalPeriod: '164,8 земных года', rotationPeriod: 'Около 16 ч 6 мин', temperature: 'Около −200 °C',
    discoveredYear: '1846',
    facts: ['Скорость ветров на Нептуне может превышать 2 000 км/ч.', 'Существование Нептуна предсказали математически до его наблюдения.'],
    sources: ['NASA — Нептун'],
  },
  pluto: {
    name: 'Плутон', aliases: ['Плутон'],
    description: 'Карликовая планета пояса Койпера с разнообразным рельефом и крупным спутником Хароном.',
    distanceFromSun: 'В среднем 5,906 млрд км',
    distanceFromEarth: 'Меняется в зависимости от положения на орбите',
    orbitalPeriod: '248 земных лет', rotationPeriod: '6,39 земных суток', temperature: 'Около −225 °C',
    discoveredYear: '1930',
    facts: ['Плутон и Харон обращаются вокруг общего центра масс.', 'Ледяная равнина Спутник Планития находится в регионе Томбо.'],
    sources: ['NASA — Плутон'],
  },
  sirius: {
    name: 'Сириус', aliases: ['Сириус', 'альфа Большого Пса'],
    description: 'Самая яркая звезда ночного неба Земли.',
    mass: 'Около 2,06 массы Солнца', radius: 'Около 1,71 радиуса Солнца',
    distanceFromEarth: '8,6 светового года', temperature: 'Около 9 940 °C',
    facts: ['Система Сириуса состоит из Сириуса A и белого карлика Сириуса B.', 'С древности наблюдения за Сириусом использовали для составления календарей.'],
    sources: ['SIMBAD / Hipparcos'],
  },
  proxima: {
    name: 'Проксима Центавра', aliases: ['Проксима Центавра', 'Проксима', 'альфа Центавра C'],
    description: 'Ближайшая к Солнцу звезда — красный карлик в системе Альфа Центавра.',
    mass: 'Около 0,122 массы Солнца', radius: 'Около 0,154 радиуса Солнца',
    distanceFromEarth: '4,2465 светового года', orbitalPeriod: 'Входит в тройную звёздную систему',
    rotationPeriod: 'Меняется; точное значение недоступно', temperature: 'Около 3 050 °C',
    discoveredYear: '1915',
    facts: ['Проксима Центавра — ближайшая известная к Солнцу звезда.', 'Это красный карлик в системе Альфа Центавра.'],
    sources: ['SIMBAD / Hipparcos'],
  },
  vega: {
    name: 'Вега', aliases: ['Вега', 'альфа Лиры'],
    description: 'Яркая звезда созвездия Лиры и одна из ближайших к Земле ярких звёзд.',
    mass: 'Около 2,1 массы Солнца', radius: 'Около 2,4 радиуса Солнца',
    distanceFromEarth: '25 световых лет', rotationPeriod: 'Около 12,5 часа', temperature: 'Около 9 600 °C',
    facts: ['Вега была одной из первых звёзд, которые удалось сфотографировать.', 'Вега служила опорной точкой для фотометрических измерений.'],
    sources: ['SIMBAD / NASA'],
  },
  betelgeuse: {
    name: 'Бетельгейзе', aliases: ['Бетельгейзе', 'альфа Ориона'],
    description: 'Красный сверхгигант в созвездии Ориона.',
    mass: 'Точное значение недоступно', radius: 'Оценка меняется',
    distanceFromEarth: 'Около 500–700 световых лет', temperature: 'Около 3 500 °C',
    facts: ['Яркость Бетельгейзе заметно меняется.', 'Звезда находится на поздней стадии звёздной эволюции.'],
    sources: ['ESO / NASA'],
  },
  rigel: {
    name: 'Ригель', aliases: ['Ригель', 'бета Ориона'],
    description: 'Голубой сверхгигант в созвездии Ориона.',
    mass: 'Около 21 массы Солнца', radius: 'Около 78 радиусов Солнца',
    distanceFromEarth: 'Около 860 световых лет', temperature: 'Около 12 100 °C',
    facts: ['Светимость Ригеля более чем в 100 000 раз превышает светимость Солнца.', 'Система Ригеля состоит из нескольких звёзд.'],
    sources: ['SIMBAD'],
  },
  phobos: {
    name: 'Фобос', aliases: ['Фобос', 'спутник Марса Фобос'],
    description: 'Больший и более близкий к Марсу из двух его естественных спутников.',
    mass: 'Около 1,07 × 10¹⁶ кг', radius: 'Около 11,1 км',
    distanceFromEarth: 'Меняется в зависимости от положения на орбите',
    orbitalPeriod: '7 ч 39 мин', rotationPeriod: 'Синхронное вращение', temperature: 'Точные данные недоступны',
    facts: ['Фобос обращается вокруг Марса быстрее, чем Марс вращается вокруг своей оси.', 'Орбита Фобоса постепенно снижается.'],
    sources: ['NASA — Исследование Солнечной системы'],
  },
  titan: {
    name: 'Титан', aliases: ['Титан', 'спутник Сатурна Титан'],
    description: 'Крупнейший спутник Сатурна с плотной азотной атмосферой и озёрами жидких углеводородов.',
    distanceFromEarth: 'Меняется в зависимости от положения на орбите',
    orbitalPeriod: '15,945 земных суток', rotationPeriod: 'Синхронное вращение', temperature: 'Около −179 °C',
    facts: ['Титан — единственный спутник с плотной атмосферой.', 'На поверхности Титана есть реки и озёра из метана и этана.'],
    sources: ['NASA — спутники Сатурна'],
  },
  miranda: {
    name: 'Миранда', aliases: ['Миранда', 'спутник Урана Миранда'],
    description: 'Небольшой ледяной спутник Урана с необычайно разнообразной поверхностью.',
    mass: 'Около 6,59 × 10¹⁹ кг', radius: '235,8 км',
    distanceFromEarth: 'Меняется в зависимости от положения на орбите',
    orbitalPeriod: '1,413 земных суток', rotationPeriod: 'Синхронное вращение', temperature: 'Точные данные недоступны',
    facts: ['На Миранде есть огромные утёсы и каньоны.', '«Вояджер-2» сделал единственные снимки Миранды крупным планом.'],
    sources: ['NASA — спутники Урана'],
  },
  triton: {
    name: 'Тритон', aliases: ['Тритон', 'спутник Нептуна Тритон'],
    description: 'Крупнейший спутник Нептуна, движущийся по ретроградной орбите.',
    mass: '2,14 × 10²² кг', radius: '1 353,4 км',
    distanceFromEarth: 'Меняется в зависимости от положения на орбите',
    orbitalPeriod: '5,877 земных суток', rotationPeriod: 'Синхронное вращение', temperature: 'Около −235 °C',
    facts: ['Тритон обращается вокруг Нептуна в направлении, противоположном вращению планеты.', 'На поверхности Тритона наблюдали активные гейзеры.'],
    sources: ['NASA — спутники Нептуна'],
  },
  orion: {
    name: 'Орион', aliases: ['Орион', 'созвездие Ориона'],
    description: 'Одно из самых известных созвездий, расположенное по обе стороны небесного экватора.',
    facts: ['Пояс Ориона образуют три яркие звезды, расположенные почти на одной линии.', 'В созвездии Ориона находится туманность Ориона — область активного звездообразования.'],
    sources: ['IAU / NASA'],
  },
  'ursa-major': {
    name: 'Большая Медведица', aliases: ['Большая Медведица', 'Большой Ковш', 'Ursa Major'],
    description: 'Большое северное созвездие, содержащее известный астеризм Большой Ковш.',
    facts: ['Большой Ковш — лишь часть созвездия Большой Медведицы.', 'Две крайние звезды чаши Большого Ковша помогают найти Полярную звезду.'],
    sources: ['IAU / NASA'],
  },
}

const russianConstellations: Record<string, { name: string; aliases: string[] }> = {
  And: { name: 'Андромеда', aliases: ['Андромеда'] },
  Ant: { name: 'Насос', aliases: ['Насос'] },
  Aps: { name: 'Райская Птица', aliases: ['Райская Птица', 'Птица'] },
  Aqr: { name: 'Водолей', aliases: ['Водолей'] },
  Aql: { name: 'Орёл', aliases: ['Орел', 'Орёл'] },
  Ara: { name: 'Жертвенник', aliases: ['Жертвенник'] },
  Ari: { name: 'Овен', aliases: ['Овен'] },
  Aur: { name: 'Возничий', aliases: ['Возничий'] },
  Boo: { name: 'Волопас', aliases: ['Волопас'] },
  Cae: { name: 'Резец', aliases: ['Резец'] },
  Cam: { name: 'Жираф', aliases: ['Жираф'] },
  Cnc: { name: 'Рак', aliases: ['Рак'] },
  CVn: { name: 'Гончие Псы', aliases: ['Гончие Псы'] },
  CMa: { name: 'Большой Пёс', aliases: ['Большой Пес', 'Большой Пёс'] },
  CMi: { name: 'Малый Пёс', aliases: ['Малый Пес', 'Малый Пёс'] },
  Cap: { name: 'Козерог', aliases: ['Козерог'] },
  Car: { name: 'Киль', aliases: ['Киль'] },
  Cas: { name: 'Кассиопея', aliases: ['Кассиопея'] },
  Cen: { name: 'Центавр', aliases: ['Центавр'] },
  Cep: { name: 'Цефей', aliases: ['Цефей'] },
  Cet: { name: 'Кит', aliases: ['Кит'] },
  Cha: { name: 'Хамелеон', aliases: ['Хамелеон'] },
  Cir: { name: 'Циркуль', aliases: ['Циркуль'] },
  Col: { name: 'Голубь', aliases: ['Голубь'] },
  Com: { name: 'Волосы Вероники', aliases: ['Волосы Вероники'] },
  CrA: { name: 'Южная Корона', aliases: ['Южная Корона'] },
  CrB: { name: 'Северная Корона', aliases: ['Северная Корона'] },
  Crv: { name: 'Ворон', aliases: ['Ворон'] },
  Crt: { name: 'Чаша', aliases: ['Чаша'] },
  Cru: { name: 'Южный Крест', aliases: ['Южный Крест'] },
  Cyg: { name: 'Лебедь', aliases: ['Лебедь'] },
  Del: { name: 'Дельфин', aliases: ['Дельфин'] },
  Dor: { name: 'Золотая Рыба', aliases: ['Золотая Рыба'] },
  Dra: { name: 'Дракон', aliases: ['Дракон'] },
  Equ: { name: 'Малый Конь', aliases: ['Малый Конь'] },
  Eri: { name: 'Эридан', aliases: ['Эридан'] },
  For: { name: 'Печь', aliases: ['Печь'] },
  Gem: { name: 'Близнецы', aliases: ['Близнецы'] },
  Gru: { name: 'Журавль', aliases: ['Журавль'] },
  Her: { name: 'Геркулес', aliases: ['Геркулес'] },
  Hor: { name: 'Часы', aliases: ['Часы'] },
  Hya: { name: 'Гидра', aliases: ['Гидра'] },
  Hyi: { name: 'Южная Гидра', aliases: ['Южная Гидра'] },
  Ind: { name: 'Индеец', aliases: ['Индеец'] },
  Lac: { name: 'Ящерица', aliases: ['Ящерица'] },
  Leo: { name: 'Лев', aliases: ['Лев'] },
  LMi: { name: 'Малый Лев', aliases: ['Малый Лев'] },
  Lep: { name: 'Заяц', aliases: ['Заяц'] },
  Lib: { name: 'Весы', aliases: ['Весы'] },
  Lup: { name: 'Волк', aliases: ['Волк'] },
  Lyn: { name: 'Рысь', aliases: ['Рысь'] },
  Lyr: { name: 'Лира', aliases: ['Лира'] },
  Men: { name: 'Столовая Гора', aliases: ['Столовая Гора'] },
  Mic: { name: 'Микроскоп', aliases: ['Микроскоп'] },
  Mon: { name: 'Единорог', aliases: ['Единорог'] },
  Mus: { name: 'Муха', aliases: ['Муха'] },
  Nor: { name: 'Наугольник', aliases: ['Наугольник'] },
  Oct: { name: 'Октант', aliases: ['Октант'] },
  Oph: { name: 'Змееносец', aliases: ['Змееносец'] },
  Ori: { name: 'Орион', aliases: ['Орион'] },
  Pav: { name: 'Павлин', aliases: ['Павлин'] },
  Peg: { name: 'Пегас', aliases: ['Пегас'] },
  Per: { name: 'Персей', aliases: ['Персей'] },
  Phe: { name: 'Феникс', aliases: ['Феникс'] },
  Pic: { name: 'Живописец', aliases: ['Живописец'] },
  Psc: { name: 'Рыбы', aliases: ['Рыбы'] },
  PsA: { name: 'Южная Рыба', aliases: ['Южная Рыба'] },
  Pup: { name: 'Корма', aliases: ['Корма'] },
  Pyx: { name: 'Компас', aliases: ['Компас'] },
  Ret: { name: 'Сетка', aliases: ['Сетка'] },
  Sge: { name: 'Стрела', aliases: ['Стрела'] },
  Sgr: { name: 'Стрелец', aliases: ['Стрелец'] },
  Sco: { name: 'Скорпион', aliases: ['Скорпион'] },
  Scl: { name: 'Скульптор', aliases: ['Скульптор'] },
  Sct: { name: 'Щит', aliases: ['Щит'] },
  Ser: { name: 'Змея', aliases: ['Змея'] },
  Sex: { name: 'Секстант', aliases: ['Секстант'] },
  Tau: { name: 'Телец', aliases: ['Телец'] },
  Tel: { name: 'Телескоп', aliases: ['Телескоп'] },
  Tri: { name: 'Треугольник', aliases: ['Треугольник'] },
  TrA: { name: 'Южный Треугольник', aliases: ['Южный Треугольник'] },
  Tuc: { name: 'Тукан', aliases: ['Тукан'] },
  UMa: { name: 'Большая Медведица', aliases: ['Большая Медведица', 'Большой Ковш'] },
  UMi: { name: 'Малая Медведица', aliases: ['Малая Медведица', 'Малый Ковш'] },
  Vel: { name: 'Паруса', aliases: ['Паруса'] },
  Vir: { name: 'Дева', aliases: ['Дева'] },
  Vol: { name: 'Летучая Рыба', aliases: ['Летучая Рыба'] },
  Vul: { name: 'Лисичка', aliases: ['Лисичка'] },
}

export function normalizeSearchText(value: string) {
  return value.trim().toLocaleLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ')
}

export function localizeObject(item: UniverseObject, language: Language): UniverseObject {
  if (language === 'en') return item
  const translation = russianObjects[item.id]
  const localized = translation ? { ...item, ...translation } : { ...item }
  const translateUnit = (value: string | number | null) => typeof value === 'string'
    ? value
      .replace(/\bkg\b/g, 'кг')
      .replace(/\bkm\b/g, 'км')
      .replace(/\bAU\b/g, 'а.е.')
      .replace(/\blight-years?\b/g, 'световых лет')
    : value

  return {
    ...localized,
    mass: translateUnit(localized.mass),
    radius: translateUnit(localized.radius),
    distanceFromSun: translateUnit(localized.distanceFromSun),
    distanceFromEarth: translateUnit(localized.distanceFromEarth),
    orbitalPeriod: translateUnit(localized.orbitalPeriod),
    rotationPeriod: translateUnit(localized.rotationPeriod),
    temperature: translateUnit(localized.temperature),
  }
}

export function localizedObjectAliases(item: UniverseObject, language: Language) {
  const translation = russianObjects[item.id]
  return language === 'ru' ? translation?.aliases ?? [] : []
}

export function localizeConstellationName(
  abbreviation: string,
  englishName: string,
  language: Language,
) {
  return language === 'ru' ? russianConstellations[abbreviation]?.name ?? englishName : englishName
}

export function localizedConstellationAliases(abbreviation: string, language: Language) {
  return language === 'ru' ? russianConstellations[abbreviation]?.aliases ?? [] : []
}

export function getLocalizedConstellationCard(
  abbreviation: string,
  englishName: string,
  uniqueStars: number,
  lineGroups: number,
  legacyFacts: string[],
  language: Language,
) {
  if (language === 'en') {
    return {
      name: englishName,
      description: `${englishName} is one of the 88 constellations in this all-sky guide.`,
      facts: [
        ...legacyFacts,
        `Standard abbreviation: ${abbreviation}.`,
        `The notebook connects ${uniqueStars} mapped star positions across ${lineGroups} line groups.`,
        'Constellation patterns are apparent groupings; their stars can lie at very different distances.',
      ],
      sources: ['IAU constellation designation', 'D3-Celestial star-line data (BSD-3-Clause)'],
    }
  }
  const name = localizeConstellationName(abbreviation, englishName, language)
  const specificFacts: Record<string, string[]> = {
    Ori: ['Пояс Ориона образуют три яркие звезды, расположенные почти на одной линии.', 'В созвездии Ориона находится туманность Ориона — область активного звездообразования.'],
    UMa: ['Большой Ковш — лишь часть созвездия Большой Медведицы.', 'Две крайние звезды чаши Большого Ковша помогают найти Полярную звезду.'],
  }
  const groupsWord = lineGroups % 10 === 1 && lineGroups % 100 !== 11
    ? 'группу'
    : lineGroups % 10 >= 2 && lineGroups % 10 <= 4 && (lineGroups % 100 < 12 || lineGroups % 100 > 14)
      ? 'группы'
      : 'групп'
  return {
    name,
    description: `Созвездие ${name} входит в число 88 созвездий этого атласа всего неба.`,
    facts: [
      ...(specificFacts[abbreviation] ?? []),
      `Общепринятое сокращение: ${abbreviation}.`,
      `На схеме показаны ${uniqueStars} звёздных положений, объединённых в ${lineGroups} ${groupsWord} линий.`,
      'Созвездия — условные фигуры на небе; входящие в них звёзды могут находиться на очень разных расстояниях.',
    ],
    sources: ['Обозначения созвездий Международного астрономического союза (IAU)', 'Данные линий звёзд D3-Celestial (BSD-3-Clause)'],
  }
}

export function getLocalizedObjectById(id: string, language: Language) {
  return language === 'ru' ? russianObjects[id] : undefined
}
