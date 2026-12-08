/* =========================================================
   BPAT — shared static app logic
   ========================================================= */

const QUESTIONS = [
  { text: "Some of my friends think I am a hothead.", sub: "ANG", reverse: false },
  { text: "If I have to resort to violence to protect my rights, I will.", sub: "PA", reverse: false },
  { text: "When people are especially nice to me, I wonder what they want.", sub: "HOS", reverse: false },
  { text: "I tell my friends openly when I disagree with them.", sub: "VA", reverse: false },
  { text: "I have become so mad that I have broken things.", sub: "PA", reverse: false },
  { text: "I can’t help getting into arguments when people disagree with me.", sub: "VA", reverse: false },
  { text: "I wonder why sometimes I feel so bitter about things.", sub: "HOS", reverse: false },
  { text: "Once in a while, I can’t control the urge to strike another person.", sub: "PA", reverse: false },
  { text: "I am an even-tempered person.", sub: "ANG", reverse: true },
  { text: "I am suspicious of overly friendly strangers.", sub: "HOS", reverse: false },
  { text: "I have threatened people I know.", sub: "PA", reverse: false },
  { text: "I flare up quickly but get over it quickly.", sub: "ANG", reverse: false },
  { text: "Given enough provocation, I may hit another person.", sub: "PA", reverse: false },
  { text: "When people annoy me, I may tell them what I think of them.", sub: "VA", reverse: false },
  { text: "I am sometimes eaten up with jealousy.", sub: "HOS", reverse: false },
  { text: "I can think of no good reason for ever hitting a person.", sub: "PA", reverse: true },
  { text: "At times I feel I have gotten a raw deal out of life.", sub: "HOS", reverse: false },
  { text: "I have trouble controlling my temper.", sub: "ANG", reverse: false },
  { text: "When frustrated, I let my irritation show.", sub: "ANG", reverse: false },
  { text: "I sometimes feel that people are laughing at me behind my back.", sub: "HOS", reverse: false },
  { text: "I often find myself disagreeing with people.", sub: "VA", reverse: false },
  { text: "If somebody hits me, I hit back.", sub: "PA", reverse: false },
  { text: "I sometimes feel like a powder keg ready to explode.", sub: "ANG", reverse: false },
  { text: "Other people always seem to get the breaks.", sub: "HOS", reverse: false },
  { text: "There are people who pushed me so far that we came to blows.", sub: "PA", reverse: false },
  { text: "I know that “friends” talk about me behind my back.", sub: "HOS", reverse: false },
  { text: "My friends say that I’m somewhat argumentative.", sub: "VA", reverse: false },
  { text: "Sometimes I fly off the handle for no good reason.", sub: "ANG", reverse: false },
  { text: "I get into fights a little more than the average person.", sub: "PA", reverse: false }
];

const SUB_META = {
  PA: { label: "Physical aggression", color: "var(--orange)" },
  VA: { label: "Verbal aggression", color: "var(--green)" },
  ANG: { label: "Anger", color: "var(--pink)" },
  HOS: { label: "Hostility", color: "var(--blue)" }
};

const SUB_COUNTS = { PA: 9, VA: 5, ANG: 7, HOS: 8 };
const OPTION_LABELS = [
  "Not like me",
  "A little like me",
  "Neutral",
  "Quite like me",
  "Very like me"
];

/* ---------- Index modals ---------- */
function initIndex() {
  const triggers = document.querySelectorAll("[data-modal]");
  if (!triggers.length) return;

  const closeModal = (modal) => {
    if (!modal) return;
    modal.hidden = true;
  };

  const openModal = (id) => {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.hidden = false;
  };

  triggers.forEach((button) => {
    button.addEventListener("click", () => openModal(button.dataset.modal));
  });

  document.querySelectorAll(".modal").forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (event.target === modal || event.target.closest(".modal-close")) {
        closeModal(modal);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      document.querySelectorAll(".modal:not([hidden])").forEach(closeModal);
    }
  });
}

/* ---------- Questionnaire ---------- */
function initQuiz() {
  const card = document.getElementById("questionCard");
  if (!card) return;

  const progressText = document.getElementById("progressText");
  const progressFill = document.getElementById("progressFill");
  const progressTrack = document.getElementById("progressTrack");

  const answers = Array(QUESTIONS.length).fill(null);
  let current = 0;
  let locked = false;

  function band(avg) {
    if (avg < 2) return "L";
    if (avg < 3.5) return "M";
    return "H";
  }

  function computeResult(values) {
    const sums = { PA: 0, VA: 0, ANG: 0, HOS: 0 };
    let total = 0;

    values.forEach((raw, index) => {
      const question = QUESTIONS[index];
      const score = question.reverse ? 6 - raw : raw;
      sums[question.sub] += score;
      total += score;
    });

    const averages = {};
    Object.keys(sums).forEach((key) => {
      averages[key] = sums[key] / SUB_COUNTS[key];
    });

    const levels = {
      PA: band(averages.PA),
      VA: band(averages.VA),
      ANG: band(averages.ANG),
      HOS: band(averages.HOS)
    };

    const overallAverage = total / QUESTIONS.length;
    const code = `${levels.PA}${levels.VA}${levels.ANG}${levels.HOS}${band(overallAverage)}`;

    return {
      code,
      sums,
      averages,
      levels,
      total,
      overallAverage
    };
  }

  function updateProgress() {
    const answered = current;
    const percentage = (answered / QUESTIONS.length) * 100;

    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `Question ${String(current + 1).padStart(2, "0")} / ${QUESTIONS.length}`;

    if (progressTrack) {
      progressTrack.setAttribute("aria-valuenow", String(answered));
    }
  }

  function paintQuestion() {
    const question = QUESTIONS[current];
    const selectedValue = answers[current];

    card.style.setProperty("--accent", SUB_META[question.sub].color);

    card.innerHTML = `
      <div class="q-top">
        <span class="q-count">Question ${String(current + 1).padStart(2, "0")}</span>
        <span>BPAQ · 29 items</span>
      </div>

      <div class="q-body">
        <h2 class="q-text">${question.text}</h2>
      </div>

      <div class="q-options" role="group" aria-label="Choose how much this describes you">
        ${[1, 2, 3, 4, 5]
          .map((value) => {
            const selected = selectedValue === value;
            return `
              <button
                class="option ${selected ? "is-selected" : ""}"
                type="button"
                data-value="${value}"
                aria-pressed="${selected}"
              >
                <span class="option-num">${value}</span>
                <span class="option-label">${OPTION_LABELS[value - 1]}</span>
              </button>
            `;
          })
          .join("")}
      </div>

      <div class="q-footer">
        <button class="ghost-btn" id="prevBtn" type="button" ${current === 0 ? "disabled" : ""}>
          &larr; Previous
        </button>
        <span class="key-hint">Use keys 1–5</span>
      </div>
    `;

    card.querySelectorAll(".option").forEach((option) => {
      option.addEventListener("click", () => selectOption(Number(option.dataset.value)));
    });

    const prevButton = card.querySelector("#prevBtn");
    if (prevButton) {
      prevButton.addEventListener("click", () => {
        if (!locked && current > 0) transitionTo(current - 1);
      });
    }

    updateProgress();
  }

  function transitionTo(index) {
    if (index < 0 || index >= QUESTIONS.length) return;

    locked = true;
    card.classList.add("is-out");

    window.setTimeout(() => {
      current = index;
      paintQuestion();

      card.classList.remove("is-out");
      card.classList.add("is-in");

      requestAnimationFrame(() => {
        card.classList.remove("is-in");
        locked = false;
      });
    }, 190);
  }

  function selectOption(value) {
    if (locked) return;

    answers[current] = value;

    card.querySelectorAll(".option").forEach((option) => {
      const isSelected = Number(option.dataset.value) === value;
      option.classList.toggle("is-selected", isSelected);
      option.setAttribute("aria-pressed", String(isSelected));
    });

    locked = true;

    window.setTimeout(() => {
      if (current < QUESTIONS.length - 1) {
        transitionTo(current + 1);
      } else {
        finishQuiz();
      }
    }, 240);
  }

  function finishQuiz() {
    const result = computeResult(answers);

    try {
      sessionStorage.setItem("bpaqResult", JSON.stringify(result));
    } catch (error) {
      /* Storage can be unavailable in private modes. The code still works. */
    }

    progressFill.style.width = "100%";
    progressText.textContent = "Scoring your responses";

    card.classList.add("is-out");

    window.setTimeout(() => {
      card.innerHTML = `
        <div class="complete-card">
          <p class="eyebrow">All done</p>
          <h2>Scoring your responses…</h2>
          <p>Your five-letter result code is being prepared. No answers leave this browser.</p>
        </div>
      `;
      card.classList.remove("is-out");
      card.classList.add("is-in");

      requestAnimationFrame(() => {
        card.classList.remove("is-in");
        window.setTimeout(() => {
          window.location.href = `results.html?code=${encodeURIComponent(result.code)}`;
        }, 700);
      });
    }, 220);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key >= "1" && event.key <= "5") {
      selectOption(Number(event.key));
    }

    if (event.key === "ArrowLeft" && current > 0 && !locked) {
      transitionTo(current - 1);
    }
  });

  paintQuestion();
}

/* ---------- Results ---------- */
function initResults() {
  const codePanel = document.getElementById("codePanel");
  const resultView = document.getElementById("resultView");
  const form = document.getElementById("codeForm");
  const input = document.getElementById("codeInput");
  const error = document.getElementById("codeError");

  if (!codePanel || !resultView || !form || !input) return;

  const codeValue = document.getElementById("codeValue");
  const resultTitle = document.getElementById("resultTitle");
  const resultSummary = document.getElementById("resultSummary");
  const scoreNote = document.getElementById("scoreNote");
  const traitsGrid = document.getElementById("traitsGrid");
  const copyButton = document.getElementById("copyCode");

  const LEVEL_LABEL = { L: "Low", M: "Moderate", H: "High" };
  const TRAIT_NAMES = {
    PA: "Physical aggression",
    VA: "Verbal aggression",
    ANG: "Anger",
    HOS: "Hostility"
  };
  const TRAIT_ORDER = ["PA", "VA", "ANG", "HOS"];

  const RESULT_TITLES = {
    L: "Steady and low-key",
    M: "Assertive, with some heat",
    H: "Hot-running and quick to react"
  };

  const OVERALL_TEXT = {
    L: "Your overall aggression profile is low. You tend to handle friction without much force, verbal heat, anger, or suspicion.",
    M: "Your overall profile is moderate. You can be assertive and direct, but aggression is not usually your first language.",
    H: "Your overall profile is high. Aggression may show up across more than one area — body, words, temper, or trust."
  };

  const TRAIT_TEXT = {
    PA: {
      L: "You rarely turn to physical force. When conflict happens, you tend to step back rather than escalate.",
      M: "You can hold your ground physically if pushed, but it is not your default response.",
      H: "Physical confrontation is on your radar. You may be quicker to use force or feel your body tense for a fight."
    },
    VA: {
      L: "You tend to keep disagreements cool and choose your words carefully.",
      M: "You speak up when needed and can be direct without making it a fight.",
      H: "You argue your point forcefully. Others may experience your style as sharp or combative."
    },
    ANG: {
      L: "You stay even-keeled and recover quickly from irritation.",
      M: "You feel anger like most people, and usually find a way to manage it.",
      H: "Anger arrives fast and loud. You may feel a short fuse or struggle to cool down."
    },
    HOS: {
      L: "You generally trust others and do not read hostile intent into neutral situations.",
      M: "You are cautious in some social situations, but not chronically mistrustful.",
      H: "You may expect the worst from people. Resentment or suspicion can color your interactions."
    }
  };

  function safeStoredResult() {
    try {
      const raw = sessionStorage.getItem("bpaqResult");
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function renderResult(code) {
    const levels = {
      PA: code[0],
      VA: code[1],
      ANG: code[2],
      HOS: code[3]
    };
    const overallLevel = code[4];

    codeValue.textContent = code;
    resultTitle.textContent = RESULT_TITLES[overallLevel];
    resultSummary.textContent = OVERALL_TEXT[overallLevel];

    const stored = safeStoredResult();

    if (stored && stored.code === code && stored.sums) {
      scoreNote.textContent = `Exact scores: Physical ${stored.sums.PA}/45 · Verbal ${stored.sums.VA}/25 · Anger ${stored.sums.ANG}/35 · Hostility ${stored.sums.HOS}/40 · Total ${stored.total}/145.`;
    } else {
      scoreNote.textContent = "Restored from your code. Exact scores are not stored on this device.";
    }

    traitsGrid.innerHTML = TRAIT_ORDER.map((trait) => {
      const level = levels[trait];
      const percent = level === "L" ? 26 : level === "M" ? 62 : 94;
      const className = `trait-${trait.toLowerCase()}`;

      return `
        <article class="trait-card ${className}">
          <div class="trait-top">
            <span>${TRAIT_NAMES[trait]}</span>
            <strong>${LEVEL_LABEL[level]}</strong>
          </div>
          <div class="meter" aria-hidden="true">
            <span style="--value: ${percent}%"></span>
          </div>
          <p>${TRAIT_TEXT[trait][level]}</p>
        </article>
      `;
    }).join("");

    codePanel.hidden = true;
    resultView.hidden = false;
    error.textContent = "";
  }

  function showCodeError(message) {
    error.textContent = message;
    input.focus();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const code = input.value.trim().toUpperCase();

    if (!/^[LMH]{5}$/.test(code)) {
      showCodeError("That code is not valid. Use five letters, each L, M, or H.");
      return;
    }

    window.location.href = `results.html?code=${encodeURIComponent(code)}`;
  });

  input.addEventListener("input", () => {
    input.value = input.value
      .replace(/[^lmhLMH]/g, "")
      .toUpperCase()
      .slice(0, 5);
    error.textContent = "";
  });

  copyButton.addEventListener("click", async () => {
    const code = codeValue.textContent || "";

    try {
      await navigator.clipboard.writeText(code);
      copyButton.textContent = "Copied";
      window.setTimeout(() => {
        copyButton.textContent = "Copy";
      }, 1400);
    } catch (error) {
      copyButton.textContent = "Select it";
    }
  });

  const params = new URLSearchParams(window.location.search);
  const codeFromUrl = params.get("code");

  if (codeFromUrl) {
    const code = codeFromUrl.trim().toUpperCase();

    if (/^[LMH]{5}$/.test(code)) {
      renderResult(code);
    } else {
      showCodeError("That code is not valid. Use five letters, each L, M, or H.");
    }
  }
}

/* ---------- Boot ---------- */
document.addEventListener("DOMContentLoaded", () => {
  initIndex();
  initQuiz();
  initResults();
});