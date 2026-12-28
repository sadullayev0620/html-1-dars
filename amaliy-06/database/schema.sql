-- Ma'lumotlar bazasini yaratish (agar mavjud bo'lmasa)
CREATE DATABASE IF NOT EXISTS blog_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE blog_db;

-- Agar qayta ishga tushirilsa, avval bog'langan jadvalni o'chiramiz
DROP TABLE IF EXISTS maqolalar;
DROP TABLE IF EXISTS kategoriyalar;

-- 1-jadval: Kategoriyalar (1 taraf)
CREATE TABLE kategoriyalar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomi VARCHAR(100) NOT NULL UNIQUE
);

-- 2-jadval: Maqolalar (N taraf — 1:N bog'lanish)
CREATE TABLE maqolalar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomi VARCHAR(150) NOT NULL,
  oqishVaqti INT NOT NULL,
  mavjud BOOLEAN NOT NULL DEFAULT TRUE,
  rasm VARCHAR(500) DEFAULT 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800',
  matn TEXT,
  teglar VARCHAR(255) DEFAULT 'blog',
  kategoriya_id INT,
  yaratilgan DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_maqola_kategoriya
    FOREIGN KEY (kategoriya_id) REFERENCES kategoriyalar(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
);