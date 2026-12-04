// ===== JDC Tecnologia em Bordados - App JS =====

// Mobile Menu
const menuToggle = document.getElementById("menu-toggle");
const nav = document.getElementById("nav");

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    nav.classList.toggle("active");
    const icon = menuToggle.querySelector("i");
    if (nav.classList.contains("active")) {
      icon.classList.remove("fa-bars");
      icon.classList.add("fa-times");
    } else {
      icon.classList.remove("fa-times");
      icon.classList.add("fa-bars");
    }
  });

  nav.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("active");
      const icon = menuToggle.querySelector("i");
      icon.classList.remove("fa-times");
      icon.classList.add("fa-bars");
    });
  });
}

// Header scroll effect
const header = document.getElementById("header");
if (header) {
  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      header.style.background = "rgba(10, 31, 77, 0.98)";
      header.style.boxShadow = "0 4px 30px rgba(0,0,0,0.25)";
    } else {
      header.style.background = "rgba(10, 31, 77, 0.95)";
      header.style.boxShadow = "0 2px 20px rgba(0,0,0,0.15)";
    }
  });
}

// ===== PWA para todos (visitante, cliente e gestor) =====
// Igual IBN / Compre Diamantino: qualquer pessoa pode instalar o app
function enablePwaForEveryone() {
  var session = null;
  try {
    if (typeof getSession === "function") session = getSession();
  } catch (e) {}

  // Manifest
  var link = document.querySelector('link[rel="manifest"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "manifest";
    document.head.appendChild(link);
  }
  // Gestor logado usa manifest do gestor; demais usam o público
  link.href = session && session.role === "gestor" ? "manifest-gestor.json" : "manifest.json";

  // Service Worker
  if ("serviceWorker" in navigator) {
    var swFile = session && session.role === "gestor" ? "sw-gestor.js" : "sw.js";
    navigator.serviceWorker.register(swFile).catch(function () {});
  }

  // Banner de instalação (auth.js)
  if (typeof schedulePwaInstallBanner === "function") {
    schedulePwaInstallBanner();
  }
}

window.addEventListener("load", function () {
  setTimeout(enablePwaForEveryone, 150);
  setTimeout(enablePwaForEveryone, 1200);
});

// ===== Hero slideshow =====
// - Fotos base do site (Wilcom, Embird, PE-DESIGN, logo)
// - + automaticamente qualquer software com imagem_url / foto_url no Supabase
// - Sem lazy (lazy travava o slide no celular)
// - Timer robusto: reinicia ao voltar na aba
(function initHeroSlider() {
  const root = document.getElementById("hero-slider");
  if (!root) return;

  const INTERVAL_MS = 5000;
  const dotsBox = document.getElementById("hero-slider-dots");

  // Prioridade: 1) programas postados (DB), 2) ícones dos 4 softwares + JDC, 3) imagens do tira-dúvidas
  // Limite máximo de slides no carrossel
  const MAX_SLIDES = 15;

  const SLIDES_BASE = [
    { src: "wilcom-e4.jpg", caption: "Wilcom e4" },
    { src: "wilcom-e2.jpg", caption: "Wilcom e2" },
    { src: "embird.jpg", caption: "Embird" },
    { src: "pedesign.jpg", caption: "PE-DESIGN" },
    { src: "icon-192.png", caption: "Softwares JDC", logo: true }
  ];

  let slidesData = SLIDES_BASE.slice();
  let index = 0;
  let timer = null;

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderSlides() {
    root.querySelectorAll(".hero-slide").forEach((el) => el.remove());

    slidesData.forEach((item, i) => {
      const div = document.createElement("div");
      div.className = "hero-slide" + (i === 0 ? " active" : "");
      const logoClass = item.logo ? ' class="hero-slide-logo"' : "";
      // Sem loading="lazy": no celular a próxima foto não carregava e o slide parecia travado
      div.innerHTML =
        '<img src="' + escapeHtml(item.src) + '" alt="' + escapeHtml(item.caption || "Software") +
        '" width="360" height="220" decoding="async"' + logoClass + ">" +
        '<span class="hero-slide-caption">' + escapeHtml(item.caption || "") + "</span>";
      root.insertBefore(div, dotsBox || null);
    });

    if (dotsBox) {
      dotsBox.innerHTML = "";
      slidesData.forEach((_, i) => {
        const d = document.createElement("span");
        if (i === 0) d.classList.add("active");
        d.addEventListener("click", function () {
          goTo(i);
          start();
        });
        dotsBox.appendChild(d);
      });
    }
    index = 0;
  }

  function goTo(n) {
    const slides = root.querySelectorAll(".hero-slide");
    if (!slides.length) return;
    if (slides[index]) slides[index].classList.remove("active");
    index = ((n % slides.length) + slides.length) % slides.length;
    slides[index].classList.add("active");
    if (dotsBox) {
      dotsBox.querySelectorAll("span").forEach((d, i) => {
        d.classList.toggle("active", i === index);
      });
    }
  }

  function start() {
    stop();
    if (slidesData.length < 2) return;
    try {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    } catch (e) {}
    timer = setInterval(function () {
      goTo(index + 1);
    }, INTERVAL_MS);
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });

  // Toque no slide também avança (melhor no celular)
  root.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest(".hero-slider-dots")) return;
    goTo(index + 1);
    start();
  });

  async function carregarFotosSoftwares() {
    try {
      if (typeof initSupabase === "function") initSupabase();
      const client =
        (typeof getSupabase === "function" && getSupabase()) ||
        window.jdcSb ||
        window.supabaseClient ||
        null;
      if (!client || !client.from) return;

      const seen = new Set();
      const programas = []; // prioridade 1: programas postados
      const faqImgs = [];   // prioridade 3: imagens do tira-dúvidas

      // 1) Softwares ativos com imagem
      const { data, error } = await client
        .from("softwares")
        .select("nome, imagem_url, foto_url, ativo")
        .order("nome");

      if (!error && data) {
        data.forEach(function (s) {
          if (s.ativo === false) return;
          const url = (s.imagem_url || s.foto_url || "").trim();
          if (!url || seen.has(url)) return;
          seen.add(url);
          programas.push({ src: url, caption: s.nome || "Software" });
        });
      }

      // 3) Algumas fotos de dúvidas respondidas (para enriquecer o carrossel)
      try {
        const { data: duvidas } = await client
          .from("tira_duvida")
          .select("foto_url, pergunta, status")
          .eq("status", "respondida")
          .not("foto_url", "is", null)
          .order("respondido_em", { ascending: false })
          .limit(6);

        if (duvidas && duvidas.length) {
          duvidas.forEach(function (d) {
            const url = (d.foto_url || "").trim();
            if (!url || seen.has(url)) return;
            seen.add(url);
            const cap = (d.pergunta || "Tira-dúvidas").slice(0, 40);
            faqImgs.push({ src: url, caption: cap + (cap.length >= 40 ? "…" : "") });
          });
        }
      } catch (e2) {
        // silencioso — tira_duvida pode não ter foto ainda
      }

      // Monta na ordem de prioridade e limita a MAX_SLIDES
      // programas postados → ícones dos 4 softwares + JDC → imagens do tira-dúvidas
      const baseFiltered = SLIDES_BASE.filter(function (s) {
        if (seen.has(s.src)) return false;
        seen.add(s.src);
        return true;
      });

      let combined = programas.concat(baseFiltered).concat(faqImgs);
      if (combined.length > MAX_SLIDES) {
        combined = combined.slice(0, MAX_SLIDES);
      }

      if (combined.length === 0) return;

      slidesData = combined;
      renderSlides();
      start();
    } catch (e) {
      console.log("Hero slides softwares:", e);
    }
  }

  renderSlides();
  start();
  setTimeout(carregarFotosSoftwares, 300);
  setTimeout(carregarFotosSoftwares, 1500);
})();
