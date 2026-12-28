// frontend/js/katalog.js

const API_URL = "http://localhost:3000/api/maqolalar";
let maqolalar = []; // Global o'zgaruvchi (ui.js dagi modal ham shu massivdan foydalanadi)

const konteyner = document.getElementById("maqolalar-konteyner");
const qidiruvInput = document.getElementById("qidiruv");
const kategoriyaSelect = document.getElementById("kategoriya-filtr");
const saralashSelect = document.getElementById("saralash");
const korsatilganSoni = document.getElementById("korsatilgan-soni");
const serverHolat = document.getElementById("server-holat");

// Yangi maqola qo'shish formasi
const yangiForm = document.getElementById("yangi-maqola-form");
const formaHolat = document.getElementById("forma-holat");
const qoshishBtn = document.getElementById("qoshish-btn");

// 1. Statistika panelini hisoblash
function statistikaniChiqar() {
  if (!konteyner) return;

  const jami = maqolalar.length;
  if (jami === 0) {
    document.getElementById("stat-jami").textContent = "0 ta";
    document.getElementById("stat-ortacha").textContent = "0 daqiqa";
    document.getElementById("stat-eng-uzun").textContent = "-";
    return;
  }

  const jamiVaqt = maqolalar.reduce((summa, m) => summa + m.oqishVaqti, 0);
  const ortacha = (jamiVaqt / jami).toFixed(1);

  const engKopVaqt = maqolalar.reduce((max, m) => (m.oqishVaqti > max ? m.oqishVaqti : max), 0);
  const engUzunMaqola = maqolalar.find((m) => m.oqishVaqti === engKopVaqt);

  document.getElementById("stat-jami").textContent = `${jami} ta`;
  document.getElementById("stat-ortacha").textContent = `${ortacha} daqiqa`;
  document.getElementById("stat-eng-uzun").textContent = engUzunMaqola
    ? `${engUzunMaqola.nomi} (${engUzunMaqola.oqishVaqti} daq)`
    : "-";
}

// 2. Kartalarni ekranga chizish
function kartalarniChiqar(royxat) {
  konteyner.innerHTML = "";
  korsatilganSoni.textContent = royxat.length;

  if (royxat.length === 0) {
    const xabar = document.createElement("p");
    xabar.className = "empty-message";
    xabar.textContent = "Hech narsa topilmadi.";
    konteyner.append(xabar);
    return;
  }

  royxat.forEach((m) => {
    const karta = document.createElement("article");
    karta.className = "card";
    karta.dataset.id = m.id;

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = m.kategoriya;

    const rasm = document.createElement("img");
    rasm.src = m.rasm;
    rasm.alt = m.nomi;
    rasm.className = "card-img";

    const h3 = document.createElement("h3");
    h3.textContent = m.nomi;

    const malumot = document.createElement("p");
    malumot.className = "card-meta";
    const holatMatni = m.mavjud ? "O'qish uchun ochiq" : "Tez kunda";
    malumot.textContent = `⏱ ${m.oqishVaqti} daqiqa • ${holatMatni}`;

    const teglarMatni = document.createElement("p");
    teglarMatni.className = "card-tags";
    teglarMatni.textContent = (m.teglar || []).map((teg) => `#${teg}`).join(" ");

    const tugmalar = document.createElement("div");
    tugmalar.style.display = "flex";
    tugmalar.style.gap = "8px";
    tugmalar.style.marginTop = "10px";

    const batafsilBtn = document.createElement("button");
    batafsilBtn.type = "button";
    batafsilBtn.className = "btn-detail";
    batafsilBtn.textContent = "Batafsil";

    const ochirishBtn = document.createElement("button");
    ochirishBtn.type = "button";
    ochirishBtn.className = "btn-delete";
    ochirishBtn.textContent = "O'chirish";
    ochirishBtn.style.backgroundColor = "#dc2626";
    ochirishBtn.style.color = "white";
    ochirishBtn.style.border = "none";
    ochirishBtn.style.padding = "6px 12px";
    ochirishBtn.style.cursor = "pointer";
    ochirishBtn.addEventListener("click", () => maqolaniOchir(m.id, m.nomi));

    tugmalar.append(batafsilBtn, ochirishBtn);
    karta.append(badge, rasm, h3, malumot, teglarMatni, tugmalar);
    konteyner.append(karta);
  });
}

// 3. Qidiruv, filtr va saralash
function yangila() {
  const qidiruvMatni = qidiruvInput.value.toLowerCase().trim();
  const tanlanganKategoriya = kategoriyaSelect.value;
  const saralashTuri = saralashSelect.value;

  let natija = maqolalar.filter((m) => {
    const nomMos = m.nomi.toLowerCase().includes(qidiruvMatni);
    const katMos = tanlanganKategoriya === "barchasi" || m.kategoriya === tanlanganKategoriya;
    return nomMos && katMos;
  });

  natija = [...natija];
  if (saralashTuri === "vaqt-osish") {
    natija.sort((a, b) => a.oqishVaqti - b.oqishVaqti);
  } else if (saralashTuri === "vaqt-kamayish") {
    natija.sort((a, b) => b.oqishVaqti - a.oqishVaqti);
  } else if (saralashTuri === "nom-alifbo") {
    natija.sort((a, b) => a.nomi.localeCompare(b.nomi));
  }

  kartalarniChiqar(natija);
}

// 4. GET: Maqolalarni serverdan yuklash
async function maqolalarniYuklash() {
  serverHolat.style.color = "";
  serverHolat.textContent = "Serverdan yuklanmoqda...";

  try {
    const res = await fetch(API_URL);
    if (!res.ok) {
      throw new Error("Serverdan ma'lumot olib bo'lmadi.");
    }

    maqolalar = await res.json();
    serverHolat.textContent = "";
    statistikaniChiqar();
    yangila();
  } catch (xato) {
    serverHolat.style.color = "crimson";
    serverHolat.textContent =
      "Xatolik: Serverga ulanib bo'lmadi. backend papkasida 'node server.js' ishga tushirilganini tekshiring.";
    konteyner.innerHTML = "";
  }
}

// 5. POST: Yangi maqola qo'shish
if (yangiForm) {
  yangiForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nomi = document.getElementById("yangi-nomi").value.trim();
    const kategoriya = document.getElementById("yangi-kategoriya").value;
    const oqishVaqti = Number(document.getElementById("yangi-vaqt").value);
    const teglarRaw = document.getElementById("yangi-teglar").value;
    const matn = document.getElementById("yangi-matn").value.trim();

    const teglar = teglarRaw
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    formaHolat.style.color = "";
    formaHolat.textContent = "Saqlanmoqda...";
    qoshishBtn.disabled = true;

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nomi,
          kategoriya,
          oqishVaqti,
          teglar: teglar.length > 0 ? teglar : ["yangi"],
          matn,
        }),
      });

      const natija = await res.json();

      if (!res.ok) {
        // 400 xatoda server qaytargan xabarni ko'rsatamiz
        throw new Error(natija.xato || "Saqlashda xatolik yuz berdi.");
      }

      formaHolat.style.color = "green";
      formaHolat.textContent = "✅ Yangi maqola serverga saqlandi!";
      yangiForm.reset();
      await maqolalarniYuklash();
    } catch (xato) {
      formaHolat.style.color = "crimson";
      formaHolat.textContent = "Xatolik: " + xato.message;
    } finally {
      qoshishBtn.disabled = false;
    }
  });
}

// 6. DELETE: Maqolani o'chirish
async function maqolaniOchir(id, nomi) {
  const tasdiq = confirm(`"${nomi}" maqolasini o'chirishni tasdiqlaysizmi?`);
  if (!tasdiq) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const xatoData = await res.json();
      throw new Error(xatoData.xato || "O'chirishda xatolik yuz berdi.");
    }

    await maqolalarniYuklash();
  } catch (xato) {
    alert("Xatolik: " + xato.message);
  }
}

if (konteyner) {
  qidiruvInput.addEventListener("input", yangila);
  kategoriyaSelect.addEventListener("change", yangila);
  saralashSelect.addEventListener("change", yangila);
  maqolalarniYuklash();
}