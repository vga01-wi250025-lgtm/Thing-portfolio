/* LOADING SCREEN */

window.addEventListener("load", () => {
  setTimeout(() => {
    document.getElementById("loader").classList.add("hide");
    document.body.classList.remove("loading");
  }, 700);
});

document.getElementById("year").textContent = new Date().getFullYear();

/* MOBILE NAVIGATION */

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

menuBtn.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", isOpen);
  menuBtn.textContent = isOpen ? "×" : "☰";
});

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.textContent = "☰";
  });
});

/* HEADER SCROLL EFFECT + BACK TO TOP */

const header = document.getElementById("header");
const backTop = document.getElementById("backTop");

window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 30);
  backTop.classList.toggle("visible", window.scrollY > 500);
}, { passive: true });

backTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* TYPING ANIMATION */

const typingElement = document.getElementById("typing");

const typingWords = [
  "IT Student",
  "Programmer",
  "Web Designer",
  "Creative Learner"
];

let wordIndex = 0;
let charIndex = 0;
let deleting = false;

function typeEffect() {
  const currentWord = typingWords[wordIndex];

  typingElement.textContent = currentWord.substring(0, charIndex);

  let delay = deleting ? 45 : 90;

  if (!deleting && charIndex < currentWord.length) {
    charIndex++;
  } else if (!deleting && charIndex === currentWord.length) {
    deleting = true;
    delay = 1300;
  } else if (deleting && charIndex > 0) {
    charIndex--;
  } else {
    deleting = false;
    wordIndex = (wordIndex + 1) % typingWords.length;
    delay = 350;
  }

  setTimeout(typeEffect, delay);
}

typeEffect();

/* SCROLL REVEAL */

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
      observer.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: "0px 0px -30px 0px"
});

document.querySelectorAll(
  ".reveal, .reveal-left, .reveal-right"
).forEach(element => revealObserver.observe(element));

/* COUNTER ANIMATION */

function animateCounter(element) {
  const target = Number(element.dataset.target);
  const duration = 1300;
  const startTime = performance.now();

  function update(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 4);

    element.textContent = Math.floor(eased * target);

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.8 });

document.querySelectorAll(".count").forEach(counter => {
  counterObserver.observe(counter);
});

/* PARTICLE BACKGROUND */

const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

let particles = [];
let mouse = { x: -1000, y: -1000 };
let canvasWidth = 0;
let canvasHeight = 0;
let animationFrame = null;

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvasWidth = window.innerWidth;
  canvasHeight = window.innerHeight;

  canvas.width = canvasWidth * dpr;
  canvas.height = canvasHeight * dpr;

  canvas.style.width = canvasWidth + "px";
  canvas.style.height = canvasHeight + "px";

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = Math.min(
    65,
    Math.floor((canvasWidth * canvasHeight) / 18000)
  );

  particles = Array.from({ length: count }, () => ({
    x: Math.random() * canvasWidth,
    y: Math.random() * canvasHeight,
    radius: Math.random() * 1.7 + .5,
    vx: (Math.random() - .5) * .35,
    vy: (Math.random() - .5) * .35,
    alpha: Math.random() * .5 + .15
  }));

  if (reducedMotion) drawParticles(true);
}

function drawParticles(staticMode = false) {
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  particles.forEach((p, i) => {
    if (!staticMode) {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > canvasWidth) p.vx *= -1;
      if (p.y < 0 || p.y > canvasHeight) p.vy *= -1;
    }

    const dx = p.x - mouse.x;
    const dy = p.y - mouse.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 120 && !staticMode) {
      p.x += dx / distance * .35;
      p.y += dy / distance * .35;
    }

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(66,245,255,${p.alpha})`;
    ctx.fill();

    for (let j = i + 1; j < particles.length; j++) {
      const q = particles[j];
      const ddx = p.x - q.x;
      const ddy = p.y - q.y;
      const d = Math.sqrt(ddx * ddx + ddy * ddy);

      if (d < 105) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = `rgba(66,245,255,${(1 - d / 105) * .12})`;
        ctx.lineWidth = .7;
        ctx.stroke();
      }
    }
  });

  if (!staticMode) {
    animationFrame = requestAnimationFrame(drawParticles);
  }
}

window.addEventListener("resize", () => {
  if (animationFrame) cancelAnimationFrame(animationFrame);
  resizeCanvas();
  if (!reducedMotion) drawParticles();
});

window.addEventListener("mousemove", event => {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
}, { passive: true });

window.addEventListener("mouseout", event => {
  if (!event.relatedTarget) {
    mouse.x = -1000;
    mouse.y = -1000;
  }
});

resizeCanvas();

if (!reducedMotion) {
  drawParticles();
}

/* PROJECT FILTERS */

const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    filterButtons.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");

    const filter = button.dataset.filter;

    projectCards.forEach(card => {
      const matches =
        filter === "all" || card.dataset.category === filter;

      card.classList.toggle("filtered-out", !matches);
    });
  });
});

/* PROJECT DETAILS MODAL */

const modal = document.getElementById("projectModal");
const modalClose = document.getElementById("modalClose");
const snakeGamePanel = document.getElementById("snakeGame");
const snakeCanvas = document.getElementById("snakeCanvas");
const snakeContext = snakeCanvas.getContext("2d");
const snakeScore = document.getElementById("snakeScore");
const snakeStatus = document.getElementById("snakeStatus");
const snakeStart = document.getElementById("snakeStart");
const snakePause = document.getElementById("snakePause");
const snakeRestart = document.getElementById("snakeRestart");
const snakeCell = 24;
const snakeCells = snakeCanvas.width / snakeCell;
let snake = [];
let snakeFood = { x: 0, y: 0 };
let snakeDirection = { x: 1, y: 0 };
let nextSnakeDirection = { x: 1, y: 0 };
let snakePoints = 0;
let snakeTimer = null;
let snakeRunning = false;
let snakeFinished = false;
let lastFocusedElement = null;

function drawSnakeGame() {
  snakeContext.fillStyle = "#071018";
  snakeContext.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);

  snakeContext.strokeStyle = "rgba(66, 245, 255, .07)";
  snakeContext.lineWidth = 1;
  for (let position = 0; position <= snakeCanvas.width; position += snakeCell) {
    snakeContext.beginPath();
    snakeContext.moveTo(position, 0);
    snakeContext.lineTo(position, snakeCanvas.height);
    snakeContext.stroke();
    snakeContext.beginPath();
    snakeContext.moveTo(0, position);
    snakeContext.lineTo(snakeCanvas.width, position);
    snakeContext.stroke();
  }

  snakeContext.fillStyle = "#ff6b68";
  snakeContext.beginPath();
  snakeContext.arc(
    snakeFood.x * snakeCell + snakeCell / 2,
    snakeFood.y * snakeCell + snakeCell / 2,
    snakeCell * .34,
    0,
    Math.PI * 2
  );
  snakeContext.fill();

  snake.forEach((segment, index) => {
    snakeContext.fillStyle = index === 0 ? "#c7ff72" : "#55d98b";
    snakeContext.fillRect(
      segment.x * snakeCell + 2,
      segment.y * snakeCell + 2,
      snakeCell - 4,
      snakeCell - 4
    );
  });
}

function spawnSnakeFood() {
  const openCells = [];
  for (let y = 0; y < snakeCells; y++) {
    for (let x = 0; x < snakeCells; x++) {
      if (!snake.some(segment => segment.x === x && segment.y === y)) {
        openCells.push({ x, y });
      }
    }
  }

  if (openCells.length === 0) return false;
  snakeFood = openCells[Math.floor(Math.random() * openCells.length)];
  return true;
}

function resetSnakeGame() {
  clearInterval(snakeTimer);
  snakeTimer = null;
  snakeRunning = false;
  snakeFinished = false;
  snakePoints = 0;
  snakeDirection = { x: 1, y: 0 };
  nextSnakeDirection = { x: 1, y: 0 };
  snake = [
    { x: 9, y: 10 },
    { x: 8, y: 10 },
    { x: 7, y: 10 }
  ];
  spawnSnakeFood();
  snakeScore.textContent = snakePoints;
  snakeStatus.textContent = "READY";
  snakeStart.disabled = false;
  snakePause.disabled = true;
  drawSnakeGame();
}

function finishSnakeGame(message) {
  clearInterval(snakeTimer);
  snakeTimer = null;
  snakeRunning = false;
  snakeFinished = true;
  snakeStatus.textContent = message;
  snakeStart.disabled = false;
  snakePause.disabled = true;
}

function moveSnake() {
  snakeDirection = nextSnakeDirection;
  const head = {
    x: snake[0].x + snakeDirection.x,
    y: snake[0].y + snakeDirection.y
  };
  const eating = head.x === snakeFood.x && head.y === snakeFood.y;
  const body = eating ? snake : snake.slice(0, -1);
  const hitWall = head.x < 0 || head.y < 0 || head.x >= snakeCells || head.y >= snakeCells;
  const hitBody = body.some(segment => segment.x === head.x && segment.y === head.y);

  if (hitWall || hitBody) {
    finishSnakeGame("GAME OVER");
    return;
  }

  snake.unshift(head);
  if (eating) {
    snakePoints++;
    snakeScore.textContent = snakePoints;
    if (!spawnSnakeFood()) {
      drawSnakeGame();
      finishSnakeGame("BOARD CLEARED");
      return;
    }
  } else {
    snake.pop();
  }

  drawSnakeGame();
}

function startSnakeGame() {
  if (snakeRunning) return;
  if (snakeFinished) resetSnakeGame();
  snakeRunning = true;
  snakeStatus.textContent = "PLAYING";
  snakeStart.disabled = true;
  snakePause.disabled = false;
  snakeTimer = setInterval(moveSnake, 125);
}

function pauseSnakeGame() {
  if (!snakeRunning) return;
  clearInterval(snakeTimer);
  snakeTimer = null;
  snakeRunning = false;
  snakeStatus.textContent = "PAUSED";
  snakeStart.disabled = false;
  snakePause.disabled = true;
}

function changeSnakeDirection(direction) {
  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };
  const next = directions[direction];
  if (!next) return;
  if (next.x === -nextSnakeDirection.x && next.y === -nextSnakeDirection.y) return;
  nextSnakeDirection = next;
}

snakeStart.addEventListener("click", startSnakeGame);
snakePause.addEventListener("click", pauseSnakeGame);
snakeRestart.addEventListener("click", () => {
  resetSnakeGame();
  startSnakeGame();
});

document.querySelectorAll("[data-snake-direction]").forEach(button => {
  button.addEventListener("click", () => {
    changeSnakeDirection(button.dataset.snakeDirection);
  });
});

document.addEventListener("keydown", event => {
  if (!modal.classList.contains("open") || snakeGamePanel.hidden) return;
  const directions = {
    ArrowUp: "up", w: "up", W: "up",
    ArrowDown: "down", s: "down", S: "down",
    ArrowLeft: "left", a: "left", A: "left",
    ArrowRight: "right", d: "right", D: "right"
  };
  const direction = directions[event.key];
  if (direction) {
    event.preventDefault();
    changeSnakeDirection(direction);
  }
});

resetSnakeGame();

document.querySelectorAll(".open-project").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();

    const card = link.closest(".project-card");

    lastFocusedElement = link;

    document.getElementById("modalEmoji").textContent =
      card.dataset.emoji;

    document.getElementById("modalTitle").textContent =
      card.dataset.title;

    document.getElementById("modalDescription").textContent =
      card.dataset.description;

    document.getElementById("modalTech").textContent =
      card.dataset.tech;

    snakeGamePanel.hidden = card.dataset.game !== "snake";
    if (card.dataset.game === "snake") {
      resetSnakeGame();
    } else {
      pauseSnakeGame();
    }

    modal.classList.add("open");
    document.body.style.overflow = "hidden";
    modalClose.focus();
  });
});

function closeModal() {
  pauseSnakeGame();
  modal.classList.remove("open");
  document.body.style.overflow = "";

  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}

modalClose.addEventListener("click", closeModal);

modal.addEventListener("click", event => {
  if (event.target === modal) closeModal();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && modal.classList.contains("open")) {
    closeModal();
  }
});

/* HERO 3D TILT EFFECT */

const codeWindow = document.getElementById("codeWindow");

if (codeWindow && !reducedMotion) {
  codeWindow.addEventListener("mousemove", event => {
    if (window.innerWidth <= 700) return;

    const rect = codeWindow.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    const rotateY = (x - .5) * 10;
    const rotateX = (.5 - y) * 10;

    codeWindow.style.transform =
      `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
  });

  codeWindow.addEventListener("mouseleave", () => {
    codeWindow.style.transform = "";
  });
}

/* ACTIVE NAV LINK */

const sections = document.querySelectorAll("main section[id]");
const navAnchors = document.querySelectorAll(".nav-links a[href^='#']");

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navAnchors.forEach(anchor => {
        anchor.classList.toggle(
          "active",
          anchor.getAttribute("href") === "#" + entry.target.id
        );
      });
    }
  });
}, {
  rootMargin: "-30% 0px -60% 0px"
});

sections.forEach(section => sectionObserver.observe(section));

/* CONTACT FORM: SEND THROUGH PHP */

const contactForm = document.getElementById("contactForm");
const formMessage = document.getElementById("formMessage");

contactForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!contactForm.reportValidity()) return;

  const submitButton = contactForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = "送信中...";
  formMessage.textContent = "";

  try {
    const response = await fetch("mail.php", {
      method: "POST",
      body: new FormData(contactForm),
      headers: {
        "Accept": "application/json"
      }
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "メールを送信できませんでした。");
    }

    formMessage.textContent = "メッセージを送信しました。ありがとうございます。";
    contactForm.reset();
  } catch (error) {
    formMessage.textContent =
      "送信に失敗しました。しばらくしてから再度お試しください。";
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "SEND MESSAGE ↗";
  }
});
