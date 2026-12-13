document.addEventListener("DOMContentLoaded", () => {
  // Estado inicial: Paso 1 activo y 3 espacios de imagen vacíos
  let currentStep = 1;
  const uploadedImages = [null, null, null];

  // Referencias del DOM
  const designBtns = document.querySelectorAll(".design-btn");
  const userMenuBtn = document.getElementById("userMenuBtn");
  const userDropdown = document.getElementById("userDropdown");
  const dropdownItems = document.querySelectorAll(".dropdown-item");

  // Referencias de Preguntas Frecuentes (Parte derecha superior)
  const faqBtn = document.getElementById("faqBtn");
  const faqPopover = document.getElementById("faqPopover");
  const closeFaqBtn = document.getElementById("closeFaqBtn");

  // Referencias de Consideraciones en Rojo (Debajo de Reembolso, encima de imágenes)
  const toggleConsiderationsBtn = document.getElementById("toggleConsiderationsBtn");
  const considerationsRulesBox = document.getElementById("considerationsRulesBox");
  const closeRulesBtn = document.getElementById("closeRulesBtn");

  const stepItems = document.querySelectorAll(".step-item");
  const stepViews = {
    1: document.getElementById("stepContent1"),
    2: document.getElementById("stepContent2"),
    3: document.getElementById("stepContent3"),
  };

  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const uploadStatusText = document.getElementById("uploadStatusText");
  const toastMessage = document.getElementById("toastMessage");

  // 1. Selector de los 3 diseños (Clásico, Tarjetas Modulares, Panel Dividido)
  designBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selectedDesign = btn.dataset.design;
      document.body.className = `layout-diseno-${selectedDesign}`;

      designBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      showToast(`Diseño ${selectedDesign} aplicado`);
    });
  });

  // 2. Botón en rojo "Consideraciones" (Despliega reglas debajo de Reembolso)
  function setConsiderationsOpen(isOpen) {
    toggleConsiderationsBtn.setAttribute("aria-expanded", String(isOpen));
    considerationsRulesBox.hidden = !isOpen;
  }

  toggleConsiderationsBtn.addEventListener("click", () => {
    const isCurrentlyOpen = toggleConsiderationsBtn.getAttribute("aria-expanded") === "true";
    setConsiderationsOpen(!isCurrentlyOpen);
  });

  closeRulesBtn.addEventListener("click", () => {
    setConsiderationsOpen(false);
  });

  // 3. Icono de Preguntas Frecuentes en la parte derecha superior
  function setFaqOpen(isOpen) {
    faqBtn.setAttribute("aria-expanded", String(isOpen));
    faqPopover.hidden = !isOpen;
  }

  faqBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isCurrentlyOpen = faqBtn.getAttribute("aria-expanded") === "true";
    // Cerrar menú de usuario si estuviera abierto
    userMenuBtn.setAttribute("aria-expanded", "false");
    userDropdown.hidden = true;
    setFaqOpen(!isCurrentlyOpen);
  });

  closeFaqBtn.addEventListener("click", () => {
    setFaqOpen(false);
  });

  // 4. Menú desplegable de Usuario
  userMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isExpanded = userMenuBtn.getAttribute("aria-expanded") === "true";
    // Cerrar recuadro de FAQ si estuviera abierto
    setFaqOpen(false);
    userMenuBtn.setAttribute("aria-expanded", String(!isExpanded));
    userDropdown.hidden = isExpanded;
  });

  dropdownItems.forEach((item) => {
    item.addEventListener("click", () => {
      const optionName = item.dataset.option;
      userMenuBtn.setAttribute("aria-expanded", "false");
      userDropdown.hidden = true;
      showToast(`Opción de usuario seleccionada: ${optionName}`);
    });
  });

  // Cerrar popovers al hacer clic fuera
  document.addEventListener("click", (e) => {
    if (!userMenuBtn.contains(e.target) && !userDropdown.contains(e.target)) {
      userMenuBtn.setAttribute("aria-expanded", "false");
      userDropdown.hidden = true;
    }
    if (!faqBtn.contains(e.target) && !faqPopover.contains(e.target)) {
      setFaqOpen(false);
    }
  });

  // 5. Carga de Imágenes Requeridas (Archivo real o ejemplo SVG en escala de grises)
  const sampleLabels = [
    "Foto 1: Producto completo",
    "Foto 2: Detalle del daño",
    "Foto 3: Etiqueta original",
  ];

  function createSampleDataUrl(labelText) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200">
      <rect width="100%" height="100%" fill="#e5e7eb"/>
      <rect x="16" y="16" width="288" height="168" fill="#ffffff" stroke="#111111" stroke-width="2"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="#111111">${labelText}</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function renderSlotPreview(slotIndex, imageSrc) {
    uploadedImages[slotIndex] = imageSrc;
    const previewContainer = document.getElementById(`preview${slotIndex}`);
    const card = document.querySelector(`.upload-card[data-slot="${slotIndex}"]`);

    previewContainer.innerHTML = `<img src="${imageSrc}" alt="Evidencia ${slotIndex + 1}" />`;
    card.classList.add("has-image");

    const count = uploadedImages.filter(Boolean).length;
    uploadStatusText.textContent = `${count} de 3 imágenes cargadas.`;
  }

  document.querySelectorAll(".file-input").forEach((input) => {
    input.addEventListener("change", (e) => {
      const slot = Number(e.target.dataset.slot);
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        renderSlotPreview(slot, event.target.result);
        showToast(`Imagen ${slot + 1} cargada correctamente`);
      };
      reader.readAsDataURL(file);
    });
  });

  document.querySelectorAll(".demo-photo-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const slot = Number(btn.dataset.slot);
      renderSlotPreview(slot, createSampleDataUrl(sampleLabels[slot]));
      showToast(`Ejemplo cargado en espacio ${slot + 1}`);
    });
  });

  // 6. Navegación entre Pasos 1, 2 y 3 (Botones Anterior y Siguiente)
  function updateStepperUI() {
    stepItems.forEach((item) => {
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

    // Actualizar checklist lateral
    [1, 2, 3].forEach((num) => {
      const checkEl = document.getElementById(`checkStep${num}`);
      if (checkEl) {
        checkEl.classList.toggle("active-check", num === currentStep);
      }
    });

    Object.keys(stepViews).forEach((key) => {
      stepViews[key].hidden = Number(key) !== currentStep;
    });

    // Actualizar botones Anterior y Siguiente
    prevBtn.disabled = currentStep === 1;
    nextBtn.textContent = currentStep === 3 ? "Enviar Solicitud ✓" : "Siguiente →";

    if (currentStep === 3) {
      const count = uploadedImages.filter(Boolean).length;
      document.getElementById("summaryImagesCount").textContent = `${count} / 3`;
      document.getElementById("summaryReason").textContent =
        document.getElementById("refundReason").value;
      document.getElementById("summaryMethod").textContent =
        document.getElementById("refundMethod").value;
    }
  }

  prevBtn.addEventListener("click", () => {
    if (currentStep > 1) {
      currentStep--;
      updateStepperUI();
    }
  });

  nextBtn.addEventListener("click", () => {
    if (currentStep < 3) {
      currentStep++;
      updateStepperUI();
    } else {
      showToast("Solicitud de reembolso enviada con éxito.");
    }
  });

  // Función auxiliar para notificaciones
  let toastTimer;
  function showToast(message) {
    toastMessage.textContent = message;
    toastMessage.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastMessage.hidden = true;
    }, 2600);
  }

  // Inicializar vista en el Paso 1
  updateStepperUI();
});