document.addEventListener("DOMContentLoaded", () => {
  // Estado principal
  let currentStep = 1;
  let activeDesign = "1";
  let preferredDesign = "1";
  let selectedAction = "Solicitud de Reembolso";
  let paletteIndex = 0;
  let speechRate = 1;
  let isReadingAloud = false;

  const palettes = [
    { className: "", name: "Blanco / Gris / Negro", label: "Modo: 60% Blanco · 30% Gris · 10% Negro" },
    { className: "palette-inverted", name: "Negro / Gris / Blanco", label: "Modo: 60% Negro · 30% Gris · 10% Blanco" },
    { className: "palette-soft-gray", name: "Blanco Suave / Gris / Negro", label: "Modo: 60% Blanco Suave · 30% Gris · 10% Negro" },
  ];

  // Referencias DOM
  const designBtns = document.querySelectorAll(".design-btn");
  const savePreferredBtn = document.getElementById("savePreferredBtn");
  const preferredBadge = document.getElementById("preferredBadge");

  const openConfigBtn = document.getElementById("openConfigBtn");
  const closeConfigBtn = document.getElementById("closeConfigBtn");
  const dropdownOpenConfig = document.getElementById("dropdownOpenConfig");
  const userConfigPanel = document.getElementById("userConfigPanel");

  const userMenuBtn = document.getElementById("userMenuBtn");
  const userDropdown = document.getElementById("userDropdown");

  const toggleConsiderationsBtn = document.getElementById("toggleConsiderationsBtn");
  const considerationsRulesBox = document.getElementById("considerationsRulesBox");

  const actionOptionCards = document.querySelectorAll(".option-icon-card[data-action]");
  const paletteCycleBtn = document.getElementById("paletteCycleBtn");
  const paletteModeLabel = document.getElementById("paletteModeLabel");

  const audioReadBtn = document.getElementById("audioReadBtn");
  const audioStatusLabel = document.getElementById("audioStatusLabel");

  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const toastMessage = document.getElementById("toastMessage");

  // 1. Interfaces de Diseño y Opción Preferida
  function applyDesign(designNum) {
    activeDesign = designNum;
    document.body.classList.remove("layout-diseno-1", "layout-diseno-2", "layout-diseno-3");
    document.body.classList.add(`layout-diseno-${designNum}`);

    designBtns.forEach((btn) => {
      const isMatch = btn.dataset.design === designNum;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
      if (isMatch) {
        document.getElementById("sidebarDesign").textContent = btn.textContent;
      }
    });
  }

  designBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyDesign(btn.dataset.design);
      showToast(`Interfaz cambiada a Diseño ${btn.dataset.design}`);
    });
  });

  savePreferredBtn.addEventListener("click", () => {
    preferredDesign = activeDesign;
    preferredBadge.textContent = `★ Opción Preferida: Diseño ${preferredDesign}`;
    showToast(`Diseño ${preferredDesign} guardado como tu opción preferida`);
  });

  // 2. Configuración de Usuario / Página (Accesibilidad Visual)
  function toggleConfigDrawer(forceState) {
    const nextState = typeof forceState === "boolean" ? forceState : userConfigPanel.hidden;
    userConfigPanel.hidden = !nextState;
    openConfigBtn.setAttribute("aria-expanded", String(nextState));
  }

  openConfigBtn.addEventListener("click", () => toggleConfigDrawer());
  closeConfigBtn.addEventListener("click", () => toggleConfigDrawer(false));

  dropdownOpenConfig.addEventListener("click", () => {
    userMenuBtn.setAttribute("aria-expanded", "false");
    userDropdown.hidden = true;
    toggleConfigDrawer(true);
  });

  // Tamaño de letra
  document.querySelectorAll(".font-size-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const scale = btn.dataset.scale;
      document.body.classList.remove("font-scale-normal", "font-scale-large", "font-scale-xlarge");
      document.body.classList.add(`font-scale-${scale}`);

      document.querySelectorAll(".font-size-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      showToast(`Tamaño de texto actualizado: ${btn.textContent}`);
    });
  });

  // Espaciado amplio y bordes reforzados
  const toggleSpacingBtn = document.getElementById("toggleSpacingBtn");
  toggleSpacingBtn.addEventListener("click", () => {
    const active = document.body.classList.toggle("wide-spacing");
    toggleSpacingBtn.setAttribute("aria-pressed", String(active));
    toggleSpacingBtn.textContent = `Espaciado Amplio: ${active ? "Activado" : "Desactivado"}`;
  });

  const toggleStrongBordersBtn = document.getElementById("toggleStrongBordersBtn");
  toggleStrongBordersBtn.addEventListener("click", () => {
    const active = document.body.classList.toggle("strong-borders");
    toggleStrongBordersBtn.setAttribute("aria-pressed", String(active));
    toggleStrongBordersBtn.textContent = `Bordes Reforzados: ${active ? "Activado" : "Desactivado"}`;
  });

  // Velocidad de voz
  document.querySelectorAll(".speech-rate-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      speechRate = Number(btn.dataset.rate);
      document.querySelectorAll(".speech-rate-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      showToast(`Velocidad de lectura ajustada (${btn.textContent})`);
    });
  });

  // 3. Menú desplegable de Usuario
  userMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isExpanded = userMenuBtn.getAttribute("aria-expanded") === "true";
    userMenuBtn.setAttribute("aria-expanded", String(!isExpanded));
    userDropdown.hidden = isExpanded;
  });

  document.querySelectorAll(".dropdown-item[data-option]").forEach((item) => {
    item.addEventListener("click", () => {
      userMenuBtn.setAttribute("aria-expanded", "false");
      userDropdown.hidden = true;
      showToast(`Opción seleccionada: ${item.dataset.option}`);
    });
  });

  document.addEventListener("click", (e) => {
    if (!userMenuBtn.contains(e.target) && !userDropdown.contains(e.target)) {
      userMenuBtn.setAttribute("aria-expanded", "false");
      userDropdown.hidden = true;
    }
  });

  // 4. Consideraciones (Desplegable)
  toggleConsiderationsBtn.addEventListener("click", () => {
    const isExpanded = toggleConsiderationsBtn.getAttribute("aria-expanded") === "true";
    toggleConsiderationsBtn.setAttribute("aria-expanded", String(!isExpanded));
    considerationsRulesBox.hidden = isExpanded;
  });

  // 5. Iconos de Opción: Solicitud y Cambio
  actionOptionCards.forEach((card) => {
    card.addEventListener("click", () => {
      selectedAction = card.dataset.action;
      actionOptionCards.forEach((c) => {
        c.classList.remove("active-action");
        c.setAttribute("aria-pressed", "false");
      });
      card.classList.add("active-action");
      card.setAttribute("aria-pressed", "true");

      document.getElementById("sidebarAction").textContent = selectedAction;
      document.getElementById("step1Heading").textContent = `${selectedAction} — Motivo`;
      showToast(`Trámite seleccionado: ${selectedAction}`);
    });
  });

  // 6. Icono de Paleta de Colores (Alterna combinaciones 60-30-10)
  paletteCycleBtn.addEventListener("click", () => {
    document.body.classList.remove("palette-inverted", "palette-soft-gray");
    paletteIndex = (paletteIndex + 1) % palettes.length;
    const currentPalette = palettes[paletteIndex];

    if (currentPalette.className) {
      document.body.classList.add(currentPalette.className);
    }

    paletteModeLabel.textContent = currentPalette.label;
    document.getElementById("sidebarPalette").textContent = currentPalette.name;
    showToast(`Paleta aplicada: ${currentPalette.name}`);
  });

  // 7. Icono de Audio de Lectura de Página (Síntesis de Voz Web Speech API)
  function stopReading() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    isReadingAloud = false;
    audioReadBtn.setAttribute("aria-pressed", "false");
    audioStatusLabel.textContent = "Escuchar contenido de página";
  }

  audioReadBtn.addEventListener("click", () => {
    if (!("speechSynthesis" in window)) {
      showToast("Tu navegador no soporta lectura de voz automática.");
      return;
    }

    if (isReadingAloud) {
      stopReading();
      showToast("Lectura de página detenida.");
      return;
    }

    const activeStepText = document.querySelector(".step-view.active").innerText;
    const textToRead = `Mercado en Línea, sección Clientes Especiales. Trámite activo: ${selectedAction}. Paso ${currentStep} de 3. ${activeStepText}`;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = "es-ES";
    utterance.rate = speechRate;

    utterance.onend = () => stopReading();
    utterance.onerror = () => stopReading();

    isReadingAloud = true;
    audioReadBtn.setAttribute("aria-pressed", "true");
    audioStatusLabel.textContent = "Leyendo página... (Clic para detener)";
    window.speechSynthesis.speak(utterance);
    showToast("Iniciando audio de lectura de página...");
  });

  // Selección visual de tarjetas de motivo
  document.querySelectorAll('input[name="reasonOption"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      document.querySelectorAll(".radio-tile").forEach((tile) => tile.classList.remove("selected"));
      radio.closest(".radio-tile").classList.add("selected");
    });
  });

  // 8. Navegación inferior: Anterior y Siguiente
  function updateStepUI() {
    stopReading();

    document.querySelectorAll(".step-item").forEach((item) => {
      const stepNum = Number(item.dataset.step);
      item.classList.remove("active", "completed");
      item.removeAttribute("aria-current");
      if (stepNum === currentStep) {
        item.classList.add("active");
        item.setAttribute("aria-current", "step");
      } else if (stepNum < currentStep) {
        item.classList.add("completed");
      }
    });

    [1, 2, 3].forEach((num) => {
      const view = document.getElementById(`stepView${num}`);
      view.hidden = num !== currentStep;
      view.classList.toggle("active", num === currentStep);
    });

    document.getElementById("sidebarStep").textContent = `Paso ${currentStep} de 3`;
    prevBtn.disabled = currentStep === 1;
    nextBtn.textContent = currentStep === 3 ? "Confirmar Solicitud ✓" : "Siguiente →";

    if (currentStep === 3) {
      const chosenReason = document.querySelector('input[name="reasonOption"]:checked').value;
      document.getElementById("confirmAction").textContent = selectedAction;
      document.getElementById("confirmReason").textContent = chosenReason;
      document.getElementById("confirmDelivery").textContent =
        document.getElementById("deliveryPreference").value;
    }
  }

  prevBtn.addEventListener("click", () => {
    if (currentStep > 1) {
      currentStep--;
      updateStepUI();
    }
  });

  nextBtn.addEventListener("click", () => {
    if (currentStep < 3) {
      currentStep++;
      updateStepUI();
    } else {
      showToast(`Tu ${selectedAction.toLowerCase()} fue registrada con éxito.`);
    }
  });

  let toastTimer;
  function showToast(msg) {
    toastMessage.textContent = msg;
    toastMessage.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastMessage.hidden = true;
    }, 2800);
  }

  updateStepUI();
});