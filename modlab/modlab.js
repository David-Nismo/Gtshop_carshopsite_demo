(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const money = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });
  const parts = {
    stance: { stock: 0, street: 210000, low: 260000 },
    wheels: { street: 280000, aero: 360000, forged: 690000 },
    body: { none: 0, oem: 320000, wide: 780000 },
    exhaust: { stock: 0, catback: 280000, valved: 490000 }
  };
  const labels = {
    stance: { stock: "STOCK", street: "STREET −30", low: "LOW −55" },
    wheels: { street: "STREET ALLOY", aero: "AERO MULTI-SPOKE", forged: "FORGED PERFORMANCE" },
    body: { none: "NO BODY KIT", oem: "OEM+ KIT", wide: "WIDEBODY KIT" },
    exhaust: { stock: "STOCK EXHAUST", catback: "CAT-BACK", valved: "VALVED SYSTEM" }
  };
  const carImages = {
    "Toyota Chaser JZX100": "../assets/chaser-vertex.webp",
    "Nissan Silvia S15": "../assets/soarer-model.webp",
    "Toyota Mark II JZX100": "../assets/chaser-vertex.webp",
    "Hyundai Elantra N": "../assets/garage-banner.webp",
    "Lexus IS250 XE20": "../assets/soarer-model.webp"
  };
  const carSelect = $("#carSelect");
  const wheelSelect = $("#wheelSelect");
  const bodySelect = $("#bodySelect");
  const exhaustSelect = $("#exhaustSelect");
  const previewStage = $("#previewStage");
  const previewCar = $("#previewCar");
  let stance = "stock";
  let color = "Graphite";
  let toastTimer;

  const currentBuild = () => ({
    car: carSelect.value,
    stance,
    wheels: wheelSelect.value,
    body: bodySelect.value,
    exhaust: exhaustSelect.value,
    color
  });

  const total = () => parts.stance[stance] + parts.wheels[wheelSelect.value] +
    parts.body[bodySelect.value] + parts.exhaust[exhaustSelect.value];

  const selectedCount = () => [
    stance !== "stock",
    true,
    bodySelect.value !== "none",
    exhaustSelect.value !== "stock"
  ].filter(Boolean).length;

  const showToast = (message) => {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  };

  function updatePreview() {
    const build = currentBuild();
    const selectedColor = color.toUpperCase();
    const image = carImages[build.car] || carImages["Toyota Chaser JZX100"];

    if (previewCar.getAttribute("src") !== image) previewCar.setAttribute("src", image);
    $("#previewCarName").textContent = build.car.toUpperCase();
    $("#previewMeta").textContent = selectedColor + " / " + labels.stance[stance];
    $("#estimate").innerHTML = money.format(total()) + ' <i>₸</i>';
    $("#optionCount").textContent = selectedCount() + " ITEMS";
    $("#previewIndex").textContent = build.car.includes("Hyundai") ? "004" :
      build.car.includes("Silvia") ? "002" : build.car.includes("Lexus") ? "005" : "001";

    previewStage.classList.remove("stock", "street", "low", "wide");
    previewStage.classList.add(stance);
    if (bodySelect.value === "wide") previewStage.classList.add("wide");

    const glow = {
      Graphite: "#899b68",
      "Signal red": "#ed5039",
      "Deep blue": "#4e83ca",
      "Pearl white": "#e3e3cc"
    };
    previewStage.style.setProperty("--car-glow", glow[color] || glow.Graphite);
    $("#colorName").textContent = selectedColor;
    $$("#stanceOptions .segment").forEach(button => {
      button.classList.toggle("active", button.dataset.value === stance);
      button.setAttribute("aria-pressed", String(button.dataset.value === stance));
    });
    $$("#colorOptions .swatch").forEach(button => {
      button.classList.toggle("active", button.dataset.color === color);
      button.setAttribute("aria-pressed", String(button.dataset.color === color));
    });
  }

  function saveBuild() {
    const build = currentBuild();
    const record = {
      ...build,
      estimate: total(),
      savedAt: new Date().toISOString()
    };
    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem("modlab-builds") || "[]");
      if (!Array.isArray(saved)) saved = [];
    } catch (error) {
      saved = [];
    }
    saved.unshift(record);
    localStorage.setItem("modlab-builds", JSON.stringify(saved.slice(0, 20)));
    showToast("Проект сохранён в этом браузере.");
  }

  function buildText() {
    const b = currentBuild();
    return [
      "MODLAB KZ — BUILD SPECIFICATION",
      "Автомобиль: " + b.car,
      "Посадка: " + labels.stance[b.stance],
      "Колёса: " + labels.wheels[b.wheels],
      "Обвес: " + labels.body[b.body],
      "Выхлоп: " + labels.exhaust[b.exhaust],
      "Цвет проекта: " + b.color,
      "Ориентировочная смета деталей: " + money.format(total()) + " ₸",
      "",
      "Демонстрационный расчёт. Совместимость, наличие и стоимость требуют подтверждения."
    ].join("\n");
  }

  carSelect.addEventListener("change", updatePreview);
  [wheelSelect, bodySelect, exhaustSelect].forEach(select => {
    select.addEventListener("change", updatePreview);
  });

  $$("#stanceOptions .segment").forEach(button => {
    button.addEventListener("click", () => {
      stance = button.dataset.value;
      updatePreview();
    });
  });

  $$("#colorOptions .swatch").forEach(button => {
    button.addEventListener("click", () => {
      color = button.dataset.color;
      updatePreview();
    });
  });

  $$(".add-part").forEach(button => {
    button.addEventListener("click", () => {
      const target = document.getElementById(button.dataset.target);
      if (!target) return;
      target.value = button.dataset.value;
      updatePreview();
      showToast("Опция добавлена в конфигуратор.");
      $("#studio").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  $("#saveBuild").addEventListener("click", saveBuild);
  $("#copyBuild").addEventListener("click", async () => {
    const text = buildText();
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const copied = document.execCommand("copy");
        area.remove();
        if (!copied) throw new Error("Clipboard unavailable");
      }
      showToast("Спецификация скопирована.");
    } catch (error) {
      showToast("Не удалось скопировать. Попробуй ещё раз.");
    }
  });

  $("#partnerInterest").addEventListener("click", () => {
    showToast("Раздел партнёров пока демонстрационный — отправка заявок ещё не подключена.");
  });

  const menuToggle = $("#menuToggle");
  menuToggle.addEventListener("click", () => {
    const nav = $(".nav");
    const open = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.textContent = open ? "×" : "☰";
  });
  $$(".nav a").forEach(link => link.addEventListener("click", () => {
    $(".nav").classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  }));

  updatePreview();
})();