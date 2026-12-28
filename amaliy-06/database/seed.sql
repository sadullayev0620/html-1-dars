USE blog_db;

-- 1. Kategoriyalar (5 ta yozuv)
INSERT INTO kategoriyalar (nomi) VALUES
  ('frontend'),
  ('javascript'),
  ('backend'),
  ('database'),
  ('tools');

-- 2. Maqolalar (15 ta yozuv)
INSERT INTO maqolalar (nomi, oqishVaqti, mavjud, matn, teglar, kategoriya_id) VALUES
  ('HTML5 va Semantik teglar asoslari', 5, TRUE, 'Sahifa tuzilmasini SEO va foydalanuvchilar uchun to''g''ri qurish.', 'html, semantika', 1),
  ('CSS Flexbox bilan moslashuvchan dizayn', 8, TRUE, 'Bir o''lchamli layout yaratish va elementlarni tekislash.', 'css, flexbox', 1),
  ('CSS Grid: murakkab sahifa tuzilmalari', 10, TRUE, 'Ikki o''lchamli grid tizimi yordamida professional dizayn.', 'css, grid', 1),
  ('JavaScript o''zgaruvchilar va ma''lumot turlari', 6, TRUE, 'let, const, string, number va boolean turlari bilan ishlash.', 'js, asoslar', 2),
  ('DOM bilan ishlash va hodisalar (Events)', 12, TRUE, 'HTML elementlarini JS orqali boshqarish va hodisalarni tutish.', 'js, dom', 2),
  ('Async/Await va Fetch API', 9, TRUE, 'Asinxron so''rovlar yuborish va JSON ma''lumotlarni o''qish.', 'js, api', 2),
  ('Node.js ga kirish va NPM paketlar', 7, TRUE, 'Server tomonida JavaScript ishlatish va paket menejeri.', 'node, npm', 3),
  ('Express.js da REST API yaratish', 14, TRUE, 'GET, POST, PUT, DELETE endpointlarini qurish.', 'express, rest', 3),
  ('CORS nima va u qanday ishlaydi?', 4, TRUE, 'Turli domenlar o''rtasidagi so''rovlarni ruxsatlash.', 'cors, xavfsizlik', 3),
  ('MySQL va relatsion ma''lumotlar bazasi', 11, TRUE, 'Jadvallar, primary key va foreign key tushunchalari.', 'mysql, sql', 4),
  ('SQL JOIN turlari: INNER va LEFT', 13, TRUE, 'Bir nechta jadvaldan bog''langan ma''lumotlarni olish.', 'sql, join', 4),
  ('SQL Injection dan himoyalanish', 8, FALSE, 'Parametrli so''rovlar (?) yordamida xavfsiz kod yozish.', 'xavfsizlik, sql', 4),
  ('Git va GitHub asoslari', 10, TRUE, 'Loyiha versiyalarini boshqarish va jamoaviy ishlash.', 'git, github', 5),
  ('VS Code foydali kengaytmalari', 5, TRUE, 'Dasturlash tezligini oshiruvchi eng yaxshi extensionlar.', 'vscode, tools', 5),
  ('Postman da API ni testlash', 6, TRUE, 'Endpointlarni tekshirish va HTTP status kodlarini ko''rish.', 'postman, api', 5);