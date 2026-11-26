/* Quantum House - калькулятор, форма, интерфейс */
(function () {
  "use strict";

  var DATA = window.QH_DATA;
  if (!DATA) return;

  var company = DATA.company;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var form = document.getElementById("lead-form");

  /* ---------- Контакты из единого файла данных ---------- */
  document.querySelectorAll("[data-phone-link]").forEach(function (link) {
    link.href = "tel:" + company.phoneRaw;
    link.setAttribute("aria-label", "Позвонить: " + company.phoneDisplay);
  });
  document.querySelectorAll("[data-phone-text]").forEach(function (el) {
    el.textContent = company.phoneDisplay;
  });
  document.querySelectorAll("[data-tg-link]").forEach(function (link) {
    link.href = company.telegram;
  });
  document.querySelectorAll("[data-tg-handle]").forEach(function (el) {
    el.textContent = company.telegramHandle;
  });
  var insta = document.querySelector("[data-insta-link]");
  if (insta) insta.href = company.instagram;
  var tiktok = document.querySelector("[data-tiktok-link]");
  if (tiktok) tiktok.href = company.tiktok;
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Шапка ---------- */
  var head = document.getElementById("site-head");
  function onScroll() {
    if (!head) return;
    head.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Появление блоков ---------- */
  if (!reduceMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("motion");
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    items.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i % 4, 3) * 55 + "ms";
      observer.observe(el);
    });
  }

  /* ---------- Регионы ---------- */
  var citySelect = document.getElementById("city");
  if (citySelect) {
    DATA.cities.forEach(function (city) {
      var option = document.createElement("option");
      option.value = city;
      option.textContent = city;
      citySelect.appendChild(option);
    });
  }

  /* ---------- Поля площади ---------- */
  var range = document.getElementById("area-range");
  var areaInput = document.getElementById("area-input");
  var areaOutput = document.getElementById("area-output");
  var state = { area: 50, texture: "brick", city: "" };

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function formatNumber(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function textureById(id) {
    for (var i = 0; i < DATA.textures.length; i++) {
      if (DATA.textures[i].id === id) return DATA.textures[i];
    }
    return DATA.textures[0];
  }

  function syncRangeFill(area) {
    if (!range) return;
    var min = Number(range.min) || 10;
    var max = Number(range.max) || 500;
    var percent = ((clamp(area, min, max) - min) / (max - min)) * 100;
    range.style.setProperty("--fill", percent + "%");
  }

  function renderSummary() {
    var area = state.area;
    var total = Math.ceil(area * (100 + company.reservePercent) / 100);
    var reserve = total - area;
    var free = area >= company.freeFrom;
    var texture = textureById(state.texture);

    var summaryArea = document.getElementById("summary-area");
    var summaryBase = document.getElementById("summary-base");
    var summaryReserve = document.getElementById("summary-reserve");
    var summaryTexture = document.getElementById("summary-texture");
    var summaryCity = document.getElementById("summary-city");
    var summaryDelivery = document.getElementById("summary-delivery");
    var summaryBadge = document.getElementById("summary-badge");
    var badge = document.getElementById("delivery-badge");
    var quickArea = document.getElementById("quick-area");

    if (summaryArea) summaryArea.textContent = formatNumber(total);
    if (quickArea) quickArea.textContent = formatNumber(total);
    if (summaryBase) summaryBase.textContent = formatNumber(area) + " м2";
    if (summaryReserve) summaryReserve.textContent = formatNumber(reserve) + " м2";
    if (summaryTexture) summaryTexture.textContent = texture.label;
    if (summaryCity) summaryCity.textContent = state.city || "не выбран";
    if (summaryDelivery) {
      summaryDelivery.textContent = free
        ? "бесплатно от 200 м2"
        : "рассчитаем по адресу";
    }
    if (summaryBadge) summaryBadge.hidden = !free;
    if (badge) badge.hidden = !free;
    if (areaOutput) areaOutput.textContent = formatNumber(area);
    syncRangeFill(area);
  }

  if (range) {
    range.addEventListener("input", function () {
      state.area = Number(range.value);
      if (areaInput) areaInput.value = String(state.area);
      renderSummary();
    });
  }

  if (areaInput) {
    areaInput.addEventListener("input", function () {
      var value = parseInt(areaInput.value, 10);
      if (isNaN(value)) return;
      state.area = clamp(value, 1, 2000);
      if (range) range.value = String(clamp(state.area, Number(range.min), Number(range.max)));
      renderSummary();
    });
    areaInput.addEventListener("blur", function () {
      if (!areaInput.value || Number(areaInput.value) < 1) {
        state.area = 1;
        areaInput.value = "1";
      } else {
        state.area = clamp(Math.round(Number(areaInput.value)), 1, 2000);
        areaInput.value = String(state.area);
      }
      if (range) range.value = String(clamp(state.area, Number(range.min), Number(range.max)));
      renderSummary();
    });
  }

  /* ---------- Фактуры ---------- */
  document.querySelectorAll('input[name="texture"]').forEach(function (input) {
    input.addEventListener("change", function () {
      if (!input.checked) return;
      state.texture = input.value;
      renderSummary();
    });
  });

  if (citySelect) {
    citySelect.addEventListener("change", function () {
      state.city = citySelect.value;
      clearError(citySelect, "city-error");
      renderSummary();
    });
  }

  /* ---------- Ошибки в полях ---------- */
  function setError(field, errorId, message) {
    var error = document.getElementById(errorId);
    if (error) error.textContent = message;
    if (field) {
      field.classList.toggle("is-invalid", Boolean(message));
      field.setAttribute("aria-invalid", message ? "true" : "false");
    }
  }

  function clearError(field, errorId) {
    setError(field, errorId, "");
  }

  /* ---------- Маска телефона ---------- */
  var phone = document.getElementById("phone");

  function maskPhone(raw) {
    var digits = String(raw).replace(/\D/g, "");
    if (digits.indexOf("375") === 0) digits = digits.slice(3);
    else if (digits.indexOf("80") === 0) digits = digits.slice(1);
    digits = digits.slice(0, 9);

    var out = "+375";
    if (digits.length) out += " (" + digits.slice(0, 2);
    if (digits.length >= 2) out += ")";
    if (digits.length > 2) out += " " + digits.slice(2, 5);
    if (digits.length > 5) out += "-" + digits.slice(5, 7);
    if (digits.length > 7) out += "-" + digits.slice(7, 9);
    return out;
  }

  function phoneDigits(value) {
    var digits = String(value).replace(/\D/g, "");
    if (digits.indexOf("375") === 0) digits = digits.slice(3);
    else if (digits.indexOf("80") === 0) digits = digits.slice(1);
    return digits.slice(0, 9);
  }

  if (phone) {
    phone.addEventListener("focus", function () {
      if (!phone.value) phone.value = "+375 (";
    });
    phone.addEventListener("input", function () {
      phone.value = maskPhone(phone.value);
      clearError(phone, "phone-error");
    });
    phone.addEventListener("blur", function () {
      if (phoneDigits(phone.value).length === 0) phone.value = "";
    });
  }

  var nameInput = document.getElementById("name");
  if (nameInput) {
    nameInput.addEventListener("input", function () {
      clearError(nameInput, "name-error");
    });
  }

  var consent = document.getElementById("consent");
  if (consent) {
    consent.addEventListener("change", function () {
      setError(null, "consent-error", "");
    });
  }

  /* ---------- Диалог политики ---------- */
  var dialog = document.getElementById("privacy-dialog");
  function openPrivacy() {
    if (dialog && typeof dialog.showModal === "function") dialog.showModal();
  }
  ["privacy-open", "privacy-open-footer"].forEach(function (id) {
    var btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", openPrivacy);
  });
  ["privacy-close", "privacy-ok"].forEach(function (id) {
    var btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", function () {
      if (dialog) dialog.close();
    });
  });
  if (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  }

  /* ---------- Отправка формы (имитация для демо) ---------- */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function validate() {
    var valid = true;
    var firstInvalid = null;

    if (!nameInput || nameInput.value.trim().length < 2) {
      setError(nameInput, "name-error", "Укажите имя, минимум 2 символа");
      valid = false;
      firstInvalid = firstInvalid || nameInput;
    } else {
      clearError(nameInput, "name-error");
    }

    if (!phone || phoneDigits(phone.value).length !== 9) {
      setError(phone, "phone-error", "Введите номер в формате +375 (XX) XXX-XX-XX");
      valid = false;
      firstInvalid = firstInvalid || phone;
    } else {
      clearError(phone, "phone-error");
    }

    if (!citySelect || !citySelect.value) {
      setError(citySelect, "city-error", "Выберите город или область");
      valid = false;
      firstInvalid = firstInvalid || citySelect;
    } else {
      clearError(citySelect, "city-error");
    }

    if (!consent || !consent.checked) {
      setError(null, "consent-error", "Нужно согласие на обработку данных");
      valid = false;
      firstInvalid = firstInvalid || consent;
    } else {
      setError(null, "consent-error", "");
    }

    if (firstInvalid && typeof firstInvalid.focus === "function") firstInvalid.focus();
    return valid;
  }

  function successMarkup() {
    var texture = textureById(state.texture);
    var area = state.area;
    var total = Math.ceil(area * (100 + company.reservePercent) / 100);
    var free = area >= company.freeFrom;
    var city = citySelect && citySelect.value ? citySelect.value : state.city;

    return '' +
      '<div class="status-success">' +
        '<h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5 9 17.5 20 6.5"/></svg>Заявка сформирована</h3>' +
        '<dl>' +
          '<div><dt>Фактура</dt><dd>' + escapeHtml(texture.label) + '</dd></div>' +
          '<div><dt>Площадь</dt><dd>' + escapeHtml(formatNumber(area)) + ' м2</dd></div>' +
          '<div><dt>К заказу с запасом</dt><dd>' + escapeHtml(formatNumber(total)) + ' м2</dd></div>' +
          '<div><dt>Регион</dt><dd>' + escapeHtml(city || "не выбран") + '</dd></div>' +
          '<div><dt>Доставка</dt><dd>' + (free ? "бесплатно" : "рассчитаем по адресу") + '</dd></div>' +
          '<div><dt>Имя</dt><dd>' + escapeHtml(nameInput.value.trim()) + '</dd></div>' +
          '<div><dt>Телефон</dt><dd>' + escapeHtml(phone.value) + '</dd></div>' +
        '</dl>' +
        '<p class="status-note">Демо-режим: данные остались в браузере и не отправлены на сервер. Точную смету и образцы подготовим после замера.</p>' +
      '</div>';
  }

  function restoreButton() {
    var btn = document.getElementById("submit-btn");
    if (!btn) return;
    btn.disabled = false;
    var label = btn.querySelector(".btn-label");
    if (label) label.textContent = "Получить расчёт и образцы";
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var status = document.getElementById("form-status");
      var btn = document.getElementById("submit-btn");

      if (!validate()) {
        if (status) {
          status.innerHTML = '<div class="status-error">Проверьте отмеченные поля: имя, телефон, регион и согласие.</div>';
        }
        return;
      }

      if (status) {
        status.innerHTML = '<div class="status-loading"><span class="spinner" aria-hidden="true"></span>Отправляем заявку...</div>';
      }
      if (btn) {
        btn.disabled = true;
        var label = btn.querySelector(".btn-label");
        if (label) label.textContent = "Отправляем...";
      }

      window.setTimeout(function () {
        if (status) {
          status.innerHTML = successMarkup();
          if (status.scrollIntoView && !reduceMotion) {
            status.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }
        restoreButton();
      }, 950);
    });
  }

  renderSummary();

  /* Если браузер восстановил значения после перезагрузки */
  window.addEventListener("pageshow", function () {
    if (areaInput && areaInput.value) {
      var restored = parseInt(areaInput.value, 10);
      if (!isNaN(restored)) {
        state.area = clamp(restored, 1, 2000);
        if (range) range.value = String(clamp(state.area, Number(range.min), Number(range.max)));
        renderSummary();
      }
    }
  });
})();
