// frontend/js/tashqi-api.js

const apiForm = document.getElementById("api-form");
const shaharInput = document.getElementById("shahar-input");
const qidirishBtn = document.getElementById("qidirish-btn");
const holat = document.getElementById("holat");
const apiNatija = document.getElementById("api-natija");

function obHavoChiqar(joy, obHavo) {
  apiNatija.innerHTML = "";

  const karta = document.createElement("article");
  karta.className = "card";

  // 1. Shahar va davlat nomi
  const sarlavha = document.createElement("h3");
  sarlavha.textContent = `${joy.name}, ${joy.country || ""}`;

  // 2. Harorat
  const harorat = document.createElement("p");
  harorat.textContent = `Harorat: ${obHavo.current.temperature_2m} °C`;

  // 3. Namlik
  const namlik = document.createElement("p");
  namlik.textContent = `Namlik: ${obHavo.current.relative_humidity_2m} %`;

  // 4. Shamol tezligi
  const shamol = document.createElement("p");
  shamol.textContent = `Shamol tezligi: ${obHavo.current.wind_speed_10m} km/soat`;

  // 5. Koordinatalar
  const koordinata = document.createElement("p");
  koordinata.textContent = `Koordinata: ${joy.latitude.toFixed(2)}, ${joy.longitude.toFixed(2)}`;

  // 6. Vaqt zonasi
  const vaqtZona = document.createElement("p");
  vaqtZona.textContent = `Vaqt zonasi: ${obHavo.timezone}`;

  karta.append(sarlavha, harorat, namlik, shamol, koordinata, vaqtZona);
  apiNatija.append(karta);
}

async function obHavoQidir(shahar) {
  holat.style.color = "";
  holat.textContent = "Yuklanmoqda...";
  qidirishBtn.disabled = true;
  qidirishBtn.textContent = "Kutilmoqda...";
  apiNatija.innerHTML = "";

  try {
    // 1-so'rov: shahar nomidan koordinata olish
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(shahar)}&count=1&language=en&format=json`;
    const geoRes = await fetch(geoUrl);

    if (!geoRes.ok) {
      throw new Error("Shahar qidirish xizmatida xatolik yuz berdi.");
    }

    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("Bunday shahar topilmadi.");
    }

    const joy = geoData.results[0];

    // 2-so'rov: koordinata bo'yicha ob-havo olish
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${joy.latitude}&longitude=${joy.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto`;
    const weatherRes = await fetch(weatherUrl);

    if (!weatherRes.ok) {
      throw new Error("Ob-havo ma'lumotlarini olib bo'lmadi.");
    }

    const weatherData = await weatherRes.json();
    obHavoChiqar(joy, weatherData);

    holat.style.color = "green";
    holat.textContent = "Ma'lumot muvaffaqiyatli yuklandi!";
  } catch (xato) {
    holat.style.color = "crimson";
    holat.textContent = "Xatolik: " + xato.message;
  } finally {
    qidirishBtn.disabled = false;
    qidirishBtn.textContent = "Qidirish";
  }
}

if (apiForm) {
  apiForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const shahar = shaharInput.value.trim();

    if (!shahar) {
      holat.style.color = "crimson";
      holat.textContent = "Iltimos, shahar nomini kiriting.";
      return;
    }

    obHavoQidir(shahar);
  });
}