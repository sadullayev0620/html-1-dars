USE blog_db;

-- 1. WHERE sharti bilan tanlash: o'qish vaqti 10 daqiqadan ko'p bo'lgan maqolalar
SELECT id, nomi, oqishVaqti
FROM maqolalar
WHERE oqishVaqti > 10;

-- 2. ORDER BY va LIMIT: eng qisqa o'qiladigan 5 ta maqola
SELECT id, nomi, oqishVaqti
FROM maqolalar
ORDER BY oqishVaqti ASC
LIMIT 5;

-- 3. LIKE bilan matn bo'yicha qidiruv: nomida 'SQL' so'zi bor maqolalar
SELECT id, nomi, oqishVaqti
FROM maqolalar
WHERE nomi LIKE '%SQL%';

-- 4. Agregat funksiyalar: jami maqolalar soni, o'rtacha, eng qisqa, eng uzun va jami o'qish vaqti
SELECT
  COUNT(*) AS jami_maqola,
  ROUND(AVG(oqishVaqti), 1) AS ortacha_vaqt,
  MIN(oqishVaqti) AS eng_qisqa,
  MAX(oqishVaqti) AS eng_uzun,
  SUM(oqishVaqti) AS jami_daqiqa
FROM maqolalar;

-- 5. GROUP BY: har bir kategoriya bo'yicha maqolalar soni va o'rtacha o'qish vaqti
SELECT k.nomi AS kategoriya, COUNT(m.id) AS soni, ROUND(AVG(m.oqishVaqti), 1) AS ortacha_vaqt
FROM kategoriyalar k
LEFT JOIN maqolalar m ON m.kategoriya_id = k.id
GROUP BY k.id, k.nomi
ORDER BY soni DESC;

-- 6. INNER JOIN: faqat kategoriyasi mavjud bo'lgan maqolalar ro'yxati
SELECT m.id, m.nomi, m.oqishVaqti, k.nomi AS kategoriya
FROM maqolalar m
INNER JOIN kategoriyalar k ON m.kategoriya_id = k.id;

-- 7. LEFT JOIN: barcha maqolalar (kategoriyasi bo'lmasa ham) kategoriya nomi bilan
SELECT m.id, m.nomi, m.oqishVaqti, k.nomi AS kategoriya
FROM maqolalar m
LEFT JOIN kategoriyalar k ON m.kategoriya_id = k.id
ORDER BY m.id ASC;

-- 8. WHERE bilan murakkab shart: 'backend' yoki 'database' ga tegishli va mavjud maqolalar
SELECT m.nomi, m.oqishVaqti, k.nomi AS kategoriya
FROM maqolalar m
INNER JOIN kategoriyalar k ON m.kategoriya_id = k.id
WHERE k.nomi IN ('backend', 'database') AND m.mavjud = TRUE;

-- 9. UPDATE (WHERE bilan): id=12 bo'lgan maqolani mavjud holatga o'tkazish
UPDATE maqolalar
SET mavjud = TRUE, oqishVaqti = 9
WHERE id = 12;

-- 10. DELETE (WHERE bilan): nomida 'testlash' bo'lgan maqolani o'chirish
DELETE FROM maqolalar
WHERE id = 15;