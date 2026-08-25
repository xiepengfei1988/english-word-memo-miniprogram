const demoUnits = [
  { id: 1, unitName: "Unit 1", isDemo: true, wordCount: 8 },
  { id: 2, unitName: "Unit 2", isDemo: true, wordCount: 6 },
  { id: 3, unitName: "Unit 3", isDemo: true, wordCount: 6 }
];

const demoWords = [
  {
    id: 1,
    unitId: 1,
    word: "beautiful",
    meaning: "美丽的；漂亮的",
    phonetic: "/ˈbjuːtɪfl/",
    tip: "beau(美丽) + ti(充满) + ful(形容词后缀) = beautiful",
    sentence: "What a beautiful day!",
    sentenceTranslation: "多么美好的一天！",
    learned: true,
    isFavorite: true,
    bookLabel: "人教PEP·六上·U1",
    image: "/images/word-demo.jpg"
  },
  {
    id: 2,
    unitId: 1,
    word: "science",
    meaning: "科学",
    phonetic: "/ˈsaɪəns/",
    tip: "把 science 想象成“赛恩斯”，一位科学家的名字。",
    sentence: "I like science class.",
    sentenceTranslation: "我喜欢科学课。",
    learned: true,
    isFavorite: true,
    bookLabel: "人教PEP·六上·U1",
    image: "/images/word-demo.jpg"
  },
  {
    id: 3,
    unitId: 1,
    word: "museum",
    meaning: "博物馆",
    phonetic: "/mjuˈziːəm/",
    tip: "mu(木) + se(色) + um(馆) → 博物馆里有很多木色雕塑。",
    sentence: "We visited the museum yesterday.",
    sentenceTranslation: "我们昨天参观了博物馆。",
    learned: true,
    isFavorite: true,
    bookLabel: "人教PEP·六上·U1",
    image: "/images/word-demo.jpg"
  },
  {
    id: 4,
    unitId: 1,
    word: "hospital",
    meaning: "医院",
    phonetic: "/ˈhɒspɪtl/",
    tip: "hos(好) + pital(匹透) → 医院让你好起来。",
    sentence: "My mother works in a hospital.",
    sentenceTranslation: "我妈妈在医院工作。",
    learned: false,
    isFavorite: true,
    bookLabel: "人教PEP·六上·U1",
    image: "/images/word-demo.jpg"
  },
  {
    id: 5,
    unitId: 1,
    word: "cinema",
    meaning: "电影院",
    phonetic: "/ˈsɪnəmə/",
    tip: "ci(西) + ne(呢) + ma(吗) → 去电影院看西片呢吗？",
    sentence: "Let's go to the cinema.",
    sentenceTranslation: "我们去看电影吧。",
    learned: false,
    isFavorite: false,
    bookLabel: "人教PEP·六上·U1",
    image: "/images/word-demo.jpg"
  },
  {
    id: 6,
    unitId: 1,
    word: "bookstore",
    meaning: "书店",
    phonetic: "/ˈbʊkstɔː(r)/",
    tip: "book(书) + store(商店) = bookstore 书店。",
    sentence: "I bought a storybook at the bookstore.",
    sentenceTranslation: "我在书店买了一本故事书。",
    learned: false,
    isFavorite: false,
    bookLabel: "人教PEP·六上·U1",
    image: "/images/word-demo.jpg"
  },
  {
    id: 7,
    unitId: 1,
    word: "crossing",
    meaning: "十字路口",
    phonetic: "/ˈkrɒsɪŋ/",
    tip: "cross(交叉) + ing → 交叉的地方就是十字路口。",
    sentence: "Turn left at the crossing.",
    sentenceTranslation: "在十字路口左转。",
    learned: false,
    isFavorite: true,
    bookLabel: "人教PEP·六上·U1",
    image: "/images/word-demo.jpg"
  },
  {
    id: 8,
    unitId: 1,
    word: "straight",
    meaning: "笔直地",
    phonetic: "/streɪt/",
    tip: "s(蛇) + traight(追它) → 蛇笔直地追它。",
    sentence: "Go straight and you'll see it.",
    sentenceTranslation: "直走你就会看到它。",
    learned: false,
    isFavorite: false,
    bookLabel: "人教PEP·六上·U1",
    image: "/images/word-demo.jpg"
  },
  {
    id: 9,
    unitId: 2,
    word: "post office",
    meaning: "邮局",
    phonetic: "/ˈpəʊst ɒfɪs/",
    tip: "post(邮递) + office(办公室) = post office 邮局。",
    sentence: "Is there a post office near here?",
    sentenceTranslation: "这附近有邮局吗？",
    learned: false,
    isFavorite: false,
    bookLabel: "人教PEP·六上·U2",
    image: "/images/word-demo.jpg"
  },
  {
    id: 10,
    unitId: 2,
    word: "restaurant",
    meaning: "餐馆",
    phonetic: "/ˈrestrɒnt/",
    tip: "rest(休息) + aurant → 在餐馆休息一下。",
    sentence: "Let's eat at the new restaurant.",
    sentenceTranslation: "我们去新餐馆吃饭吧。",
    learned: false,
    isFavorite: false,
    bookLabel: "人教PEP·六上·U2",
    image: "/images/word-demo.jpg"
  }
];

function getDemoUnits() {
  return demoUnits;
}

function getWordsByUnit(unitId) {
  return demoWords.filter((item) => String(item.unitId) === String(unitId));
}

function getFavoriteWords() {
  return demoWords.filter((item) => item.isFavorite);
}

module.exports = {
  getDemoUnits,
  getWordsByUnit,
  getFavoriteWords
};
