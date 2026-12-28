# 6-amaliy ish: MySQL ma'lumotlar bazasi, REST API va Deploy

Urganch davlat universiteti, Dasturiy injiniring kafedrasi — «Web dasturlashga kirish» fani.

## Jonli havola (GitHub Pages)
- Frontend: https://sadullayev0620.github.io/html-1-dars/amaliy-06/frontend/

*(Eslatma: Backend va MySQL baza lokal kompyuterda XAMPP + Node.js orqali ishlaydi, shuning uchun jonli saytdagi API qismi lokal server ishga tushirilmaganda ulanmaydi.)*

## Ma'lumotlar bazasi tuzilmasi va bog'lanish sxemasi (1:N)
- `kategoriyalar` (1): `id` (PK, AUTO_INCREMENT), `nomi` (VARCHAR, UNIQUE)
- `maqolalar` (N): `id` (PK, AUTO_INCREMENT), `nomi`, `oqishVaqti`, `mavjud`, `rasm`, `matn`, `teglar`, `kategoriya_id` (FK -> `kategoriyalar.id`), `yaratilgan`

## Ishga tushirish tartibi
1. XAMPP Control Panel'dan **Apache** va **MySQL** ni ishga tushiring.
2. `http://localhost/phpmyadmin` ni oching va **`blog_db`** nomli baza yarating.
3. Avval `database/schema.sql`, so'ng `database/seed.sql` fayllarini **Import** qiling.
4. `database/queries.sql` faylida 10 ta SQL so'rov (WHERE, ORDER BY, LIMIT, LIKE, agregat/GROUP BY, INNER/LEFT JOIN, UPDATE, DELETE) mavjud.
5. `amaliy-06/backend` papkasiga kirib `npm install` qiling.
6. `.env.example` dan nusxa olib `.env` faylini yarating va MySQL sozlamalaringizni kiriting.
7. `node server.js` buyrug'i bilan serverni ishga tushiring (`http://localhost:3000`).
8. `amaliy-06/frontend/index.html` yoki `katalog.html` sahifasini brauzerda oching.

## REST API endpointlar jadvali

| Metod | URL | Tavsif | Javob kodi |
| :--- | :--- | :--- | :--- |
| GET | `/api/maqolalar` | Barcha maqolalar (`LEFT JOIN` + `?q=` qidiruv) | 200 OK, 500 |
| GET | `/api/maqolalar/:id` | ID bo'yicha bitta maqola | 200 OK, 404, 500 |
| POST | `/api/maqolalar` | Yangi maqola qo'shish (parametrli INSERT) | 201 Created, 400, 500 |
| PUT | `/api/maqolalar/:id` | Mavjud maqolani tahrirlash (UPDATE) | 200 OK, 404, 500 |
| DELETE | `/api/maqolalar/:id` | Maqolani o'chirish (DELETE) | 200 OK, 404, 500 |