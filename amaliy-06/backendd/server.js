// backend/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Teglar satrini massivga aylantirib beruvchi yordamchi funksiya
function formatMaqola(row) {
  return {
    id: row.id,
    nomi: row.nomi,
    oqishVaqti: row.oqishVaqti,
    mavjud: Boolean(row.mavjud),
    rasm: row.rasm,
    matn: row.matn,
    teglar: row.teglar
      ? row.teglar.split(",").map((t) => t.trim()).filter(Boolean)
      : [],
    kategoriya: row.kategoriya || "boshqa",
    yaratilgan: row.yaratilgan,
  };
}

// 1. GET /api/maqolalar (qidiruv ?q= bilan, LEFT JOIN orqali)
app.get("/api/maqolalar", async (req, res) => {
  try {
    const q = `%${(req.query.q || "").trim()}%`;
    const [rows] = await db.query(
      `SELECT m.id, m.nomi, m.oqishVaqti, m.mavjud, m.rasm, m.matn, m.teglar, m.yaratilgan,
              k.nomi AS kategoriya
       FROM maqolalar m
       LEFT JOIN kategoriyalar k ON m.kategoriya_id = k.id
       WHERE m.nomi LIKE ?
       ORDER BY m.id ASC`,
      [q]
    );
    res.json(rows.map(formatMaqola));
  } catch (e) {
    console.error("GET /api/maqolalar xatosi:", e);
    res.status(500).json({ xato: "Server xatosi" });
  }
});

// 2. GET /api/maqolalar/:id
app.get("/api/maqolalar/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await db.query(
      `SELECT m.id, m.nomi, m.oqishVaqti, m.mavjud, m.rasm, m.matn, m.teglar, m.yaratilgan,
              k.nomi AS kategoriya
       FROM maqolalar m
       LEFT JOIN kategoriyalar k ON m.kategoriya_id = k.id
       WHERE m.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ xato: "Maqola topilmadi" });
    }
    res.json(formatMaqola(rows[0]));
  } catch (e) {
    console.error("GET /api/maqolalar/:id xatosi:", e);
    res.status(500).json({ xato: "Server xatosi" });
  }
});

// 3. POST /api/maqolalar (Yangi maqola qo'shish)
app.post("/api/maqolalar", async (req, res) => {
  try {
    const { nomi, kategoriya, oqishVaqti, teglar, matn, rasm } = req.body;

    if (!nomi || !nomi.trim()) {
      return res.status(400).json({ xato: "Maqola nomi kiritilishi shart" });
    }
    if (!oqishVaqti || Number(oqishVaqti) <= 0) {
      return res.status(400).json({ xato: "O'qish vaqti 0 dan katta bo'lishi kerak" });
    }

    // Kategoriya ID sini topamiz
    let kategoriya_id = null;
    if (kategoriya) {
      const [katRows] = await db.query(
        "SELECT id FROM kategoriyalar WHERE nomi = ?",
        [kategoriya.trim()]
      );
      if (katRows.length > 0) {
        kategoriya_id = katRows[0].id;
      }
    }

    const teglarStr = Array.isArray(teglar) ? teglar.join(", ") : (teglar || "yangi");
    const rasmUrl = rasm || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800";

    const [result] = await db.query(
      `INSERT INTO maqolalar (nomi, oqishVaqti, mavjud, rasm, matn, teglar, kategoriya_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [nomi.trim(), Number(oqishVaqti), true, rasmUrl, matn || "", teglarStr, kategoriya_id]
    );

    res.status(201).json({
      id: result.insertId,
      nomi: nomi.trim(),
      oqishVaqti: Number(oqishVaqti),
      kategoriya: kategoriya || "boshqa",
      xabar: "Maqola bazaga qo'shildi",
    });
  } catch (e) {
    console.error("POST /api/maqolalar xatosi:", e);
    res.status(500).json({ xato: "Server xatosi" });
  }
});

// 4. PUT /api/maqolalar/:id (Maqolani tahrirlash)
app.put("/api/maqolalar/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { nomi, kategoriya, oqishVaqti, mavjud, teglar, matn } = req.body;

    const [existing] = await db.query("SELECT * FROM maqolalar WHERE id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ xato: "Maqola topilmadi" });
    }

    let kategoriya_id = existing[0].kategoriya_id;
    if (kategoriya) {
      const [katRows] = await db.query(
        "SELECT id FROM kategoriyalar WHERE nomi = ?",
        [kategoriya.trim()]
      );
      if (katRows.length > 0) kategoriya_id = katRows[0].id;
    }

    const teglarStr = Array.isArray(teglar)
      ? teglar.join(", ")
      : (teglar !== undefined ? teglar : existing[0].teglar);

    await db.query(
      `UPDATE maqolalar
       SET nomi = ?, oqishVaqti = ?, mavjud = ?, matn = ?, teglar = ?, kategoriya_id = ?
       WHERE id = ?`,
      [
        nomi !== undefined ? nomi.trim() : existing[0].nomi,
        oqishVaqti !== undefined ? Number(oqishVaqti) : existing[0].oqishVaqti,
        mavjud !== undefined ? Boolean(mavjud) : existing[0].mavjud,
        matn !== undefined ? matn : existing[0].matn,
        teglarStr,
        kategoriya_id,
        id,
      ]
    );

    res.json({ id, xabar: "Maqola yangilandi" });
  } catch (e) {
    console.error("PUT /api/maqolalar/:id xatosi:", e);
    res.status(500).json({ xato: "Server xatosi" });
  }
});

// 5. DELETE /api/maqolalar/:id (Maqolani o'chirish)
app.delete("/api/maqolalar/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [result] = await db.query("DELETE FROM maqolalar WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ xato: "Maqola topilmadi" });
    }
    res.json({ xabar: "Maqola o'chirildi" });
  } catch (e) {
    console.error("DELETE /api/maqolalar/:id xatosi:", e);
    res.status(500).json({ xato: "Server xatosi" });
  }
});

app.listen(PORT, () => {
  console.log(`Server http://localhost:${PORT} manzilida ishlamoqda`);
});