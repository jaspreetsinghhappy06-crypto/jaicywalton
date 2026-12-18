document.addEventListener("DOMContentLoaded", () => {
  const PHONE_NUMBER = "919478678862";

  // Set dynamic year in footer
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile navigation toggle
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".nav-link");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Highlight active nav link on scroll
  const sections = document.querySelectorAll("main section[id]");
  const updateActiveNav = () => {
    const scrollPos = window.scrollY + 120;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute("id");
      const matchingLink = document.querySelector(`.nav-link[href="#${id}"]`);
      if (matchingLink) {
        if (scrollPos >= top && scrollPos < top + height) {
          navLinks.forEach((l) => l.classList.remove("active"));
          matchingLink.classList.add("active");
        }
      }
    });
  };
  window.addEventListener("scroll", updateActiveNav, { passive: true });

  // Solutions category filter
  const filterButtons = document.querySelectorAll(".filter-btn");
  const solutionCards = document.querySelectorAll("#solutionsGrid .card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      solutionCards.forEach((card) => {
        if (filter === "all" || card.dataset.category === filter) {
          card.classList.remove("hidden");
        } else {
          card.classList.add("hidden");
        }
      });
    });
  });

  // EV Battery & Range Estimator
  const estVehicle = document.getElementById("estVehicle");
  const estVoltage = document.getElementById("estVoltage");
  const estCapacity = document.getElementById("estCapacity");
  const estCapacityLabel = document.getElementById("estCapacityLabel");
  const resKwh = document.getElementById("resKwh");
  const resRange = document.getElementById("resRange");
  const estQuoteBtn = document.getElementById("estQuoteBtn");

  const efficiencyPerKwh = {
    "2w": { min: 35, max: 45 },      // km per kWh for 2-wheeler
    "3w": { min: 18, max: 23 },      // km per kWh for e-rickshaw
    "loader": { min: 13, max: 18 },  // km per kWh for cargo e-loader
  };

  const updateEstimator = () => {
    if (!estVehicle || !estVoltage || !estCapacity) return;
    const vehicle = estVehicle.value;
    const voltage = Number(estVoltage.value);
    const ah = Number(estCapacity.value);

    estCapacityLabel.textContent = `${ah} Ah`;

    const kwh = (voltage * ah) / 1000;
    resKwh.textContent = `${kwh.toFixed(2)} kWh`;

    const eff = efficiencyPerKwh[vehicle] || efficiencyPerKwh["2w"];
    const minKm = Math.round(kwh * eff.min);
    const maxKm = Math.round(kwh * eff.max);
    resRange.textContent = `${minKm}–${maxKm} km`;
  };

  if (estVehicle && estVoltage && estCapacity) {
    [estVehicle, estVoltage, estCapacity].forEach((el) => {
      el.addEventListener("input", updateEstimator);
      el.addEventListener("change", updateEstimator);
    });
    updateEstimator();
  }

  // Pre-fill contact form from quote buttons or estimator
  const inquiryTopic = document.getElementById("inquiryTopic");
  const messageInput = document.getElementById("message");
  const contactSection = document.getElementById("contact");

  const scrollToContactWithTopic = (topic, extraMessage = "") => {
    if (inquiryTopic && topic) {
      const hasOption = Array.from(inquiryTopic.options).some(
        (opt) => opt.value === topic
      );
      if (hasOption) {
        inquiryTopic.value = topic;
      }
    }
    if (messageInput && extraMessage) {
      messageInput.value = extraMessage;
    }
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  document.querySelectorAll(".quote-trigger").forEach((trigger) => {
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      const topic = trigger.dataset.topic || "";
      scrollToContactWithTopic(topic);
    });
  });

  if (estQuoteBtn) {
    estQuoteBtn.addEventListener("click", () => {
      const vehicleText = estVehicle.options[estVehicle.selectedIndex].text;
      const voltage = estVoltage.value;
      const ah = estCapacity.value;
      const kwh = resKwh.textContent;
      const topicMap = {
        "2w": "New 2-Wheeler EV Battery Pack",
        "3w": "E-Rickshaw / 3-Wheeler Battery Pack",
        "loader": "Commercial / Fleet EV Battery Inquiry",
      };
      const topic = topicMap[estVehicle.value] || "Custom EV Battery Pack Build";
      const specMsg = `Looking for a ${voltage}V ${ah}Ah (${kwh}) battery pack for ${vehicleText}.`;
      scrollToContactWithTopic(topic, specMsg);
    });
  }

  // Contact form validation & WhatsApp dispatch
  const contactForm = document.getElementById("contactForm");
  const formFeedback = document.getElementById("formFeedback");

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      formFeedback.className = "form-feedback";
      formFeedback.textContent = "";

      const topic = inquiryTopic.value.trim();
      const name = document.getElementById("fullName").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const city = document.getElementById("city").value.trim();
      const msg = messageInput.value.trim();

      if (!topic) {
        formFeedback.classList.add("error");
        formFeedback.textContent = "Please select what you are contacting us for.";
        inquiryTopic.focus();
        return;
      }

      if (!name) {
        formFeedback.classList.add("error");
        formFeedback.textContent = "Please enter your name.";
        document.getElementById("fullName").focus();
        return;
      }

      const digitsOnly = phone.replace(/\D/g, "");
      if (digitsOnly.length < 10) {
        formFeedback.classList.add("error");
        formFeedback.textContent = "Please enter a valid 10-digit mobile number.";
        document.getElementById("phone").focus();
        return;
      }

      if (!city) {
        formFeedback.classList.add("error");
        formFeedback.textContent = "Please enter your city and state.";
        document.getElementById("city").focus();
        return;
      }

      const waText = [
        `*New Inquiry - Maan Battery Solutions*`,
        `*Contact For:* ${topic}`,
        `*Name:* ${name}`,
        `*Mobile:* ${phone}`,
        `*City/State:* ${city}`,
        msg ? `*Details:* ${msg}` : null,
      ]
        .filter(Boolean)
        .join("\n");

      const waUrl = `https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(waText)}`;
      formFeedback.classList.add("success");
      formFeedback.textContent =
        "Inquiry prepared! Opening WhatsApp to send your details to 9478678862...";

      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }
});
