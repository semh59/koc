"use strict";
/* Global English display names and search aliases for core & USDA foods, so non-Turkish users can search and read everyday foods offline without modifying the generated foods.js dataset. */
const FOOD_GLOBAL=(()=>{
  const EN={
    /* Breakfast & Eggs */
    "Haşlanmış yumurta":"Boiled egg","Sahanda yumurta":"Fried egg","Omlet":"Omelette","Menemen":"Menemen (Turkish scrambled eggs)",
    "Yumurta (çiğ)":"Egg (raw)","Yumurta akı":"Egg white","Yumurta sarısı":"Egg yolk",
    "Beyaz peynir":"Feta / White cheese","Kaşar peyniri":"Kashar / Provolone cheese","Lor peyniri":"Curd / Cottage cheese",
    "Cottage peyniri":"Cottage cheese","Mozzarella":"Mozzarella","Çedar peyniri":"Cheddar cheese","Parmesan":"Parmesan cheese",
    "Krem peynir":"Cream cheese","Keçi peyniri (yumuşak)":"Goat cheese","Mavi peynir":"Blue cheese","Gouda":"Gouda cheese","Ricotta (tam yağlı)":"Ricotta cheese",
    "Zeytin":"Olives","Yeşil zeytin":"Green olives","Bal":"Honey","Reçel":"Jam","Tahin":"Tahini","Tereyağı":"Butter","Zeytinyağı":"Olive oil",
    "Ayçiçek yağı":"Sunflower oil","Mısırözü yağı":"Corn oil","Mayonez":"Mayonnaise","Ketçap":"Ketchup","Hardal":"Mustard","Akçaağaç şurubu":"Maple syrup",
    "Yulaf ezmesi (kuru)":"Rolled oats (dry)","Yulaf (çiğ)":"Oats (raw)","Yulaf lapası":"Oatmeal / Porridge","Mısır gevreği":"Cornflakes",
    "Granola":"Granola","Granola bar":"Granola bar","Pankek":"Pancake","Kruvasan":"Croissant",
    /* Bread, Grains & Legumes */
    "Beyaz ekmek":"White bread","Tam buğday ekmeği":"Whole wheat bread","Çavdar ekmeği":"Rye bread","Lavaş":"Flatbread / Lavash",
    "Pide ekmeği":"Pita bread","Tortilla (buğday)":"Wheat tortilla / Wrap","Hamburger ekmeği":"Burger bun","Simit":"Simit (sesame bagel)",
    "Pizza":"Pizza","Hamburger":"Hamburger","Pirinç pilavı":"Rice pilaf","Bulgur pilavı":"Bulgur pilaf",
    "Beyaz pirinç (haşlanmış)":"White rice (cooked)","Esmer pirinç (haşlanmış)":"Brown rice (cooked)","Pirinç (çiğ)":"Rice (raw)","Esmer pirinç (çiğ)":"Brown rice (raw)",
    "Kinoa (haşlanmış)":"Quinoa (cooked)","Kuskus (haşlanmış)":"Couscous (cooked)","Bulgur (haşlanmış)":"Bulgur (cooked)",
    "Makarna (haşlanmış)":"Pasta (cooked)","Tam buğday makarna (haşlanmış)":"Whole wheat pasta (cooked)","Yumurtalı erişte (haşlanmış)":"Egg noodles (cooked)",
    "Mercimek çorbası":"Lentil soup","Domates çorbası":"Tomato soup","Mercimek (haşlanmış)":"Lentils (cooked)","Kırmızı mercimek (çiğ)":"Red lentils (raw)","Yeşil mercimek (çiğ)":"Green lentils (raw)",
    "Nohut (haşlanmış)":"Chickpeas (cooked)","Nohut (konserve)":"Canned chickpeas","Humus":"Hummus","Edamame (haşlanmış)":"Edamame (cooked)","Tofu":"Tofu",
    "Kuru fasulye yemeği":"White bean stew","Nohut yemeği":"Chickpea stew","Barbunya (haşlanmış)":"Pinto / Cranberry beans (cooked)","Börülce (haşlanmış)":"Black-eyed peas (cooked)",
    /* Meat, Poultry & Seafood */
    "Izgara tavuk göğsü":"Grilled chicken breast","Tavuk göğsü (fırında)":"Roasted chicken breast","Tavuk göğsü (çiğ)":"Chicken breast (raw)","Tavuk göğsü (derili, fırında)":"Roasted chicken breast (with skin)",
    "Fırın tavuk but":"Baked chicken thigh","Tavuk but (derisiz, fırında)":"Baked chicken thigh (skinless)","Tavuk kanat (fırında)":"Baked chicken wings","Tavuk kıyma (çiğ)":"Ground chicken (raw)",
    "Hindi göğsü (fırında)":"Roasted turkey breast","Hindi salam":"Turkey deli slices","Jambon":"Ham","Sosis (dana)":"Beef sausage / Frankfurter",
    "Izgara et (biftek)":"Grilled beef steak","Pişmiş kıyma":"Cooked ground beef","Dana kıyma (çiğ)":"Ground beef (raw)","Dana kıyma (çiğ, %5 yağlı)":"Lean ground beef (5% fat)","Dana kıyma (çiğ, %20 yağlı)":"Ground beef (20% fat)",
    "Dana eti (haşlanmış, yağlı)":"Boiled beef","Dana ciğer (pişmiş)":"Cooked beef liver","Kuzu eti (fırında)":"Roast lamb","Kuzu pirzola (ızgara)":"Grilled lamb chops",
    "Izgara köfte":"Grilled meatballs","Tavuk döner":"Chicken doner","Et döner":"Beef doner","Adana kebap":"Adana kebab",
    "Izgara somon":"Grilled salmon","Somon (çiğ)":"Salmon (raw)","Ton balığı (konserve, suda)":"Canned tuna in water","Ton balığı (yağda)":"Canned tuna in oil","Ton balığı (taze, pişmiş)":"Grilled tuna steak",
    "Izgara balık (levrek, çipura)":"Grilled sea bass / bream","Levrek (çiğ)":"Sea bass (raw)","Uskumru (ızgara)":"Grilled mackerel","Alabalık (ızgara)":"Grilled trout","Morina (fırında)":"Baked cod",
    "Sardalya (konserve, yağda)":"Canned sardines","Hamsi (konserve, yağda)":"Canned anchovies","Karides (haşlanmış)":"Cooked shrimp","Midye (haşlanmış)":"Cooked mussels","Ahtapot (haşlanmış)":"Cooked octopus",
    /* Vegetables */
    "Yeşil salata":"Green salad","Çoban salatası":"Shepherd's salad","Domates":"Tomato","Salatalık":"Cucumber","Havuç":"Carrot","Havuç (haşlanmış)":"Boiled carrot",
    "Soğan":"Onion","Yeşil soğan":"Spring onion / Scallion","Sarımsak":"Garlic","Patates (çiğ)":"Potato (raw)","Haşlanmış patates":"Boiled potato","Tatlı patates":"Sweet potato","Patates kızartması":"French fries",
    "Brokoli (çiğ)":"Broccoli (raw)","Ispanak (çiğ)":"Spinach (raw)","Ispanak (haşlanmış)":"Boiled spinach","Marul":"Romaine lettuce","Göbek marul":"Iceberg lettuce","Roka":"Arugula / Rocket","Karalahana":"Kale","Pazı":"Swiss chard",
    "Kabak (çiğ)":"Zucchini (raw)","Patlıcan":"Eggplant","Yeşil biber (çiğ)":"Green bell pepper","Kırmızı biber (çiğ)":"Red bell pepper","Acı biber":"Chili pepper",
    "Mantar (çiğ)":"Mushrooms (raw)","Karnabahar (çiğ)":"Cauliflower (raw)","Beyaz lahana":"White cabbage","Kırmızı lahana":"Red cabbage","Taze fasulye (çiğ)":"Green beans (raw)",
    "Bezelye (haşlanmış)":"Green peas (cooked)","Tatlı mısır (çiğ)":"Sweet corn","Mısır (konserve)":"Canned corn","Kuşkonmaz":"Asparagus","Kereviz sapı":"Celery","Pancar":"Beetroot","Turp":"Radish","Bal kabağı":"Pumpkin",
    "Maydanoz":"Parsley","Dereotu":"Dill","Nane (taze)":"Fresh mint","Zencefil":"Ginger","Salatalık turşusu":"Pickles","Lahana turşusu":"Sauerkraut",
    /* Fruits */
    "Elma":"Apple","Elma (kabuksuz)":"Apple (peeled)","Muz":"Banana","Portakal":"Orange","Mandalina":"Tangerine / Mandarin","Greyfurt":"Grapefruit","Limon suyu":"Lemon juice",
    "Çilek":"Strawberry","Yaban mersini":"Blueberry","Ahududu":"Raspberry","Böğürtlen":"Blackberry","Üzüm":"Grapes","Kiraz":"Cherry","Vişne":"Sour cherry",
    "Karpuz":"Watermelon","Kavun":"Melon","Şeftali":"Peach","Kayısı":"Apricot","Erik":"Plum","Armut":"Pear","Kivi":"Kiwi","Nar":"Pomegranate",
    "Ananas":"Pineapple","Mango":"Mango","Avokado":"Avocado","Papaya":"Papaya","Hurma (kuru)":"Dried dates","Hurma (medjool)":"Medjool dates","Kuru incir":"Dried figs","Kuru erik":"Prunes","Hindistan cevizi":"Coconut",
    /* Nuts & Seeds */
    "Ceviz":"Walnuts","Badem":"Almonds","Badem (kavrulmuş)":"Roasted almonds","Fındık":"Hazelnuts","Fındık (kavrulmuş)":"Roasted hazelnuts",
    "Kaju":"Cashews","Kaju (kavrulmuş)":"Roasted cashews","Antep fıstığı":"Pistachios","Antep fıstığı (kavrulmuş)":"Roasted pistachios",
    "Yer fıstığı":"Peanuts","Yer fıstığı (kavrulmuş, tuzlu)":"Roasted salted peanuts","Yer fıstığı (kavrulmuş, tuzsuz)":"Roasted unsalted peanuts",
    "Fıstık ezmesi":"Peanut butter","Fındık ezmesi (şekersiz)":"Hazelnut butter","Karışık kuruyemiş (kavrulmuş, tuzsuz)":"Mixed nuts","Kuruyemiş ve kuru meyve karışımı (trail mix)":"Trail mix",
    "Ay çekirdeği (içi)":"Sunflower seeds","Kabak çekirdeği (içi)":"Pumpkin seeds","Chia tohumu":"Chia seeds","Keten tohumu":"Flaxseeds","Susam":"Sesame seeds",
    /* Dairy, Plant Milks & Protein */
    "Süt (tam yağlı)":"Whole milk","Yarım yağlı süt":"Low-fat milk (2%)","Yağsız süt":"Skim milk","Keçi sütü":"Goat milk","Çikolatalı süt":"Chocolate milk",
    "Badem sütü (şekersiz)":"Almond milk (unsweetened)","Soya sütü":"Soy milk","Yoğurt (tam yağlı)":"Whole yogurt","Yoğurt (yarım yağlı)":"Low-fat yogurt","Yoğurt (yağsız)":"Nonfat yogurt",
    "Süzme yoğurt (az yağlı)":"Greek yogurt (low-fat)","Süzme yoğurt (tam yağlı)":"Greek yogurt (whole)","Kefir":"Kefir","Ayran":"Ayran (yogurt drink)","Krema":"Heavy cream",
    "Protein tozu (peynir altı suyu)":"Whey protein powder","Protein bar (jenerik, whey ve yulaf)":"Protein bar (whey & oats)",
    /* Drinks, Snacks & Restaurant */
    "Su":"Water","Soda (sade)":"Sparkling water","Çay (şekersiz)":"Black tea (unsweetened)","Yeşil çay (şekersiz)":"Green tea (unsweetened)","Papatya çayı":"Chamomile tea",
    "Filtre kahve (şekersiz)":"Black coffee (unsweetened)","Espresso":"Espresso","Americano":"Americano","Latte":"Latte","Cappuccino":"Cappuccino","Hazır kahve (toz)":"Instant coffee",
    "Kola":"Cola","Enerji içeceği":"Energy drink","Portakal suyu":"Orange juice","Elma suyu":"Apple juice","Domates suyu":"Tomato juice",
    "Bitter çikolata":"Dark chocolate","Sütlü çikolata":"Milk chocolate","Beyaz çikolata":"White chocolate","Dondurma":"Ice cream","Çikolatalı dondurma":"Chocolate ice cream",
    "Cheesecake":"Cheesecake","Brownie":"Brownie","Donut":"Donut","Kurabiye (tereyağlı)":"Butter cookie","Patlamış mısır":"Popcorn","Kraker":"Crackers","Pirinç krakeri (sade)":"Rice cakes","Mısır cipsi (tortilla, tuzlu)":"Tortilla chips","Pretzel (tuzlu, sert)":"Pretzels",
    "Cheeseburger, tek köfteli (restoran)":"Cheeseburger (single)","Cheeseburger, çift köfteli (restoran)":"Double cheeseburger","Tavuk burger, fileto (restoran)":"Chicken burger","Balık burger, tartar soslu (restoran)":"Fish burger",
    "Peynirli pizza dilimi (restoran)":"Cheese pizza slice","Pepperoni pizza dilimi (restoran)":"Pepperoni pizza slice","Tavuklu soft taco (restoran)":"Chicken soft taco","Fasulyeli peynirli burrito (restoran)":"Bean & cheese burrito","Tavuklu quesadilla (restoran)":"Chicken quesadilla",
    /* Ready recipes (recipelib.js) */
    "Avokadolu yumurtalı tost":"Avocado egg toast","Tavuklu pirinç kasesi":"Chicken, rice & broccoli bowl","Somonlu kinoa kasesi":"Salmon & quinoa bowl",
    "Meyveli süzme yoğurt kasesi":"Greek yogurt berry bowl","Ton balıklı salata":"High-protein tuna salad","Fıstık ezmeli yulaf":"Peanut butter banana oats",
    "Tofu sebze kasesi":"Tofu & veggie rice bowl","Yüksek proteinli omlet":"Spinach & cheese omelette",
    "Domatesli makarna":"Tomato pasta","Yoğurtlu salatalık":"Cucumber yogurt bowl","Tavuk salatası":"Chicken yogurt salad","Kıymalı bulgur":"Beef & bulgur bowl","Yulaflı kahvaltı":"Honey oat breakfast","Peynirli kahvaltı":"Eggs & cheese breakfast",
    /* Global fitness meals, bowls, wraps & shakes */
    "Yulaf, süt ve muz kasesi":"Oatmeal with milk & banana","Yulaf, süt, muz ve fıstık ezmesi":"Oatmeal with banana & peanut butter",
    "Yulaf, yoğurt ve çilek kasesi":"Oats with yogurt & strawberries","Yulaf, süt, chia ve yaban mersini":"Overnight oats with chia & blueberries",
    "Proteinli yulaf (whey, süt, muz)":"Protein oatmeal (whey, milk & banana)","Avokadolu yumurtalı tam buğday tost":"Avocado & egg whole wheat toast",
    "Fıstık ezmeli muzlu tam buğday tost":"Peanut butter & banana toast","Süzme yoğurt, granola ve bal kasesi":"Greek yogurt, granola & honey bowl",
    "Süzme yoğurt, yaban mersini ve ceviz":"Greek yogurt with blueberries & walnuts","Yumurta, lor peyniri ve tam buğday ekmeği":"Eggs, cottage cheese & whole wheat bread",
    "Yumurta akı, ıspanak ve mantar omlet":"Egg white, spinach & mushroom omelette","Pankek, muz ve bal":"Pancakes with banana & honey",
    "Izgara tavuk, esmer pirinç ve brokoli":"Grilled chicken, brown rice & broccoli","Izgara tavuk, kinoa ve avokado kasesi":"Grilled chicken, quinoa & avocado bowl",
    "Izgara tavuk, tatlı patates ve yeşil salata":"Grilled chicken, sweet potato & green salad","Izgara somon, pirinç ve brokoli":"Grilled salmon, rice & broccoli",
    "Izgara somon, tatlı patates ve ıspanak":"Grilled salmon, sweet potato & spinach","Izgara somon, kinoa ve avokado kasesi":"Grilled salmon, quinoa & avocado bowl",
    "Ton balıklı kinoa salatası":"Tuna & quinoa salad","Ton balıklı tam buğday sandviç":"Tuna whole wheat sandwich",
    "Izgara hindi göğsü, pirinç ve salata":"Grilled turkey breast, rice & salad","Dana biftek, haşlanmış patates ve salata":"Beef steak, boiled potato & salad",
    "Yağsız kıyma, pirinç ve brokoli kasesi":"Lean ground beef, rice & broccoli bowl","Kırmızı mercimek, esmer pirinç ve salata":"Red lentils, brown rice & salad",
    "Nohut, kinoa ve avokado kasesi":"Chickpea, quinoa & avocado bowl","Tofu, esmer pirinç ve brokoli kasesi":"Tofu, brown rice & broccoli bowl",
    "Edamame, kinoa ve avokado kasesi":"Edamame, quinoa & avocado bowl","Tavuklu tortilla dürüm (salatalı)":"Chicken & salad wrap",
    "Hindi ve peynirli tortilla dürüm":"Turkey & cheese wrap","Humus ve sebzeli tam buğday dürüm":"Hummus & veggie wrap",
    "Ton balıklı tortilla dürüm":"Tuna wrap","Yumurtalı avokadolu kahvaltı dürümü":"Egg & avocado breakfast wrap",
    "Whey protein ve su shake":"Whey protein shake (water)","Whey protein ve yarım yağlı süt shake":"Whey protein shake (milk)",
    "Whey protein, süt ve muz smoothie":"Whey protein & banana smoothie","Whey protein, süt, yulaf ve fıstık ezmesi shake":"Mass gainer shake (whey, oats & PB)",
    "Süzme yoğurt, çilek ve muz smoothie":"Greek yogurt berry banana smoothie","Elma ve fıstık ezmesi":"Apple & peanut butter",
    "Muz ve badem":"Banana & almonds","Cottage peyniri ve ananas":"Cottage cheese & pineapple",
    "Pirinç krakeri ve fıstık ezmesi":"Rice cakes & peanut butter","Humus ve havuç çubukları":"Hummus & carrot sticks",
    "Yoğurt ve chia tohumu":"Yogurt & chia seeds",
    /* 5-Region & World Signature Dishes (ES, DE, FR, PT, AR, IN, JP, KR, CN, TH, VN, IT, UK, GR) */
    "Deniz ürünlü paella":"Seafood & Chicken Paella","İspanyol patatesli omlet (Tortilla)":"Tortilla Española (Spanish omelette)","Gazpacho soğuk domates çorbası":"Gazpacho (cold tomato soup)",
    "Etli empanada":"Beef Empanada","Peynirli arepa":"Cheese Arepa","Tavuklu enchilada":"Chicken Enchiladas","Balık ceviche":"Fish Ceviche","Guacamole ve mısır cipsi":"Guacamole & tortilla chips",
    "Huevos rancheros":"Huevos Rancheros","Gallo pinto (pirinç ve fasulye)":"Gallo Pinto (rice & beans)","Tavuklu chilaquiles":"Chicken Chilaquiles","Tavuklu pozole çorbası":"Chicken Pozole",
    "Tavuklu tamale":"Chicken Tamale","Patatas bravas":"Patatas Bravas",
    "Magerquark ve yaban mersini kasesi":"Magerquark & blueberry bowl","Tavuk şinitzel ve patates salatası":"Chicken Schnitzel & potato salad","Bratwurst ve ekmek":"Bratwurst with bread",
    "Currywurst ve patates":"Currywurst with potatoes","Alman patates salatası":"German Potato Salad (Kartoffelsalat)","Peynirli spätzle (Käsespätzle)":"Käsespätzle (cheese spaetzle)",
    "Alman mercimek güveci (Linseneintopf)":"German Lentil Stew (Linseneintopf)","Elmalı strudel (Apfelstrudel)":"Apple Strudel (Apfelstrudel)","Peynirli tam tahıllı sandviç (Vollkornbrötchen)":"Whole-grain Cheese Roll (Vollkornbrötchen)",
    "Çırpılmış yumurta ve çavdar ekmeği (Rührei)":"Scrambled Eggs & Rye Bread (Rührei)","Brezel ve tereyağı (Butterbrezel)":"Butter Pretzel (Butterbrezel)",
    "Baget peynirli ve jambonlu sandviç":"Baguette Ham & Cheese Sandwich","Fromage blanc ve çilek kasesi":"Fromage Blanc & strawberries","Quiche Lorraine":"Quiche Lorraine",
    "Ratatouille sebze güveci":"Ratatouille","Croque-monsieur":"Croque-Monsieur","Niçoise salatası":"Salade Niçoise","Muzlu Fransız krep":"French Banana Crêpe",
    "Yumurtalı karabuğday galette":"Buckwheat Galette Complète","Fransız dana yahni (Boeuf bourguignon)":"Boeuf Bourguignon","Fransız soğan çorbası":"French Onion Soup",
    "Tartiflette (patatesli peynirli fırın)":"Tartiflette","Tavuklu kuskus (Couscous royal)":"Chicken Couscous Royal",
    "Brezilya pirinç ve fasulye (Arroz com feijão)":"Brazilian Rice & Beans (Arroz com Feijão)","Feijoada (Brezilya fasulye yahnisi)":"Brazilian Feijoada","Pão de queijo (Brezilya peynirli ekmeği)":"Pão de Queijo (cheese bread)",
    "Tavuklu peynirli tapioka":"Stuffed Tapioca (chicken & cheese)","Açaí, muz ve granola kasesi":"Açaí Bowl with banana & granola","Balıklı moqueca":"Brazilian Fish Moqueca",
    "Izgara picanha, pirinç ve salata":"Grilled Picanha with rice & salad","Portekiz lahana çorbası (Caldo verde)":"Portuguese Caldo Verde","Bacalhau à Brás (morinalı yumurtalı patates)":"Bacalhau à Brás",
    "Tavuklu coxinha":"Chicken Coxinha","Pastel de nata":"Pastel de Nata",
    "Falafel dürüm":"Falafel Wrap","Tavuk şavurma dürüm (Shawarma)":"Chicken Shawarma Wrap","Tavuklu kabsa (baharatlı Arap pilavı)":"Chicken Kabsa",
    "Foul medames (bakla ezmesi)":"Foul Medames (fava beans)","Fettuş salatası (Fattoush)":"Fattoush Salad","Tabbule salatası (Tabbouleh)":"Tabbouleh Salad",
    "Babagannuş (Baba Ghanoush)":"Baba Ghanoush","Müceddere (mercimekli pirinç)":"Mujadara (lentils & rice)","Zahterli manaşiş (Manakish)":"Za'atar Manakish",
    "Maklube (tavuklu patlıcanlı pirinç)":"Chicken Maqluba","Mısır koşari (Kushari)":"Egyptian Kushari","Şiş tavuk tabağı (Shish Tawook)":"Shish Tawook Plate",
    "Hint mercimek köri ve pirinç (Dal Tadka)":"Dal Tadka with rice","Tavuk Tikka Masala ve pirinç":"Chicken Tikka Masala with rice","Tereyağlı tavuk köri (Butter Chicken)":"Butter Chicken with rice",
    "Chana Masala (Hint nohut köri)":"Chana Masala (chickpea curry)","Ispanaklı peynirli köri (Palak Paneer)":"Palak Paneer","Tavuk Biryani":"Chicken Biryani",
    "Hint tam buğday lavaşı (Roti / Chapati)":"Whole Wheat Roti / Chapati","Hint masala dosa":"Masala Dosa","Hint fasulyeli pirinç (Rajma Chawal)":"Rajma Chawal",
    "Hint sebzeli samosa":"Vegetable Samosa","Somonlu suşi rulo (6 adet Maki)":"Salmon Sushi Maki Roll (6 pcs)","Tavuklu ramen çorbası":"Chicken Ramen Noodle Soup",
    "Miso çorbası ve tofu":"Miso Soup with Tofu","Somonlu poke kasesi":"Salmon Poke Bowl","Teriyaki tavuklu pirinç kasesi":"Teriyaki Chicken Rice Bowl",
    "Kore bibimbap kasesi":"Korean Bibimbap Bowl","Yumurtalı kızarmış pirinç (Egg Fried Rice)":"Egg Fried Rice","Tavuklu erişte (Chow Mein)":"Chicken Chow Mein",
    "Tayland Pad Thai (tavuklu)":"Chicken Pad Thai","Vietnam dana pho çorbası":"Vietnamese Beef Pho","Spagetti Bolonez":"Spaghetti Bolognese",
    "Kıymalı lazanya":"Beef Lasagna","Makarna Carbonara":"Pasta Carbonara","Mantarlı risotto":"Mushroom Risotto",
    "Yunan salatası (Greek Salad)":"Greek Salad (Horiatiki)","Tavuklu gyros pita":"Chicken Gyros Pita","Balık ve patates (Fish and Chips)":"Fish and Chips",
    "Fırın patates ve fasulye (Jacket Potato)":"Jacket Potato with Baked Beans"
  };
  /* Native-language search aliases (ES, DE, FR, PT, AR) for everyday core foods so every user can search in their own language offline. */
  const MULTI={
    "Haşlanmış yumurta":"huevo ei oeuf ovo بيض",
    "Izgara tavuk göğsü":"pollo pechuga hahnchen hähnchen poulet frango دجاج",
    "Tavuk göğsü (fırında)":"pollo hahnchen poulet frango دجاج",
    "Izgara et (biftek)":"carne res rindfleisch boeuf carne bovina لحم بقر",
    "Izgara somon":"salmon lachs saumon salmao سمك سلمون",
    "Ton balığı (konserve, suda)":"atun thunfisch thon atum تونة",
    "Süt (tam yağlı)":"leche milch lait leite حليب",
    "Yoğurt (tam yağlı)":"yogur joghurt yaourt iogurte زبادي",
    "Süzme yoğurt (az yağlı)":"yogur griego griechischer joghurt yaourt grec iogurte grego لبنة زبادي يوناني",
    "Beyaz peynir":"queso kase käse fromage queijo جبن",
    "Beyaz ekmek":"pan brot pain pao خبز",
    "Tam buğday ekmeği":"pan integral vollkornbrot pain complet pao integral خبز اسمر",
    "Beyaz pirinç (haşlanmış)":"arroz reis riz arroz ارز",
    "Makarna (haşlanmış)":"pasta fideos nudeln pates macarrao مكرونة",
    "Yulaf ezmesi (kuru)":"avena haferflocken avoine aveia شوفان",
    "Elma":"manzana apfel pomme maca تفاح",
    "Muz":"platano banana banane موز",
    "Portakal":"naranja orange laranja برتقال",
    "Domates":"tomate tomate طماطم",
    "Salatalık":"pepino gurke concombre pepino خيار",
    "Haşlanmış patates":"patata papa kartoffel pomme de terre batata بطاطس",
    "Avokado":"aguacate palta avocado avocat abacate افوكادو",
    "Mercimek (haşlanmış)":"lentejas linsen lentilles lentilha عدس",
    "Nohut (haşlanmış)":"garbanzos kichererbsen pois chiches grao de bico حمص",
    "Badem":"almendras mandeln amandes amendoas لوز",
    "Ceviz":"nueces walnusse noix nozes جوز",
    "Zeytinyağı":"aceite de oliva olivenol huile dolive azeite زيت زيتون",
    "Fıstık ezmesi":"mantequilla de mani erdnussbutter beurre de cacahuete pasta de amendoim زبدة الفول السوداني"
  };
  /* Compositional culinary fallback for Turkish compound dishes not listed verbatim in EN. */
  const TOK=[
    [/\(çiğ\)/gi,"(raw)"],[/\(haşlanmış\)/gi,"(boiled)"],[/\(pişmiş\)/gi,"(cooked)"],[/\(ızgara\)/gi,"(grilled)"],
    [/\(fırında\)/gi,"(baked)"],[/\(kızarmış\)/gi,"(fried)"],[/\(konserve\)/gi,"(canned)"],[/\(kuru\)/gi,"(dry)"],
    [/\(sade\)/gi,"(plain)"],[/\(şekersiz\)/gi,"(unsweetened)"],[/\(tam yağlı\)/gi,"(whole)"],[/\(yarım yağlı\)/gi,"(low-fat)"],
    [/\bçorbası\b/gi,"soup"],[/\bsalatası\b/gi,"salad"],[/\bpilavı\b/gi,"pilaf"],[/\byemeği\b/gi,"stew"],
    [/\bkasesi\b/gi,"bowl"],[/\bdürümü?\b/gi,"wrap"],[/\btostu?\b/gi,"toast"],[/\bsandviç\b/gi,"sandwich"],
    [/\btavuk\b/gi,"chicken"],[/\bdana\b/gi,"beef"],[/\bkuzu\b/gi,"lamb"],[/\bbalık\b/gi,"fish"],
    [/\bsomon\b/gi,"salmon"],[/\bpeynirli\b/gi,"cheese"],[/\byumurtalı\b/gi,"egg"],[/\byoğurtlu\b/gi,"yogurt"],
    [/\bsebzeli\b/gi,"vegetable"],[/\bmercimek\b/gi,"lentil"],[/\bnohut\b/gi,"chickpea"],[/\bfasulye\b/gi,"bean"],
    [/\bıspanak\b/gi,"spinach"],[/\bpatates\b/gi,"potato"],[/\bpirinç\b/gi,"rice"],[/\bmakarna\b/gi,"pasta"],
    [/\bekmeği?\b/gi,"bread"],[/\bköfte\b/gi,"meatball"],[/\bkebap\b/gi,"kebab"]
  ];
  const autoEn=trName=>{
    if(EN[trName])return EN[trName];
    let s=trName;
    for(const [re,rep] of TOK)s=s.replace(re,rep);
    return s!==trName?s:"";
  };
  if(typeof FOODS!=="undefined"){
    for(const f of FOODS){
      const en=EN[f.n]||autoEn(f.n);
      if(en){
        const low=en.toLowerCase();
        if(!f.a||!f.a.includes(low))f.a=f.a?`${f.a} ${low}`:low;
      }
      if(MULTI[f.n]){
        f.a=f.a?`${f.a} ${MULTI[f.n]}`:MULTI[f.n];
      }
      /* Ensure every food has at least 100 g available alongside its primary serving for global logging accuracy. */
      if(Array.isArray(f.u)&&f.u.length===1){
        const has100=f.u.some(x=>x[1]===100);
        if(!has100)f.u.push(["100 g",100]);
        else if(!f.o&&f.k>=40)f.u.push(["1 oz (28 g)",28]);
      }
    }
  }
  const name=f=>(typeof T!=="undefined"&&T.lang()!=="tr"&&(EN[f.n]||autoEn(f.n)))||f.n;
  const matches=(f,q)=>{
    if(!q)return true;
    const en=(EN[f.n]||autoEn(f.n)||"").toLowerCase();
    return en.includes(q)||(f.a||"").toLowerCase().includes(q);
  };
  /* Net carbohydrates (total carbs minus dietary fibre) for keto/diabetes tracking; never negative. */
  const netCarbs=f=>{
    if(!f||typeof f.c!=="number")return null;
    const fb=typeof f.fb==="number"&&f.fb>0?f.fb:0;
    return Math.max(0,Math.round((f.c-fb)*10)/10);
  };
  /* Bounded edit-distance <= 1 (typo tolerance: e.g. "chiken" -> chicken, "tavk" -> tavuk, "biryni" -> biryani). */
  const edit1=(a,b)=>{
    const la=a.length,lb=b.length;
    if(Math.abs(la-lb)>1||Math.min(la,lb)<3)return false;
    let i=0,j=0,diff=0;
    while(i<la&&j<lb){
      if(a[i]===b[j]){i++;j++;continue}
      if(++diff>1)return false;
      if(la>lb)i++;else if(lb>la)j++;else{i++;j++}
    }
    return diff+(la-i)+(lb-j)<=1;
  };
  function fuzzySearch(q,list,limit=8){
    const raw=String(q||"").toLowerCase().trim();
    if(raw.length<3||!Array.isArray(list))return [];
    const out=[];
    for(let i=0;i<list.length&&out.length<limit;i++){
      const f=list[i];
      const hay=`${f.n} ${EN[f.n]||""} ${f.a||""}`.toLowerCase();
      if(hay.includes(raw)){out.push(i);continue}
      const words=hay.split(/[^a-z0-9\u00c0-\u024f\u0600-\u06ff]+/).filter(w=>w.length>=3);
      if(words.some(w=>edit1(raw,w)))out.push(i);
    }
    return out;
  }
  return {EN,MULTI,name,autoEn,matches,netCarbs,fuzzySearch};
})();
if(typeof module!=="undefined")module.exports=FOOD_GLOBAL;
