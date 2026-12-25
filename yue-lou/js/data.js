// =========================================================
// Site content: menu, gallery, opening hours.
// Edit this file to change dishes, prices and photos.
// Photos come from Unsplash (free to use, see unsplash.com/license) and from
// Wikimedia Commons (kept in assets/photos, authors and licences in CREDITS).
// =========================================================

// Build an image URL at a given width: an Unsplash id, or the name of a photo
// in assets/photos, which holds each one 960 px and 480 px wide
export const photo = (id, width = 800) =>
  id.startsWith("photo-")
    ? `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=70`
    : `assets/photos/${id}${width <= 500 ? "-s" : ""}.webp`;

// Prices are in euro. spice: 0–3. tags: "hot" (spicy), "veg" (no meat or fish)
export const MENU = [
  {
    id: "noodles",
    title: "Soups & Noodles",
    items: [
      {
        id: "beef-noodles", name: "Lanzhou Beef Noodle Soup", zh: "兰州牛肉面",
        desc: "Clear beef broth simmered for 14 hours, hand-pulled noodles, braised beef, greens and coriander.",
        price: 14.5, spice: 0, tags: [], allergens: ["gluten", "soy"],
        img: "beef-noodles",
      },
      {
        id: "dan-dan", name: "Dan Dan Noodles", zh: "担担面",
        desc: "Thin wheat noodles in chili oil and Sichuan pepper, with sesame and spring onion.",
        price: 13.5, spice: 3, tags: ["hot", "veg"], allergens: ["gluten", "soy", "sesame"],
        img: "dan-dan",
      },
      {
        id: "biang-biang", name: "Biang Biang Noodles", zh: "油泼扯面",
        desc: "Belt-wide noodles torn by hand, hot oil poured over chili and garlic, bok choy on the side.",
        price: 13.9, spice: 2, tags: ["hot", "veg"], allergens: ["gluten", "soy"],
        img: "biang-biang",
      },
      {
        id: "char-siu-noodles", name: "Wonton Noodles with Char Siu", zh: "叉烧云吞面",
        desc: "Springy egg noodles, honey-roast pork and prawn wontons in a light broth.",
        price: 14.9, spice: 1, tags: [], allergens: ["gluten", "egg", "crustaceans", "soy"],
        img: "char-siu-noodles",
      },
      {
        id: "wonton-soup", name: "Wonton Soup", zh: "馄饨汤",
        desc: "Pork and prawn wontons folded that afternoon, with bok choy and spring onion.",
        price: 11.9, spice: 0, tags: [], allergens: ["gluten", "crustaceans", "soy"],
        img: "wonton-soup",
      },
      {
        id: "hot-sour-soup", name: "Hot and Sour Soup", zh: "酸辣汤",
        desc: "White pepper, black vinegar, bamboo shoots, silken tofu and egg ribbons.",
        price: 8.9, spice: 2, tags: ["hot"], allergens: ["egg", "soy"],
        img: "hot-sour-soup",
      },
      {
        id: "chow-mein", name: "Beef and Chicken Chow Mein", zh: "炒面",
        desc: "Thick noodles tossed in a very hot wok with beef, chicken, cabbage and carrot.",
        price: 14.5, spice: 0, tags: [], allergens: ["gluten", "soy"],
        img: "chow-mein",
      },
    ],
  },
  {
    id: "dim-sum",
    title: "Dim Sum",
    items: [
      {
        id: "xiaolongbao", name: "Xiaolongbao", zh: "小笼包",
        desc: "Eight steamed pork dumplings with hot broth inside. Bite a small hole first, then sip.",
        price: 9.9, spice: 0, tags: [], allergens: ["gluten", "soy"],
        img: "xiaolongbao",
      },
      {
        id: "har-gow", name: "Har Gow", zh: "虾饺",
        desc: "Four prawn dumplings in a clear, pleated wheat-starch skin.",
        price: 8.9, spice: 0, tags: [], allergens: ["gluten", "crustaceans"],
        img: "har-gow",
      },
      {
        id: "shumai", name: "Shumai", zh: "烧卖",
        desc: "Four open dumplings with pork and prawn, steamed in the basket they arrive in.",
        price: 8.5, spice: 0, tags: [], allergens: ["gluten", "egg", "crustaceans"],
        img: "shumai",
      },
      {
        id: "potstickers", name: "Pork Potstickers", zh: "锅贴",
        desc: "Six dumplings, crisp underneath and soft on top, with black vinegar and chili oil.",
        price: 8.5, spice: 1, tags: [], allergens: ["gluten", "soy"],
        img: "photo-1768326119773-05cae29f4106",
      },
      {
        id: "gua-bao", name: "Pork Belly Gua Bao", zh: "刈包",
        desc: "A steamed bun with braised pork belly, pickled greens, coriander and ground peanuts.",
        price: 7.9, spice: 0, tags: [], allergens: ["gluten", "peanuts", "soy"],
        img: "photo-1781785164696-0154e4dd70c1",
      },
      {
        id: "spring-rolls", name: "Crispy Spring Rolls", zh: "春卷",
        desc: "Golden rolls with glass noodles, wood ear mushroom and cabbage.",
        price: 7.5, spice: 0, tags: ["veg"], allergens: ["gluten", "soy"],
        img: "photo-1623253083987-26681ce4a992",
      },
      {
        id: "scallion-pancake", name: "Scallion Pancake", zh: "葱油饼",
        desc: "Flaky layers of dough and spring onion, fried until the outside crackles.",
        price: 6.5, spice: 0, tags: ["veg"], allergens: ["gluten"],
        img: "scallion-pancake",
      },
      {
        id: "edamame", name: "Salted Edamame", zh: "毛豆",
        desc: "Young soybeans in the pod with sea salt.",
        price: 5.5, spice: 0, tags: ["veg"], allergens: ["soy"],
        img: "photo-1557621956-ce58555aa0ce",
      },
    ],
  },
  {
    id: "mains",
    title: "Mains",
    items: [
      {
        id: "kung-pao", name: "Kung Pao Chicken", zh: "宫保鸡丁",
        desc: "Chicken, peanuts, dried chili and spring onion in a dark, slightly sweet sauce.",
        price: 15.9, spice: 2, tags: ["hot"], allergens: ["peanuts", "soy", "gluten"],
        img: "kung-pao",
      },
      {
        id: "peking-duck", name: "Peking Duck", zh: "北京烤鸭",
        desc: "Sliced crisp-skinned duck with thin pancakes, cucumber, leek and sweet bean sauce. For two.",
        price: 36, spice: 0, tags: [], allergens: ["gluten", "soy", "sesame"],
        img: "peking-duck",
      },
      {
        id: "mapo-tofu", name: "Mapo Tofu", zh: "麻婆豆腐",
        desc: "Silken tofu in fermented bean sauce with Sichuan pepper and shiitake. Numbing, in a good way.",
        price: 13.5, spice: 3, tags: ["hot", "veg"], allergens: ["soy"],
        img: "photo-1788603930622-636954e00065",
      },
      {
        id: "twice-cooked-pork", name: "Twice-Cooked Pork", zh: "回锅肉",
        desc: "Pork belly boiled, sliced and seared in the wok with green peppers and chili bean paste.",
        price: 16.5, spice: 2, tags: ["hot"], allergens: ["soy", "gluten"],
        img: "twice-cooked-pork",
      },
      {
        id: "sweet-sour-ribs", name: "Sweet and Sour Ribs", zh: "糖醋排骨",
        desc: "Pork ribs glazed with black vinegar and rock sugar until the sauce sticks.",
        price: 16.9, spice: 0, tags: [], allergens: ["soy", "gluten"],
        img: "sweet-sour-ribs",
      },
      {
        id: "green-beans", name: "Wok-Fried Green Beans", zh: "清炒四季豆",
        desc: "Green beans charred in a dry wok with garlic and a little soy.",
        price: 9.9, spice: 0, tags: ["veg"], allergens: ["soy"],
        img: "green-beans",
      },
    ],
  },
  {
    id: "desserts",
    title: "Desserts",
    items: [
      {
        id: "egg-tarts", name: "Egg Tarts", zh: "蛋挞",
        desc: "Three warm custard tarts in crumbly pastry.",
        price: 6.5, spice: 0, tags: ["veg"], allergens: ["gluten", "egg", "milk"],
        img: "egg-tarts",
      },
      {
        id: "tangyuan", name: "Tangyuan", zh: "汤圆",
        desc: "Soft rice balls in warm ginger syrup.",
        price: 6.5, spice: 0, tags: ["veg"], allergens: [],
        img: "tangyuan",
      },
      {
        id: "mango-pudding", name: "Mango Pudding", zh: "芒果布丁",
        desc: "Ripe mango and cream, set just enough to hold a spoon.",
        price: 6.9, spice: 0, tags: ["veg"], allergens: ["milk"],
        img: "mango-pudding",
      },
      {
        id: "sesame-soup", name: "Black Sesame Soup", zh: "黑芝麻糊",
        desc: "Warm, nutty black sesame soup finished with osmanthus flowers.",
        price: 5.9, spice: 0, tags: ["veg"], allergens: ["sesame"],
        img: "photo-1766761562994-da8fcf8adafc",
      },
    ],
  },
  {
    id: "drinks",
    title: "Drinks",
    items: [
      {
        id: "chrysanthemum-tea", name: "Chrysanthemum Tea", zh: "菊花茶",
        desc: "Whole flowers steeped in the pot. Light, floral, no caffeine.",
        price: 4.5, spice: 0, tags: ["veg"], allergens: [],
        img: "chrysanthemum-tea",
      },
      {
        id: "plum-drink", name: "Sour Plum Drink", zh: "酸梅汤",
        desc: "Smoked plum, hawthorn and rock sugar over ice.",
        price: 4.5, spice: 0, tags: ["veg"], allergens: [],
        img: "plum-drink",
      },
      {
        id: "soy-milk", name: "Fresh Soy Milk", zh: "豆浆",
        desc: "Pressed every morning, served hot or cold.",
        price: 3.9, spice: 0, tags: ["veg"], allergens: ["soy"],
        img: "soy-milk",
      },
    ],
  },
];

// The four dishes shown right after the first screen
export const POPULAR = ["beef-noodles", "xiaolongbao", "kung-pao", "peking-duck"];

// Flat lookup: dish id -> dish
export const DISHES = Object.fromEntries(MENU.flatMap((c) => c.items.map((d) => [d.id, d])));

// ---------- Gallery ----------
export const GALLERY = [
  { img: "photo-1542666836-03522463be07", caption: "A noodle stall that never really cools down" },
  { img: "market-dim-sum", caption: "Bamboo baskets, stacked and steaming" },
  { img: "market-ducks", caption: "Ducks drying before the oven" },
  { img: "red-door", caption: "Red lanterns mean the kitchen is open" },
];

// ---------- Photos from Wikimedia Commons: what, author, licence, licence page, photo page ----------
export const CREDITS = [
  ["Lanzhou Beef Noodle Soup", "Peachyeung316", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/", "https://commons.wikimedia.org/wiki/File:A_Bowl_of_Beef_Noodle_Soup_from_The_Modern_Shanghai.jpg"],
  ["Dan Dan Noodles", "Fumikas Sagisavas", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/", "https://commons.wikimedia.org/wiki/File:Dan_Dan_Noodles.jpg"],
  ["Biang Biang Noodles", "Guilhem Vellut from Paris, France", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/", "https://commons.wikimedia.org/wiki/File:Biang_Biang_Noodles,_Chez_Mam,_Paris_001.jpg"],
  ["Wonton Noodles with Char Siu", "Takeaway", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/", "https://commons.wikimedia.org/wiki/File:Bami_mu_daeng_kiao.JPG"],
  ["Wonton Soup", "HungryHuy", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/", "https://commons.wikimedia.org/wiki/File:Wonton_soup_with_baby_bok_choy.jpg"],
  ["Hot and Sour Soup", "Mojmir Churavy", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/", "https://commons.wikimedia.org/wiki/File:Pekingska_Polevka_Zlaty_Klas_2025.jpg"],
  ["Beef and Chicken Chow Mein", "BrokenSphere", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/", "https://commons.wikimedia.org/wiki/File:Beef_and_chicken_chow_mein.JPG"],
  ["Xiaolongbao", "Maksym Kozlenko", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/", "https://commons.wikimedia.org/wiki/File:2019-02-22_Xiaolongbao_in_%22Taste_Of_Shanghai%22_restaurant,_Sydney,_Australia.jpg"],
  ["Har Gow", "kyle tsui", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/", "https://commons.wikimedia.org/wiki/File:Dim_sum_from_Sun_Sui_Wah_Seafood_Restaurant_(4196158250).jpg"],
  ["Shumai", "Maksym Kozlenko", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/", "https://commons.wikimedia.org/wiki/File:Dim_sim.jpg"],
  ["Scallion Pancake", "bryan...", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0/", "https://commons.wikimedia.org/wiki/File:Food_%E6%9C%9D%E5%A4%A9%E9%8D%8B%E9%A4%90%E5%BB%B3,_%E5%8F%B0%E5%8C%97,_%E5%8F%B0%E7%81%A3,_Taipei,_Taiwan_(46557246121).jpg"],
  ["Kung Pao Chicken", "Francesc Fort", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/", "https://commons.wikimedia.org/wiki/File:Guo_Bao_Ji.jpg"],
  ["Peking Duck", "Anagoria", "CC BY 3.0", "https://creativecommons.org/licenses/by/3.0/", "https://commons.wikimedia.org/wiki/File:2016-08-27_Peking_Duck_at_Great_Wall_Restaurant_Beijing_anagoria.jpg"],
  ["Twice-Cooked Pork", "N509FZ", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/", "https://commons.wikimedia.org/wiki/File:Huiguorou_with_less_green_pepper_shown_on_T8_(20260430110200).jpg"],
  ["Sweet and Sour Ribs", "Liam Chucao Maixlld", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/", "https://commons.wikimedia.org/wiki/File:HK_CWB_%E9%8A%85%E9%91%BC%E7%81%A3_Causeway_Bay_%E6%BA%AB%E8%8E%8E%E5%A4%A7%E5%BB%88_Windsor_House_mall_shop_%E7%A8%BB%E9%A6%99%E9%85%92%E5%AE%B6_Tao_Heung_Restaurant_%E7%B3%96%E9%86%8B%E6%8E%92%E9%AA%A8_Sweet_and_Sour_Ribs_September_2022_Px3_01.jpg"],
  ["Wok-Fried Green Beans", "Missvain", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/", "https://commons.wikimedia.org/wiki/File:Bistro_Jeanty_-_April_2025_-_Sarah_Stierch_09.jpg"],
  ["Egg Tarts", "T.Tseng", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/", "https://commons.wikimedia.org/wiki/File:Egg_custard_tarts_(27939133476).jpg"],
  ["Tangyuan", "Geoffreyrabbit", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/", "https://commons.wikimedia.org/wiki/File:Four_soup_dumpings_in_new_year.jpg"],
  ["Mango Pudding", "Nithyasrm", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/", "https://commons.wikimedia.org/wiki/File:Creamy_Mango_pudding.JPG"],
  ["Chrysanthemum Tea", "by gliuoo", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0/", "https://commons.wikimedia.org/wiki/File:Korean_chrysanthemum_tea-Gukhwacha-01.jpg"],
  ["Sour Plum Drink", "Fumikas Sagisavas", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/", "https://commons.wikimedia.org/wiki/File:Freshippo_rose_and_sour_plum_soup_(1).jpg"],
  ["Fresh Soy Milk", "OnionBulb", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/", "https://commons.wikimedia.org/wiki/File:ACupOfSoyMilk20220112.jpg"],
  ["Dim sum stall", "brappy!", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0/", "https://commons.wikimedia.org/wiki/File:Dim_sum_dumplings_by_brappy!_in_Gongguan_Market,_Taipei.jpg"],
  ["Roast ducks", "Resto Bebek Emas", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/", "https://commons.wikimedia.org/wiki/File:Bebek_Peking_Panggang_Halal.jpg"],
  ["Door with a red lantern", "Claoisumna", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/", "https://commons.wikimedia.org/wiki/File:BJ_%E5%8C%97%E4%BA%AC_Beijing_%E7%8E%8B%E5%BA%9C%E4%BA%95%E5%A4%A7%E8%A1%97_Wangfujing_Street_198_%E6%9D%B1%E4%BE%86%E9%A0%86%E9%A3%AF%E8%8E%8A_Dong_Lai_Shun_Muslim_Restaurant_Aug-2010_opening_hours.JPG"],
];

// ---------- Opening hours (Europe/Paris). day: 0 = Sunday ----------
// close may be past midnight (25 = 01:00 next day)
export const HOURS = [
  { day: 0, open: 16, close: 22 },
  { day: 1, open: null, close: null },
  { day: 2, open: 17, close: 23 },
  { day: 3, open: 17, close: 23 },
  { day: 4, open: 17, close: 23 },
  { day: 5, open: 17, close: 25 },
  { day: 6, open: 17, close: 25 },
];

export const formatPrice = (value) =>
  "€" + value.toLocaleString("en-IE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
