// Выборы в Хлебнице — данные и движок голосования
(function (root) {

const PHOTOS = {
  panorama: 'https://vja-travel.useleadr.com/uploads/ho-nuoc-bao-quanh-thi-tran-co-telc-1.jpeg',
  center: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/Praha%2C_Mal%C3%A9_n%C3%A1m%C4%9Bst%C3%AD.JPG/1280px-Praha%2C_Mal%C3%A9_n%C3%A1m%C4%9Bst%C3%AD.JPG',
  factory: 'https://ekonomickydenik.cz/app/uploads/2021/04/vysoka-pec-v-liberty-ostrava-foto-liberty-steel-group.jpg',
  sidliste: 'https://wave.rozhlas.cz/sites/default/files/9a081768a8e39796130ad45f5485bba5.jpg',
  village: 'https://1gr.cz/fotky/lidovky/20/041/r7/TMR826b1a_232954_10441114.jpg',
  campus: 'https://www.faf.cuni.cz/getmedia/68b731b4-19e5-47db-b6d9-7d63166f0779/Kampus_exterier_m031.jpg',
  polling: 'https://img.ihned.cz/attachment.php/680/77900680/1DdLESMJwTnCGo09fgxzpya3eBjhsKlv/_LB_6613-Praha--25-10-2013--volby--parlam.jpg',
  counting: 'https://www.irozhlas.cz/sites/default/files/styles/zpravy_fotogalerie_medium/public/uploader/_zuj1840_261010-142956_kvr.jpg'
};

const PHOTO_FILES = { cand: true, voters: true };

const DISTRICTS = [
  { id: 'center', name: 'Старый город', photo: 'center', share: 12,
    about: 'Исторический центр: площадь с ратушей, церковь святого Мартина, кафе, магазины, городское управление. Живут чиновники, учителя гимназии, владельцы кафе и пенсионеры из старых городских семей.',
    issues: 'налоги для малого бизнеса, туристы, парковки, ремонт старых домов' },
  { id: 'factory', name: 'Заводской район', photo: 'factory', share: 26,
    about: 'Район вокруг металлургического завода «Сталь Хлебнице», где работают 4 тысячи человек. Владелец завода, иностранный холдинг, третий год говорит о сокращениях. Над районом часто висит смог от коксовни.',
    issues: 'сохранение завода и рабочих мест, зарплаты, смог, больница' },
  { id: 'sidliste', name: 'Южный микрорайон', photo: 'sidliste', share: 32,
    about: 'Панельный жилой массив 1970-х годов, самый большой район города. Молодые семьи, пенсионеры, продавцы, водители, складские рабочие. Очередь в детский сад около года.',
    issues: 'цены и тарифы, детские сады, транспорт, безопасность во дворах' },
  { id: 'village', name: 'Луги', photo: 'village', share: 16,
    about: 'Три деревни, присоединённые к городу в 2003 году. Фермерские хозяйства, частные дома, церковь, автобус до центра ходит четыре раза в день. На выборы здесь ходят, если позовёт священник или староста деревни.',
    issues: 'дороги, автобус, субсидии фермерам, традиции' },
  { id: 'campus', name: 'Академия', photo: 'campus', share: 14,
    about: 'Квартал вокруг Хлебницкого технического университета: корпуса, общежития, съёмные квартиры, коворкинги. Многие студенты голосуют впервые или не голосуют вовсе.',
    issues: 'жильё, экология, свобода в интернете, транспорт' }
];

const PARTIES = [
  { id: 'lib', name: 'Свободные граждане', short: 'СГ', ideology: 'Либерализм', color: '#e0a100',
    core: 'Свобода личности и рынка. Низкие налоги, частная собственность, прозрачная и небольшая власть, интеграция с наднациональным союзом.',
    never: 'Национализация, контроль цен, ограничение прав ради порядка.' },
  { id: 'kon', name: 'Традиция и порядок', short: 'ТП', ideology: 'Консерватизм', color: '#1f3a6b',
    core: 'Семья, церковь, местные обычаи, порядок на улицах. Перемены постепенные, без резких реформ. Поддержка местных хозяев.',
    never: 'Резкая ломка устоявшегося, ограничение роли церкви, ослабление полиции.' },
  { id: 'sd', name: 'Социал-демократы', short: 'СД', ideology: 'Социал-демократия', color: '#d9452b',
    core: 'Рыночная экономика с сильной социальной защитой. Профсоюзы, бесплатные медицина и образование, прогрессивные налоги, помощь слабым.',
    never: 'Приватизация больниц и школ, урезание социальных выплат.' },
  { id: 'kom', name: 'Рабочая партия', short: 'РП', ideology: 'Коммунизм', color: '#8f1010',
    core: 'Общественная собственность на крупные предприятия, контроль цен на базовые товары, власть трудящихся, равенство доходов.',
    never: 'Приватизация, снижение налогов для бизнеса, союз с работодателями.' },
  { id: 'nat', name: 'Отчина', short: 'ОТ', ideology: 'Национализм', color: '#6b4f2a',
    core: 'Интересы своей нации прежде всего. Приоритет местным жителям, независимость от наднационального союза, защита от иностранного капитала, сильная власть.',
    never: 'Передача решений внешним структурам, продажа активов иностранцам.' },
  { id: 'gre', name: 'Зелёные', short: 'Зел', ideology: 'Экологизм', color: '#2e8b57',
    core: 'Защита природы и здоровья людей. Чистый воздух, общественный транспорт и велосипеды, участие граждан в решениях, права меньшинств.',
    never: 'Новые загрязняющие производства, вырубка парков, отказ от экологических норм.' }
];

// Темы (что волнует избирателей)
const TAGS = {
  zavod: 'сохранение завода', zarplata: 'зарплаты', ceny: 'цены и тарифы', socz: 'пенсии и соцподдержка',
  deti: 'детские сады и школы', transport: 'транспорт', eko: 'экология и смог', nalogi: 'налоги и бизнес',
  poryadok: 'порядок и безопасность', tradicii: 'традиции и церковь', selo: 'деревни и фермеры',
  zhile: 'жильё', svoboda: 'свобода и прозрачность', medicina: 'больница', kultura: 'культура и центр', molod: 'молодёжь и досуг'
};

// Пункты программы: tags — каким темам помогает (+) или вредит (−); fit — как пункт сочетается с идеологией партии
const POINTS = [
  { id: 'p01', text: 'Продать городскую долю в заводе частному инвестору, деньги направить на ремонт дорог',
    tags: { nalogi: 1, transport: 1, zavod: -1 }, fit: { lib: 2, kon: 1, sd: -1, kom: -2, nat: -2, gre: 0 } },
  { id: 'p02', text: 'Выкупить завод в собственность города и запретить массовые сокращения',
    tags: { zavod: 2, zarplata: 1, nalogi: -1 }, fit: { lib: -2, kon: -1, sd: 1, kom: 2, nat: 1, gre: -1 } },
  { id: 'p03', text: 'Закрыть коксовню к 2030 году, рабочих переобучить за счёт города',
    tags: { eko: 2, zavod: -1, medicina: 1 }, fit: { lib: 0, kon: -1, sd: 1, kom: -1, nat: -1, gre: 2 } },
  { id: 'p04', text: 'Обязать завод поставить фильтры на трубы, иначе штрафы',
    tags: { eko: 1, medicina: 1 }, fit: { lib: -1, kon: 0, sd: 1, kom: 1, nat: 0, gre: 2 } },
  { id: 'p05', text: 'Снизить городской налог на недвижимость и сборы с малого бизнеса',
    tags: { nalogi: 2, socz: -1 }, fit: { lib: 2, kon: 1, sd: -1, kom: -2, nat: 0, gre: 0 } },
  { id: 'p06', text: 'Заморозить тарифы на отопление и воду на два года',
    tags: { ceny: 2, nalogi: -1 }, fit: { lib: -2, kon: 0, sd: 1, kom: 2, nat: 1, gre: 0 } },
  { id: 'p07', text: 'Бесплатный проезд в автобусах для пенсионеров и школьников',
    tags: { transport: 1, socz: 1, deti: 1 }, fit: { lib: -1, kon: 0, sd: 2, kom: 1, nat: 0, gre: 1 } },
  { id: 'p08', text: 'Построить детский сад на 200 мест в Южном микрорайоне',
    tags: { deti: 2 }, fit: { lib: 0, kon: 1, sd: 1, kom: 1, nat: 0, gre: 0 } },
  { id: 'p09', text: 'Камеры видеонаблюдения во всех дворах и муниципальная полиция в каждом районе',
    tags: { poryadok: 2, svoboda: -1 }, fit: { lib: -2, kon: 2, sd: 0, kom: 0, nat: 2, gre: -1 } },
  { id: 'p10', text: 'Открытый бюджет города онлайн и трансляции заседаний городского совета',
    tags: { svoboda: 2 }, fit: { lib: 2, kon: 0, sd: 1, kom: 0, nat: 0, gre: 1 } },
  { id: 'p11', text: 'Отремонтировать дорогу в Луги и пустить автобус каждые 30 минут',
    tags: { selo: 2, transport: 1 }, fit: { lib: 0, kon: 1, sd: 1, kom: 1, nat: 1, gre: 1 } },
  { id: 'p12', text: 'Субсидии местным фермерам и городской рынок только с хлебницкими продуктами',
    tags: { selo: 2, tradicii: 1, nalogi: -1 }, fit: { lib: -1, kon: 2, sd: 0, kom: 0, nat: 2, gre: 1 } },
  { id: 'p13', text: 'Приоритет коренным жителям при приёме на городскую работу и выдаче жилья',
    tags: { zhile: 1, zarplata: 1, svoboda: -2 }, fit: { lib: -2, kon: 0, sd: -2, kom: -1, nat: 2, gre: -2 } },
  { id: 'p14', text: 'Велодорожки по всему городу и трамвайная линия до Академии',
    tags: { transport: 1, eko: 1, molod: 1 }, fit: { lib: 1, kon: -1, sd: 1, kom: 0, nat: -1, gre: 2 } },
  { id: 'p15', text: 'Городское арендное жильё для молодых семей и студентов по низкой цене',
    tags: { zhile: 2, deti: 1 }, fit: { lib: -1, kon: 0, sd: 2, kom: 2, nat: 0, gre: 1 } },
  { id: 'p16', text: 'Реставрация домов на площади и программа для туристов',
    tags: { kultura: 2, nalogi: 1 }, fit: { lib: 1, kon: 2, sd: 0, kom: -1, nat: 1, gre: 0 } },
  { id: 'p17', text: 'Поднять на 15% зарплаты учителям и медсёстрам городских учреждений',
    tags: { zarplata: 1, medicina: 1, deti: 1, nalogi: -1 }, fit: { lib: -1, kon: 0, sd: 2, kom: 2, nat: 0, gre: 1 } },
  { id: 'p18', text: 'Передать городскую больницу частной сети, чтобы она купила новое оборудование',
    tags: { medicina: -1, nalogi: 1, socz: -1 }, fit: { lib: 2, kon: 0, sd: -2, kom: -2, nat: -1, gre: -1 } },
  { id: 'p19', text: 'Отремонтировать церковь святого Мартина и проводить «День хлеба» за счёт города',
    tags: { tradicii: 2, kultura: 1 }, fit: { lib: -1, kon: 2, sd: 0, kom: -2, nat: 1, gre: 0 } },
  { id: 'p20', text: 'Бесплатный Wi-Fi в центре и молодёжный коворкинг в старой библиотеке',
    tags: { molod: 2, svoboda: 1 }, fit: { lib: 1, kon: 0, sd: 1, kom: 0, nat: 0, gre: 1 } },
  { id: 'p21', text: 'Отказаться от денег наднационального союза, чтобы не выполнять его требования',
    tags: { tradicii: 1, selo: -1, eko: -1 }, fit: { lib: -2, kon: 0, sd: -1, kom: 1, nat: 2, gre: -2 } },
  { id: 'p22', text: 'Получить деньги наднационального союза на очистные сооружения и парки',
    tags: { eko: 2, selo: 1 }, fit: { lib: 1, kon: 0, sd: 1, kom: 0, nat: -2, gre: 2 } },
  { id: 'p23', text: 'Ежемесячные бесплатные концерты и фестивали на площади',
    tags: { molod: 1, kultura: 1 }, fit: { lib: 0, kon: 0, sd: 0, kom: 0, nat: 0, gre: 0 } },
  { id: 'p24', text: 'Запретить ночную продажу алкоголя в Южном микрорайоне',
    tags: { poryadok: 1, svoboda: -1, molod: -1 }, fit: { lib: -2, kon: 2, sd: 0, kom: 0, nat: 1, gre: 0 } }
];

const SLOGANS = [
  'Хлебнице — для своих', 'Работа, а не обещания', 'Чистый воздух — здоровые дети', 'Порядок в каждом дворе',
  'Город, где хочется остаться', 'Меньше налогов — больше свободы', 'Завод — наш', 'Свой человек в ратуше'
];

// Внешность и биография
const LOOK = {
  face: [
    { id: 'm1', label: 'Мужчина, около 30', g: 'm', age: 'y' }, { id: 'm2', label: 'Мужчина, около 47', g: 'm', age: 'm' },
    { id: 'm3', label: 'Мужчина, около 63', g: 'm', age: 'o' }, { id: 'f1', label: 'Женщина, около 28', g: 'f', age: 'y' },
    { id: 'f2', label: 'Женщина, около 45', g: 'f', age: 'm' }, { id: 'f3', label: 'Женщина, около 62', g: 'f', age: 'o' }
  ],
  outfit: [ { id: 'shirt', label: 'Рубашка без галстука' }, { id: 'suit', label: 'Костюм с галстуком' }, { id: 'work', label: 'Рабочая куртка' } ],
  bg: [ { id: 'center', label: 'Площадь с ратушей' }, { id: 'factory', label: 'У завода' }, { id: 'sidliste', label: 'Двор микрорайона' },
        { id: 'village', label: 'Деревня Луги' }, { id: 'campus', label: 'Университет' } ],
  detail: [ { id: 'none', label: 'Без деталей' }, { id: 'helmet', label: 'Каска в руке' }, { id: 'child', label: 'С ребёнком' },
            { id: 'bike', label: 'С велосипедом' }, { id: 'book', label: 'С книгой' }, { id: 'dog', label: 'С собакой' } ],
  prof: [ { id: 'lawyer', label: 'Юрист' }, { id: 'doctor', label: 'Врач' }, { id: 'teacher', label: 'Учитель' },
          { id: 'steel', label: 'Сталевар' }, { id: 'business', label: 'Предприниматель' }, { id: 'it', label: 'Программист' },
          { id: 'farmer', label: 'Фермер' }, { id: 'police', label: 'Полицейский' }, { id: 'eco', label: 'Экоактивист' } ],
  origin: [ { id: 'factory', label: 'Вырос в заводском районе' }, { id: 'center', label: 'Из старой семьи Старого города' },
            { id: 'village', label: 'Родом из деревни Луги' }, { id: 'capital', label: 'Переехал из столицы' } ]
};

// Как образ и биография сочетаются с идеологией партии (−2 — противоречие, которое заметят)
const IMAGE_FIT = {
  lib: { outfit: { work: -1 }, prof: { business: 1, lawyer: 1, it: 1, steel: -1 }, endorse: { union: -1, chamber: 1 } },
  kon: { outfit: { suit: 1 }, prof: { police: 1, farmer: 1, eco: -1 }, detail: { child: 1 }, endorse: { priest: 1, farmers: 1 } },
  sd:  { prof: { doctor: 1, teacher: 1, business: -1 }, endorse: { union: 1, seniors: 1, chamber: -1 } },
  kom: { outfit: { suit: -1, work: 1 }, prof: { business: -2, lawyer: -1, steel: 2 }, bg: { factory: 1 }, endorse: { chamber: -2, union: 1, priest: -1 } },
  nat: { prof: { police: 1, eco: -1 }, origin: { capital: -2, village: 1 }, endorse: { hockey: 1, students: -1 } },
  gre: { outfit: { suit: -1 }, prof: { eco: 2, steel: -1, police: -1 }, detail: { bike: 1, helmet: -1 }, bg: { factory: -1 }, endorse: { students: 1, chamber: -1 } }
};

const CHANNELS = [
  { id: 'tv', label: 'Ролики на «Хлебнице-ТВ»' }, { id: 'paper', label: 'Газета «Хлебницкий вестник»' },
  { id: 'social', label: 'Соцсети и мессенджеры' }, { id: 'gate', label: 'Листовки у проходной завода' },
  { id: 'door', label: 'Обход квартир в Южном микрорайоне' }, { id: 'village', label: 'Встречи в деревнях Луги' },
  { id: 'concert', label: 'Концерт на площади' }
];

const ENDORSE = [
  { id: 'union', label: 'Профсоюз металлургов' }, { id: 'priest', label: 'Настоятель церкви святого Мартина' },
  { id: 'farmers', label: 'Ассоциация фермеров Луги' }, { id: 'students', label: 'Студенческий совет Академии' },
  { id: 'chamber', label: 'Торговая палата Хлебнице' }, { id: 'hockey', label: 'Хоккейный клуб «Сталь Хлебнице»' },
  { id: 'seniors', label: 'Совет пенсионеров' }
];

const CULTURE = {
  par: { label: 'Патриархальная', text: 'Политика города и страны кажется далёкой. Ориентируется на местных авторитетов: священника, старосту, соседей. Сам на власть повлиять не пытается.' },
  sub: { label: 'Подданническая', text: 'Знает, что такое власть, и ждёт от неё порядка и выплат, но не верит, что может на неё повлиять. Голосует по привычке или по призыву «сверху».' },
  act: { label: 'Активистская (культура участия)', text: 'Считает, что может влиять на власть: читает программы, сравнивает кандидатов, участвует в обсуждениях, ходит на выборы.' }
};

// 16 избирателей = 40 000 человек в списках
const VOTERS = [
  { id: 'v01', name: 'Ядвига Ковальская', age: 74, g: 'f', job: 'Пенсионерка, 30 лет бухгалтер завода', d: 'sidliste', c: 'sub', n: 3600,
    quote: 'Пенсию подняли на триста марок, а отопление на тысячу.', base: .74, protest: .15, thr: 4.6,
    w: { ceny: 3, socz: 3, medicina: 2, poryadok: 2, transport: 1, tradicii: 1 },
    aff: { lib: -1, kon: 1, sd: 2, kom: 1, nat: 0, gre: -1 },
    img: { face: { m1: -1, f1: -1, m2: .5, f2: .5, m3: 1, f3: 1 }, outfit: { suit: 1 }, detail: { child: 1, dog: .5, bike: -.5 }, bg: { sidliste: 1 },
           prof: { doctor: 2, teacher: 1, it: -1, eco: -1 }, origin: { factory: 1, capital: -1 } },
    reach: { tv: 1, paper: .8, social: .1, door: .6, concert: .2 }, endorse: { seniors: 2, priest: .5, union: .5 } },
  { id: 'v02', name: 'Ласло Варга', age: 67, g: 'm', job: 'Бывший сталевар, на пенсии', d: 'factory', c: 'sub', n: 3400,
    quote: 'При старом директоре завод работал в три смены. Теперь его продадут по кускам.', base: .68, protest: .45, thr: 5.2,
    w: { zavod: 3, ceny: 2, socz: 2, poryadok: 1 },
    aff: { lib: -2, kon: 0, sd: 1, kom: 2, nat: 1, gre: -2 },
    img: { face: { m3: 1, f3: .5, m1: -1, f1: -1 }, outfit: { work: 1, suit: -.5 }, bg: { factory: 2 }, detail: { helmet: 1.5, bike: -.5 },
           prof: { steel: 2, it: -1, lawyer: -1, eco: -1.5 }, origin: { factory: 2, capital: -2 } },
    reach: { tv: 1, paper: .6, gate: .3, door: .5 }, endorse: { union: 1.5, seniors: 1, hockey: .5 } },
  { id: 'v03', name: 'Мирко Петрович', age: 41, g: 'm', job: 'Сварщик на заводе, член профсоюза', d: 'factory', c: 'act', n: 4200,
    quote: 'Мне нужна работа через пять лет, а не фестиваль на площади. И чтобы сын не кашлял от смога.', base: .6, protest: .25, thr: 5.0,
    w: { zavod: 3, zarplata: 3, eko: 1, transport: 1, nalogi: .5 },
    aff: { lib: -1, kon: 0, sd: 2, kom: 1, nat: 0, gre: -1 },
    img: { face: { m2: .5, f2: .5 }, outfit: { work: 1.5, suit: -1 }, bg: { factory: 1.5 }, detail: { helmet: 1 },
           prof: { steel: 2, lawyer: -.5, it: -.5 }, origin: { factory: 1.5, capital: -1.5 } },
    reach: { gate: 1, social: .5, tv: .4, door: .4, concert: .3 }, endorse: { union: 2, hockey: 1, chamber: -1 } },
  { id: 'v04', name: 'Илона Сабо', age: 36, g: 'f', job: 'Кассирша в супермаркете, двое детей', d: 'sidliste', c: 'sub', n: 2600,
    quote: 'В воскресенье у меня смена. Да и какая разница, кто там будет.', base: .4, protest: .3, thr: 5.0,
    w: { ceny: 3, deti: 2, zarplata: 2, transport: 1, poryadok: 1 },
    aff: { lib: 0, kon: 0, sd: 1, kom: 1, nat: 1, gre: 0 },
    img: { face: { f2: 1, f1: .5 }, outfit: { shirt: 1, suit: -.5 }, bg: { sidliste: 1.5 }, detail: { child: 1 },
           prof: { doctor: 1, teacher: 1, business: -.5 }, origin: { capital: -1 } },
    reach: { tv: .6, social: .7, door: .6, concert: .4 }, endorse: { hockey: .5 } },
  { id: 'v05', name: 'Агнешка Вуйцик', age: 29, g: 'f', job: 'В декрете, до этого менеджер в банке', d: 'sidliste', c: 'act', n: 2600,
    quote: 'В нашем родительском чате все спрашивают одно: где детский сад и почему во дворе темно.', base: .56, protest: .1, thr: 4.6,
    w: { deti: 3, poryadok: 2, eko: 2, transport: 1, zhile: 1, ceny: 1 },
    aff: { lib: 1, kon: 1, sd: 1, kom: -1, nat: 0, gre: 1 },
    img: { face: { f1: 1, f2: 1, m1: .5 }, outfit: { shirt: 1 }, bg: { sidliste: 1, campus: .5 }, detail: { child: 2, dog: .5, helmet: -.5 },
           prof: { doctor: 1.5, teacher: 1.5 } },
    reach: { social: 1, door: .5, tv: .3, concert: .4 }, endorse: { priest: .3 } },
  { id: 'v06', name: 'Мария Ионеску', age: 52, g: 'f', job: 'Учительница истории в гимназии', d: 'center', c: 'act', n: 1800,
    quote: 'Я прочитаю все шесть программ. И замечу, если кандидат обещает то, против чего его партия.', base: .85, protest: .05, thr: 4.4,
    w: { deti: 2, kultura: 2, zarplata: 2, svoboda: 2, eko: 1, medicina: 1 },
    aff: { lib: 1, kon: 0, sd: 2, kom: -1, nat: -2, gre: 1 },
    img: { face: { f2: .5, f3: .5 }, outfit: { shirt: .5 }, bg: { center: 1, campus: 1 }, detail: { book: 1.5, helmet: -.5 },
           prof: { teacher: 2, doctor: 1, police: -.5 } },
    reach: { paper: 1, tv: .5, social: .5, door: .3 }, endorse: { students: 1, union: .5, priest: -.3, hockey: -.5 } },
  { id: 'v07', name: 'Драган Илич', age: 46, g: 'm', job: 'Водитель городского автобуса', d: 'sidliste', c: 'sub', n: 2000,
    quote: 'Все они одинаковые. Пойду и проголосую за того, кого они больше всех боятся.', base: .48, protest: .55, thr: 5.4,
    w: { transport: 3, zarplata: 2, ceny: 2, poryadok: 1, nalogi: 1 },
    aff: { lib: -1, kon: 0, sd: 0, kom: 1, nat: 1.5, gre: -1 },
    img: { outfit: { work: 1, suit: -1.5 }, bg: { sidliste: 1, factory: .5 }, detail: { bike: -1, helmet: .5, dog: .5 },
           prof: { steel: 1, lawyer: -1.5, it: -1, eco: -1 }, origin: { capital: -2 } },
    reach: { tv: .6, social: .6, gate: .4, concert: .4, door: .3 }, endorse: { hockey: 1.5, union: 1 } },
  { id: 'v08', name: 'Андраш Молнар', age: 48, g: 'm', job: 'Владелец кафе на площади', d: 'center', c: 'act', n: 1600,
    quote: 'Каждый год новый сбор. Скоро проще закрыть кафе, чем платить городу.', base: .8, protest: .1, thr: 4.6,
    w: { nalogi: 3, kultura: 2, poryadok: 1, svoboda: 1, transport: 1 },
    aff: { lib: 2, kon: 1, sd: -1, kom: -2, nat: 0, gre: 0 },
    img: { outfit: { suit: .5, shirt: .5, work: -.5 }, bg: { center: 1.5 }, detail: { dog: .5 },
           prof: { business: 2, lawyer: 1 } },
    reach: { social: .6, paper: .6, tv: .4, concert: .3 }, endorse: { chamber: 2, union: -1 } },
  { id: 'v09', name: 'Марек Новицкий', age: 31, g: 'm', job: 'Программист, работает удалённо на фирму из столицы', d: 'campus', c: 'act', n: 1600,
    quote: 'Хочу видеть, куда идут мои налоги. И чтобы до центра можно было доехать не на машине.', base: .58, protest: .2, thr: 5.0,
    w: { svoboda: 3, zhile: 2, transport: 2, eko: 1, nalogi: 1, molod: 1 },
    aff: { lib: 2, kon: -1, sd: 0, kom: -2, nat: -2, gre: 1 },
    img: { face: { m1: 1, f1: 1, m3: -.5, f3: -.5 }, outfit: { shirt: 1, suit: -.5 }, bg: { campus: 1 }, detail: { bike: 1.5, book: .5 },
           prof: { it: 2, business: 1, police: -1 } },
    reach: { social: 1.2, paper: .1, concert: .3 }, endorse: { students: .5, chamber: .5, priest: -1 } },
  { id: 'v10', name: 'Лаура Попеску', age: 20, g: 'f', job: 'Студентка-биолог, волонтёр', d: 'campus', c: 'act', n: 2200,
    quote: 'Коксовня в двух километрах от общежития. Я хочу знать, кто из кандидатов это признаёт.', base: .5, protest: .15, thr: 5.0,
    w: { eko: 3, zhile: 2, svoboda: 2, molod: 2, transport: 1, kultura: 1 },
    aff: { lib: 1, kon: -2, sd: 1, kom: -1, nat: -3, gre: 2 },
    img: { face: { m1: 1, f1: 1, m3: -1, f3: -1 }, outfit: { suit: -1, shirt: 1 }, bg: { campus: 1.5, factory: -.5 }, detail: { bike: 1.5, book: 1, helmet: -.5 },
           prof: { eco: 2, doctor: .5, police: -1.5 } },
    reach: { social: 1.3, concert: .6, door: .2 }, endorse: { students: 2, priest: -1, chamber: -.5 } },
  { id: 'v11', name: 'Янис Озолс', age: 21, g: 'm', job: 'Студент, подрабатывает курьером', d: 'campus', c: 'sub', n: 1800,
    quote: 'Голосовать? Я плачу за комнату половину того, что зарабатываю. Пусть сначала это решат.', base: .22, protest: .5, thr: 5.6,
    w: { zhile: 3, zarplata: 2, molod: 2, transport: 1, ceny: 1, svoboda: 1 },
    aff: { lib: 0, kon: -1, sd: 0, kom: 0, nat: 0, gre: 0 },
    img: { face: { m1: 1.5, f1: 1, m3: -1, f3: -1 }, outfit: { suit: -1.5, shirt: 1 }, bg: { campus: 1 }, detail: { bike: 1, dog: .5 },
           prof: { it: 1, lawyer: -1 } },
    reach: { social: 1.2, concert: 1, door: .2 }, endorse: { hockey: 1, students: .5 } },
  { id: 'v12', name: 'Стефан Георгиев', age: 58, g: 'm', job: 'Фермер, 80 гектаров пшеницы', d: 'village', c: 'par', n: 3400,
    quote: 'Что решают в ратуше, нас мало касается. Священник скажет, за кого, — схожу.', base: .45, protest: .25, thr: 4.8,
    w: { selo: 3, tradicii: 2, nalogi: 1, poryadok: 1 },
    aff: { lib: -1, kon: 2, sd: 0, kom: 0, nat: 1, gre: -1 },
    img: { face: { m2: .5, m3: .5 }, outfit: { work: 1, suit: -.5 }, bg: { village: 2, campus: -1 }, detail: { dog: 1, bike: -.5 },
           prof: { farmer: 2, police: .5, it: -1, eco: -1 }, origin: { village: 2, capital: -2 } },
    reach: { village: 1, paper: .4, tv: .5, door: .4 }, endorse: { farmers: 2, priest: 1.5, union: -.5 } },
  { id: 'v13', name: 'Анна Ковач', age: 79, g: 'f', job: 'Пенсионерка, всю жизнь в деревне', d: 'village', c: 'par', n: 3000,
    quote: 'Автобус до врача ходит четыре раза в день. А в город я и не езжу больше.', base: .42, protest: .1, thr: 4.6,
    w: { tradicii: 3, medicina: 2, transport: 2, socz: 2, selo: 1 },
    aff: { lib: -1, kon: 2, sd: 1, kom: 0, nat: 0, gre: -1 },
    img: { face: { m3: 1, f3: 1.5, m1: -1, f1: -1 }, outfit: { suit: 1 }, bg: { village: 1.5 }, detail: { child: 1, dog: .5, bike: -.5 },
           prof: { doctor: 1.5, teacher: 1, it: -1.5 }, origin: { village: 1.5, capital: -1.5 } },
    reach: { tv: 1, village: .8, door: .8, paper: .6 }, endorse: { priest: 2, seniors: 1 } },
  { id: 'v14', name: 'Ивана Юрич', age: 34, g: 'f', job: 'Медсестра городской больницы', d: 'factory', c: 'act', n: 2800,
    quote: 'Если больницу продадут сети, половина отделений закроется. Я это уже видела в соседнем городе.', base: .6, protest: .2, thr: 4.8,
    w: { medicina: 3, zarplata: 2, deti: 1, eko: 1, ceny: 1 },
    aff: { lib: 0, kon: 0, sd: 2, kom: 0, nat: -1, gre: 1 },
    img: { face: { f1: .5, f2: .5 }, outfit: { shirt: .5 }, detail: { child: .5 }, prof: { doctor: 2, teacher: .5, business: -.5 } },
    reach: { social: .8, tv: .4, gate: .4, door: .4 }, endorse: { union: 1.5 } },
  { id: 'v15', name: 'Милан Хорват', age: 60, g: 'm', job: 'Полицейский на пенсии', d: 'center', c: 'sub', n: 1400,
    quote: 'Раньше в центре было спокойно. Порядок наводят полицией, а не трансляциями заседаний.', base: .8, protest: .35, thr: 4.6,
    w: { poryadok: 3, tradicii: 1, socz: 1, ceny: 1, svoboda: -1 },
    aff: { lib: -1, kon: 2, sd: 0, kom: 0, nat: 2, gre: -2 },
    img: { face: { m2: .5, m3: .5 }, outfit: { suit: 1 }, detail: { dog: 1, bike: -1 }, prof: { police: 2, lawyer: .5, eco: -1.5 }, origin: { capital: -1 } },
    reach: { tv: 1, paper: .8 }, endorse: { hockey: 1, priest: .5, students: -1 } },
  { id: 'v16', name: 'Даниэл Мурешан', age: 23, g: 'm', job: 'Кладовщик, работает посменно, ни разу не голосовал', d: 'sidliste', c: 'par', n: 2000,
    quote: 'Политика — это для тех, кому нечего делать. Вот если бы «Сталь» вышел в высшую лигу…', base: .14, protest: .4, thr: 5.8,
    w: { zarplata: 2, molod: 2, zhile: 1, ceny: 1, kultura: 1 },
    aff: { lib: 0, kon: 0, sd: 0, kom: 0, nat: .5, gre: 0 },
    img: { face: { m1: 1.5, f1: 1, m3: -1 }, outfit: { suit: -1.5 }, detail: { dog: .5, bike: .5 }, prof: { it: .5, lawyer: -1 } },
    reach: { social: 1, concert: 1.2, door: .3 }, endorse: { hockey: 2 } }
];

// Соперники (боты) для каждой партии
const BOTS = {
  lib: { name: 'Филип Ковальчик', face: 'm1', outfit: 'shirt', bg: 'center', detail: 'book', prof: 'lawyer', origin: 'capital',
         points: ['p05', 'p10', 'p14', 'p20', 'p22'], slogan: 'Меньше налогов — больше свободы',
         channels: { social: 4, tv: 2, paper: 1, door: 1, concert: 2 }, endorse: ['chamber', 'students'] },
  kon: { name: 'Ярослав Немет', face: 'm3', outfit: 'suit', bg: 'center', detail: 'dog', prof: 'lawyer', origin: 'center',
         points: ['p09', 'p16', 'p19', 'p12', 'p08'], slogan: 'Порядок в каждом дворе',
         channels: { tv: 3, paper: 3, village: 2, door: 2 }, endorse: ['priest', 'seniors'] },
  sd:  { name: 'Гана Стоянова', face: 'f2', outfit: 'shirt', bg: 'sidliste', detail: 'none', prof: 'doctor', origin: 'factory',
         points: ['p07', 'p17', 'p15', 'p08', 'p04'], slogan: 'Город, где хочется остаться',
         channels: { tv: 3, gate: 2, door: 3, paper: 2 }, endorse: ['union', 'seniors'] },
  kom: { name: 'Богдан Марин', face: 'm3', outfit: 'work', bg: 'factory', detail: 'helmet', prof: 'steel', origin: 'factory',
         points: ['p02', 'p06', 'p15', 'p07', 'p17'], slogan: 'Завод — наш',
         channels: { gate: 4, paper: 2, door: 2, tv: 2 }, endorse: ['union', 'hockey'] },
  nat: { name: 'Радко Ткач', face: 'm2', outfit: 'shirt', bg: 'center', detail: 'dog', prof: 'police', origin: 'village',
         points: ['p13', 'p21', 'p09', 'p12', 'p24'], slogan: 'Хлебнице — для своих',
         channels: { social: 3, tv: 2, gate: 2, concert: 2, village: 1 }, endorse: ['hockey', 'priest'] },
  gre: { name: 'Люция Балог', face: 'f1', outfit: 'shirt', bg: 'campus', detail: 'bike', prof: 'eco', origin: 'center',
         points: ['p03', 'p14', 'p22', 'p10', 'p04'], slogan: 'Чистый воздух — здоровые дети',
         channels: { social: 5, concert: 2, door: 2, paper: 1 }, endorse: ['students', 'farmers'] }
};

// ---------- движок ----------
const byId = (arr, id) => arr.find(x => x.id === id);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const MOB = { door: 1, village: 1, concert: 1, gate: .6, social: .4, tv: .2, paper: .2 };
const CULT_NOTICE = { act: 1, sub: .55, par: .3 };

// противоречия кандидата идеологии партии
function credibility(c) {
  const issues = []; let score = 0;
  c.points.forEach(pid => { const p = byId(POINTS, pid); const f = p.fit[c.party];
    score += f; if (f <= -2) issues.push({ kind: 'point', text: p.text, sev: 2 }); else if (f === -1) issues.push({ kind: 'point', text: p.text, sev: 1 }); });
  const fit = IMAGE_FIT[c.party] || {};
  const cats = { outfit: 'outfit', prof: 'prof', detail: 'detail', bg: 'bg', origin: 'origin' };
  Object.keys(cats).forEach(cat => { const v = fit[cat] && fit[cat][c[cat]]; if (v) { score += v; if (v <= -1) {
      const lab = byId(LOOK[cat], c[cat]).label; issues.push({ kind: cat, text: lab, sev: v <= -2 ? 2 : 1 }); } } });
  (c.endorse || []).forEach(e => { const v = fit.endorse && fit.endorse[e]; if (v) { score += v; if (v <= -1) issues.push({ kind: 'endorse', text: byId(ENDORSE, e).label, sev: v <= -2 ? 2 : 1 }); } });
  return { score, issues, penalty: issues.reduce((s, i) => s + (i.sev === 2 ? 1 : .35), 0) };
}

function factors(v, c) {
  const f = [];
  c.points.forEach(pid => { const p = byId(POINTS, pid); let s = 0; for (const t in p.tags) s += p.tags[t] * (v.w[t] || 0);
    if (s) f.push({ type: 'point', label: p.text, val: s * .22 }); });
  ['face', 'outfit', 'bg', 'detail', 'prof', 'origin'].forEach(cat => { const val = v.img[cat] && v.img[cat][c[cat]];
    if (val) f.push({ type: cat, label: byId(LOOK[cat], c[cat]).label, val: val * .45 }); });
  (c.endorse || []).forEach(e => { const val = v.endorse[e]; if (val) f.push({ type: 'endorse', label: byId(ENDORSE, e).label, val: val * .5 }); });
  return f;
}

function reachOf(v, c) { let r = 0; for (const ch in c.channels) r += c.channels[ch] * (v.reach[ch] || 0); return r / 10; }

function utility(v, c) {
  const aware = .3 + .7 * Math.min(1, reachOf(v, c) * 1.7);
  const fs = factors(v, c); const sum = fs.reduce((s, x) => s + x.val, 0);
  const cred = credibility(c);
  const aff = (v.aff[c.party] || 0) * .6;
  const pen = cred.penalty * CULT_NOTICE[v.c] * 1.2;
  return { U: aff + aware * sum - pen, aware, fs, aff, pen };
}

function simulate(cands) {
  const res = { cands: cands.map(c => ({ ...c, votes: 0, byD: {} })), spoiled: 0, voted: 0, total: 0, voters: [], byD: {} };
  DISTRICTS.forEach(d => res.byD[d.id] = { total: 0, voted: 0, spoiled: 0 });
  VOTERS.forEach(v => {
    const us = cands.map(c => utility(v, c));
    const sat = Math.max(...us.map(u => u.U));
    let mob = 0;
    cands.forEach(c => { for (const ch in c.channels) mob += c.channels[ch] * (v.reach[ch] || 0) * MOB[ch] / 10;
      if (v.c === 'par') (c.endorse || []).forEach(e => { if ((v.endorse[e] || 0) >= 1.5) mob += .9; }); });
    mob = Math.min(.2, mob * .025);
    const p = clamp(v.base + mob + .07 * (sat - v.thr), .03, .92);
    const pr = v.protest * clamp(.35 + (v.thr - sat) * .25, 0, 1);
    // протест: за самого радикального из «системных противников» или порча бюллетеня
    const radIdx = cands.map((c, i) => [i, c.party]).filter(x => x[1] === 'nat' || x[1] === 'kom')
      .sort((a, b) => (v.aff[b[1]] || 0) - (v.aff[a[1]] || 0))[0];
    const protestTo = radIdx && (v.aff[radIdx[1]] || 0) >= 0 ? radIdx[0] : -1;
    // кандидаты одной партии делят её голоса: вес партии = средний вес её кандидатов
    const ex = us.map(u => Math.exp(u.U / 1.1));
    const grp = {}; cands.forEach((c, i) => { (grp[c.party] = grp[c.party] || []).push(i); });
    const pw = {}; let ez = 0;
    for (const p in grp) { const sum = grp[p].reduce((a, i) => a + ex[i], 0); pw[p] = sum; ez += sum / grp[p].length; }
    const share = ex.map((e, i) => { const p = cands[i].party; return (pw[p] / grp[p].length / ez) * (e / pw[p]) * (1 - pr); });
    if (protestTo >= 0) share[protestTo] += pr;
    const voters = v.n * p;
    res.total += v.n; res.voted += voters; res.byD[v.d].total += v.n; res.byD[v.d].voted += voters;
    if (protestTo < 0) { res.spoiled += voters * pr; res.byD[v.d].spoiled += voters * pr; }
    share.forEach((s, i) => { res.cands[i].votes += voters * s; res.cands[i].byD[v.d] = (res.cands[i].byD[v.d] || 0) + voters * s; });
    let best = 0; share.forEach((s, i) => { if (s > share[best]) best = i; });
    res.voters.push({ v, p, pr, sat, us, share, best, protestTo });
  });
  const valid = res.voted - res.spoiled;
  res.cands.forEach(c => c.pct = c.votes / valid * 100);
  res.turnout = res.voted / res.total * 100;
  res.order = res.cands.map((c, i) => i).sort((a, b) => res.cands[b].votes - res.cands[a].votes);
  return res;
}

function botCandidate(party) { return { party, bot: true, ...BOTS[party] }; }

const API_URL = 'https://script.google.com/macros/s/AKfycbxPq35lOphAawXMOfqt_mbk_LJGG3YhwBFAj3IFk-XAVrqzs5GDjcEOrs9ev6k7tVr_/exec';

const API = { API_URL, PHOTOS, PHOTO_FILES, DISTRICTS, PARTIES, TAGS, POINTS, SLOGANS, LOOK, IMAGE_FIT, CHANNELS, ENDORSE, CULTURE, VOTERS, BOTS,
  byId, credibility, factors, utility, simulate, botCandidate, reachOf };
if (typeof module !== 'undefined') module.exports = API; else root.ZC = API;
})(this);
