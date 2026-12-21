document.addEventListener("DOMContentLoaded", () => {
  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile nav toggle
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Lesson Category Filter
  const filterBtns = document.querySelectorAll(".filter-btn");
  const lessonCards = document.querySelectorAll("#lessonsGrid .card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      lessonCards.forEach((card) => {
        card.classList.toggle("hidden", filter !== "all" && card.dataset.category !== filter);
      });
    });
  });

  // Orbital Velocity & Escape Simulator
  const BODIES = {
    earth: { gm: 398600.4, radius: 6371 },
    moon: { gm: 4902.8, radius: 1737.4 },
    mars: { gm: 42828.3, radius: 3389.5 },
  };

  const simBody = document.getElementById("simBody");
  const simAlt = document.getElementById("simAlt");
  const simAltLabel = document.getElementById("simAltLabel");
  const resVel = document.getElementById("resVel");
  const resPeriod = document.getElementById("resPeriod");
  const resEscape = document.getElementById("resEscape");

  const updateSimulator = () => {
    if (!simBody || !simAlt) return;
    const body = BODIES[simBody.value] || BODIES.earth;
    const alt = Number(simAlt.value);
    simAltLabel.textContent = `${alt.toLocaleString()} km`;

    const r = body.radius + alt;
    const vOrbital = Math.sqrt(body.gm / r);
    const vEscape = Math.sqrt(2) * vOrbital;
    const periodMin = (2 * Math.PI * r) / vOrbital / 60;

    resVel.textContent = `${vOrbital.toFixed(2)} km/s`;
    resEscape.textContent = `${vEscape.toFixed(2)} km/s`;
    resPeriod.textContent = periodMin >= 120
      ? `${(periodMin / 60).toFixed(1)} hrs`
      : `${periodMin.toFixed(1)} min`;
  };

  if (simBody && simAlt) {
    simBody.addEventListener("change", updateSimulator);
    simAlt.addEventListener("input", updateSimulator);
    updateSimulator();
  }

  // Interactive Quiz
  const QUIZ = [
    {
      q: "Which law of motion explains how rocket propulsion works in space?",
      options: ["Newton's First Law", "Newton's Third Law", "Kepler's Second Law", "Ohm's Law"],
      answer: 1,
      explain: "Rockets push exhaust backward, and by Newton's Third Law, the exhaust pushes the rocket forward.",
    },
    {
      q: "At what approximate altitude do Geostationary (GEO) satellites orbit Earth?",
      options: ["400 km", "2,000 km", "20,200 km", "35,786 km"],
      answer: 3,
      explain: "At 35,786 km, a satellite's orbital period matches Earth's 24-hour rotation.",
    },
    {
      q: "Why are space telescopes like James Webb placed at Lagrange Point L2?",
      options: ["Stronger gravity", "Minimal atmospheric blur & stable thermal environment", "Closer to the Moon", "Faster radio signals"],
      answer: 1,
      explain: "L2 keeps the telescope away from Earth's atmosphere and heat, ideal for infrared observations.",
    },
    {
      q: "What happens to orbital velocity as a satellite moves to a higher altitude?",
      options: ["It increases", "It decreases", "It stays the same", "It becomes zero"],
      answer: 1,
      explain: "Gravity weakens with distance, so less forward speed is needed to stay in orbit.",
    },
    {
      q: "Why do Mars rovers rely on onboard AI for driving?",
      options: ["Mars has no sunlight", "Radio signals take minutes to travel between Earth and Mars", "Rovers cannot carry cameras", "GPS satellites orbit Mars"],
      answer: 1,
      explain: "Light-speed communication delays make real-time remote driving from Earth impossible.",
    },
  ];

  let currentQ = 0;
  let score = 0;
  let answered = false;

  const qNum = document.getElementById("qNum");
  const qTotal = document.getElementById("qTotal");
  const qText = document.getElementById("qText");
  const qOptions = document.getElementById("qOptions");
  const qFeedback = document.getElementById("qFeedback");
  const nextQBtn = document.getElementById("nextQBtn");

  const loadQuestion = () => {
    answered = false;
    nextQBtn.style.display = "none";
    qFeedback.textContent = "";

    if (currentQ >= QUIZ.length) {
      qText.textContent = `Quiz Complete! You scored ${score} out of ${QUIZ.length}.`;
      qOptions.innerHTML = "";
      nextQBtn.textContent = "Restart Quiz";
      nextQBtn.style.display = "inline-flex";
      return;
    }

    const item = QUIZ[currentQ];
    qNum.textContent = currentQ + 1;
    qTotal.textContent = QUIZ.length;
    qText.textContent = item.q;
    nextQBtn.textContent = currentQ === QUIZ.length - 1 ? "See Results" : "Next Question";

    qOptions.innerHTML = item.options
      .map((opt, idx) => `<button type="button" class="quiz-opt" data-idx="${idx}">${opt}</button>`)
      .join("");

    document.querySelectorAll(".quiz-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        const chosen = Number(btn.dataset.idx);
        const allBtns = document.querySelectorAll(".quiz-opt");
        allBtns[item.answer].classList.add("correct");
        if (chosen === item.answer) {
          score++;
          qFeedback.textContent = `Correct! ${item.explain}`;
        } else {
          btn.classList.add("wrong");
          qFeedback.textContent = `Not quite. ${item.explain}`;
        }
        nextQBtn.style.display = "inline-flex";
      });
    });
  };

  if (nextQBtn) {
    nextQBtn.addEventListener("click", () => {
      if (currentQ >= QUIZ.length) {
        currentQ = 0;
        score = 0;
      } else {
        currentQ++;
      }
      loadQuestion();
    });
    loadQuestion();
  }
});
