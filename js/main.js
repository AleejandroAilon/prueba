/* =========================================================
   FUNCIONALIDAD PRINCIPAL SEIMA
   - Modal de cotización con 3 pasos
   - Botón anterior conserva datos
   - X evalúa si hay datos antes de cerrar
   - Notificaciones de suscripción/contacto/cotización
   - Animaciones al hacer scroll
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);

  /* ===================== MENÚ RESPONSIVE ===================== */
  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("show");
    });
  }

  /* ===================== ANIMACIÓN REVEAL ===================== */
  const revealItems = $$(".reveal");

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => revealObserver.observe(item));

  /* ===================== UTILIDADES DE MODAL ===================== */
  const openModal = (modal) => {
    if (!modal) return;
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeModal = (modal) => {
    if (!modal) return;
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");

    const anyOpen = document.querySelector(".modal-overlay.show");
    if (!anyOpen) document.body.style.overflow = "";
  };

  const notificationModal = $("#notificationModal");
  const notificationTitle = $("#notificationTitle");
  const notificationText = $("#notificationText");
  const acceptNotification = $("#acceptNotification");
  const closeNotification = $("#closeNotification");

  function showNotification(title, text) {
    if (!notificationModal) return;
    notificationTitle.textContent = title;
    notificationText.textContent = text;
    openModal(notificationModal);
  }

  if (acceptNotification) {
    acceptNotification.addEventListener("click", () => closeModal(notificationModal));
  }

  if (closeNotification) {
    closeNotification.addEventListener("click", () => closeModal(notificationModal));
  }

  /* ===================== SUSCRIPCIÓN ===================== */
  $$(".subscribe-form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const emailInput = form.querySelector("input[type='email']");
      if (!emailInput.checkValidity()) {
        emailInput.reportValidity();
        return;
      }

      showNotification(
        "¡Gracias por suscribirte!",
        "Tu correo ha sido registrado exitosamente. Pronto recibirás nuestras novedades y promociones."
      );

      form.reset();
    });
  });

  /* ===================== CONTACTO ===================== */
  const contactModal = $("#contactModal");
  const contactForm = $("#contactForm");

  $$("[data-open-contact]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(contactModal));
  });

  $$("[data-close-contact]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(contactModal));
  });

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      showNotification(
        "¡Gracias por contactarnos!",
        "Pronto le daremos continuidad a tu situación. Recibirás nueva información o seguimiento a tu solicitud."
      );

      contactForm.reset();
    });
  }

  /* ===================== COTIZACIÓN EN 3 PASOS ===================== */
  const quoteModal = $("#quoteModal");
  const quoteForm = $("#quoteForm");
  const confirmExitModal = $("#confirmExitModal");

  let currentStep = 1;
  let pendingCloseModal = null;

  $$("[data-open-quote]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentStep = 1;
      updateQuoteStep();
      openModal(quoteModal);
    });
  });

  function formHasData(form) {
    if (!form) return false;

    const fields = form.querySelectorAll("input, select, textarea");
    return Array.from(fields).some((field) => {
      if (field.type === "file") return field.files && field.files.length > 0;
      return field.value.trim() !== "";
    });
  }

  function validateCurrentStep() {
    const stepSection = quoteForm.querySelector(`[data-step="${currentStep}"]`);
    const requiredFields = stepSection.querySelectorAll("[required]");

    for (const field of requiredFields) {
      if (!field.checkValidity()) {
        field.reportValidity();
        return false;
      }
    }

    return true;
  }

  function updateQuoteStep() {
    $$(".form-step").forEach((step) => {
      step.classList.toggle("active", Number(step.dataset.step) === currentStep);
    });

    $$("[data-step-indicator]").forEach((indicator) => {
      indicator.classList.toggle(
        "active",
        Number(indicator.dataset.stepIndicator) <= currentStep
      );
    });
  }

  $$("[data-next-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!validateCurrentStep()) return;

      if (currentStep < 3) {
        currentStep++;
        updateQuoteStep();
      }
    });
  });

  $$("[data-prev-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (currentStep > 1) {
        currentStep--;
        updateQuoteStep();
      }
    });
  });

  $$("[data-close-quote]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (formHasData(quoteForm)) {
        pendingCloseModal = quoteModal;
        openModal(confirmExitModal);
      } else {
        closeModal(quoteModal);
        window.location.href = "index.html";
      }
    });
  });

  const cancelExit = $("#cancelExit");
  const confirmExit = $("#confirmExit");

  if (cancelExit) {
    cancelExit.addEventListener("click", () => {
      pendingCloseModal = null;
      closeModal(confirmExitModal);
    });
  }

  if (confirmExit) {
    confirmExit.addEventListener("click", () => {
      if (pendingCloseModal) {
        quoteForm.reset();
        currentStep = 1;
        updateQuoteStep();

        closeModal(confirmExitModal);
        closeModal(pendingCloseModal);
        pendingCloseModal = null;

        window.location.href = "index.html";
      }
    });
  }

  const finishQuote = $("#finishQuote");

  if (finishQuote) {
    finishQuote.addEventListener("click", () => {
      closeModal(quoteModal);

      showNotification(
        "Cotización enviada correctamente",
        "Tu cotización ha sido enviada correctamente. Uno de nuestros asesores revisará la información y se pondrá en contacto contigo."
      );

      /*
        Según tu instrucción:
        Al presionar Realizado se dirige a Solicitar Cotización.
        Aquí dejamos preparado el formulario otra vez en el paso 1.
      */
      quoteForm.reset();
      currentStep = 1;
      updateQuoteStep();

      const afterAccept = () => {
        closeModal(notificationModal);
        openModal(quoteModal);
        acceptNotification.removeEventListener("click", afterAccept);
      };

      acceptNotification.addEventListener("click", afterAccept);
    });
  }

  /* ===================== CERRAR MODALES AL HACER CLIC FUERA ===================== */
  $$(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target !== overlay) return;

      if (overlay.id === "quoteModal" && formHasData(quoteForm)) {
        pendingCloseModal = quoteModal;
        openModal(confirmExitModal);
        return;
      }

      if (overlay.id !== "confirmExitModal") {
        closeModal(overlay);
      }
    });
  });

  /* ===================== ESC PARA CERRAR NOTIFICACIONES SIMPLES ===================== */
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;

    if (notificationModal && notificationModal.classList.contains("show")) {
      closeModal(notificationModal);
    }
  });
});
