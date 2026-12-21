const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, "data.json");

app.use(cors());
app.use(express.json());

// JSON faylni o'qish va yozish yordamchi funksiyalari
const oqi = () => JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
const yoz = (data) => fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

// 1. GET /api/maqolalar (qidiruv parametri: ?q=matn)
app.get("/api/maqolalar", (req, res) => {
  const q = (req.query.q || "").toLowerCase().trim();
  let data = oqi();

  if (q) {
    data = data.filter(m =>
      m.nomi.toLowerCase().includes(q) ||
      m.kategoriya.toLowerCase().includes(q)
    );
  }

  res.status(200).json(data);
});

// 2. GET /api/maqolalar/:id
app.get("/api/maqolalar/:id", (req, res) => {
  const id = Number(req.params.id);
  const maqola = oqi().find(m => m.id === id);

  if (!maqola) {
    return res.status(404).json({ xato: "Maqola topilmadi" });
  }

  res.status(200).json(maqola);
});

// 3. POST /api/maqolalar
app.post("/api/maqolalar", (req, res) => {
  const { nomi, kategoriya, oqishVaqti, rasm, teglar, matn, mavjud } = req.body;

  if (!nomi || !nomi.trim() || !(Number(oqishVaqti) > 0)) {
    return res.status(400).json({
      xato: "nomi majburiy va oqishVaqti 0 dan katta son bo'lishi kerak"
    });
  }

  const data = oqi();
  const yangi = {
    id: Date.now(),
    nomi: nomi.trim(),
    kategoriya: kategoriya || "frontend",
    oqishVaqti: Number(oqishVaqti),
    mavjud: mavjud !== undefined ? Boolean(mavjud) : true,
    rasm: rasm || "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=600",
    teglar: Array.isArray(teglar) ? teglar : ["yangi"],
    matn: matn || "Maqola matni tez kunda qo'shiladi."
  };

  data.push(yangi);
  yoz(data);

  res.status(201).json(yangi);
});

// 4. PUT /api/maqolalar/:id
app.put("/api/maqolalar/:id", (req, res) => {
  const id = Number(req.params.id);
  const data = oqi();
  const index = data.findIndex(m => m.id === id);

  if (index === -1) {
    return res.status(404).json({ xato: "Maqola topilmadi" });
  }

  const { nomi, oqishVaqti } = req.body;
  if (!nomi || !nomi.trim() || !(Number(oqishVaqti) > 0)) {
    return res.status(400).json({
      xato: "nomi majburiy va oqishVaqti 0 dan katta son bo'lishi kerak"
    });
  }

  data[index] = {
    ...data[index],
    ...req.body,
    id: data[index].id,
    nomi: nomi.trim(),
    oqishVaqti: Number(oqishVaqti)
  };

  yoz(data);
  res.status(200).json(data[index]);
});

// 5. DELETE /api/maqolalar/:id
app.delete("/api/maqolalar/:id", (req, res) => {
  const id = Number(req.params.id);
  const data = oqi();
  const index = data.findIndex(m => m.id === id);

  if (index === -1) {
    return res.status(404).json({ xato: "Maqola topilmadi" });
  }

  const ochirilgan = data.splice(index, 1)[0];
  yoz(data);

  res.status(200).json({ xabar: "Maqola o'chirildi", maqola: ochirilgan });
});

app.listen(PORT, () => {
  console.log(`Server ishlayapti: http://localhost:${PORT}`);
});