// The Death Life · efeitos do site: partículas (brasas, almas, losangos de
// luz e poeira espectral), parallax, loops de vídeo, revelação queimando,
// menu do celular e a galeria com o visor.
(() => {
  "use strict";
  const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const raiz = document.documentElement;

  // ------------------------------------------------------------ luz dos botões
  // A luz do hover segue o cursor por cima da placa e da fita (--lx/--ly).
  document.querySelectorAll(".botao-portal span, .fita").forEach((alvo) => {
    alvo.classList.add("luz");
    const dono = alvo.closest(".botao-portal") || alvo;
    dono.addEventListener("pointermove", (e) => {
      const r = alvo.getBoundingClientRect();
      alvo.style.setProperty("--lx", `${((e.clientX - r.left) / r.width) * 100}%`);
      alvo.style.setProperty("--ly", `${((e.clientY - r.top) / r.height) * 100}%`);
    }, { passive: true });
  });

  // ------------------------------------------------------------ galeria
  // Os prints ficam em media/prints/<id>.webp (2560x1440) e <id>-p.webp (miniatura).
  const PRINTS = [
    ["horda", "A horda cerca o ceifador na expedição"],
    ["vila", "Vila assombrada vista do alto"],
    ["feixe", "Masmorra: o feixe de almas e os espelhos"],
    ["horda-cima", "Uma onda de mortos atravessa o campo"],
    ["castelo", "O castelo do Reino dos Mortos"],
    ["vigilia", "Vigília"],
    ["forja", "Forja: martelando a lâmina na bigorna"],
    ["forja-vazando", "Forja: o metal vazando no molde"],
    ["etapas", "Sala em etapas, separada pelos véus violeta"],
    ["afogada", "Afogada e o jato de água"],
    ["montagem", "O altar da forja: montando a foice peça por peça"],
    ["cabo", "Bancada do cabo: o torno"],
    ["cristal", "Lapidação do cristal"],
    ["forja-afiar", "Forja: afiando o fio no rebolo"],
    ["feixe-espelho", "A sala do feixe vista do alto"],
    ["ossario", "Ossário"],
    ["coro", "Coro"],
    ["vigilia-mare", "A maré de almas da Vigília"],
    ["santuario", "O santuário da Rotunda"],
  ];
  const lista = document.querySelector("[data-galeria]");
  const visor = document.querySelector(".visor");
  if (lista && visor) {
    const grande = visor.querySelector("img");
    const legenda = visor.querySelector(".legenda");
    PRINTS.forEach(([id, texto], i) => {
      const item = document.createElement("li");
      item.className = "revelar";
      // O destaque de cada fileira carrega a imagem cheia, que fica nítida no dobro do tamanho.
      const src = i % 5 === 0 ? `media/prints/${id}.webp` : `media/prints/${id}-p.webp`;
      item.innerHTML = `<button class="folha" type="button"><img src="${src}" alt="${texto}" loading="lazy" width="800" height="450"><span>${texto}</span></button>`;
      item.querySelector("img").addEventListener("error", () => item.remove(), { once: true });
      item.querySelector("button").addEventListener("click", () => {
        grande.src = `media/prints/${id}.webp`;
        grande.alt = texto;
        legenda.textContent = texto;
        visor.showModal();
      });
      lista.append(item);
    });
    visor.addEventListener("click", (e) => { if (e.target === visor) visor.close(); });
  }

  // ------------------------------------------------------------ revelação queimando
  const reveladas = document.querySelectorAll(".revelar");
  const queimou = (el) => el.classList.add("queimado");
  if (calmo || !("IntersectionObserver" in window)) {
    reveladas.forEach((el) => el.classList.add("visto", "queimado"));
  } else {
    const olho = new IntersectionObserver((vistos) => {
      let ordem = 0;
      for (const v of vistos) {
        if (!v.isIntersecting) continue;
        // Cascata, como os filhos dos painéis (UIKit.slide_in).
        v.target.style.animationDelay = `${Math.min(ordem++ * 90, 450)}ms`;
        v.target.classList.add("visto");
        v.target.addEventListener("animationend", () => queimou(v.target), { once: true });
        olho.unobserve(v.target);
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
    reveladas.forEach((el) => olho.observe(el));
  }

  // ------------------------------------------------------------ loops de vídeo
  // Só tocam na tela; fora dela pausam. Com menos movimento, fica o pôster.
  const loops = document.querySelectorAll("video[data-loop]");
  if (calmo) {
    loops.forEach((v) => { v.removeAttribute("autoplay"); v.pause(); });
  } else if ("IntersectionObserver" in window) {
    const olhoVideo = new IntersectionObserver((vistos) => {
      for (const v of vistos) {
        const video = v.target;
        if (v.isIntersecting) {
          if (video.preload === "none") { video.preload = "auto"; video.load(); }
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      }
    }, { threshold: 0.2 });
    loops.forEach((v) => olhoVideo.observe(v));
  }

  // ------------------------------------------------------------ topo, menu e seção atual
  const topo = document.querySelector(".topo");
  const nav = document.getElementById("navegacao");
  const botao = document.querySelector(".menu-botao");
  const fecha = () => { nav.classList.remove("aberto"); botao.setAttribute("aria-expanded", "false"); };
  botao.addEventListener("click", () => {
    const aberto = nav.classList.toggle("aberto");
    botao.setAttribute("aria-expanded", String(aberto));
  });
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) fecha(); });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("aberto")) { fecha(); botao.focus(); }
  });
  // A chama de foco fica acesa no link da seção que está na tela.
  const links = [...nav.querySelectorAll("a.foco")];
  const secoes = links.map((a) => document.querySelector(a.getAttribute("href")));
  function marcaSecao() {
    const meio = innerHeight * 0.4;
    let atual = -1;
    secoes.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= meio) atual = i; });
    // "Requisitos" e "Comprar" apontam para a mesma seção: só marca perto do fim.
    links.forEach((a, i) => a.toggleAttribute("aria-current", i === atual));
    links.forEach((a) => { if (a.hasAttribute("aria-current")) a.setAttribute("aria-current", "true"); });
  }

  // ------------------------------------------------------------ parallax
  const heroi = document.querySelector(".heroi");
  const fundo = document.querySelector(".heroi-fundo");
  const peloMouse = [...document.querySelectorAll("[data-mouse]")];
  const pelaRolagem = [...document.querySelectorAll("[data-parallax]")];
  let mx = 0, my = 0, alvoX = 0, alvoY = 0;
  if (!calmo) {
    addEventListener("pointermove", (e) => {
      alvoX = e.clientX / innerWidth - 0.5;
      alvoY = e.clientY / innerHeight - 0.5;
    }, { passive: true });
  }
  let ultY = -1, ultMx = 9, ultMy = 9;
  function parallax() {
    mx += (alvoX - mx) * 0.06;
    my += (alvoY - my) * 0.06;
    const y = scrollY;
    // Parado (sem rolar e com o mouse assentado), não mexe em estilo nenhum.
    if (y === ultY && Math.abs(mx - ultMx) < 0.0005 && Math.abs(my - ultMy) < 0.0005) return;
    ultY = y; ultMx = mx; ultMy = my;
    if (y < innerHeight * 1.2) {
      // O fundo do herói desce mais devagar que a página (sobe a profundidade).
      fundo.style.transform = `translate3d(${mx * -18}px, ${y * 0.35 + my * -12}px, 0) scale(1.04)`;
      for (const el of peloMouse) {
        const f = parseFloat(el.dataset.mouse);
        el.style.transform = `translate3d(${mx * f}px, ${my * f * 0.5 + y * f * 0.004}px, 0)` + (el.classList.contains("lua") ? " rotate(-20deg)" : "");
      }
    }
    // Lê todas as posições antes de escrever (sem layout forçado no meio).
    // A posição vem do pai, que não se move com o próprio parallax.
    const caixas = pelaRolagem.map((el) => el.parentElement.getBoundingClientRect());
    pelaRolagem.forEach((el, i) => {
      const r = caixas[i];
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const d = r.top + r.height / 2 - innerHeight / 2;
      const f = parseFloat(el.dataset.parallax);
      el.style.transform = el.classList.contains("foice-deco")
        ? `translate3d(0, ${d * f}px, 0) rotate(${d * -0.02}deg)`
        : `translate3d(0, ${d * f}px, 0)`;
    });
  }

  let tique = false;
  function rolou() {
    topo.classList.toggle("rolou", scrollY > 40);
    marcaSecao();
  }
  addEventListener("scroll", () => {
    if (tique) return;
    tique = true;
    requestAnimationFrame(() => { tique = false; rolou(); });
  }, { passive: true });
  rolou();

  // ------------------------------------------------------------ partículas
  // Copiadas dos VFX do jogo: brasas roxas que sobem tremulando em degraus
  // (eclipse), almas ciano com rastro, losangos de luz das notas e do altar
  // da forja, e poeira espectral à deriva. Borda dura, brilho somado.
  const tela = document.querySelector(".particulas");
  if (!tela || calmo) return;
  const ctx = tela.getContext("2d");
  let w = 0, h = 0, dpr = 1, ativo = true, ultimo = 0, t = 0;
  let mouseX = -999, mouseY = -999;
  const BRASAS = ["#b07cff", "#d7b4ff", "#8a4dff", "#ff6b9e"];
  const LUZES = ["#f3e6ff", "#d7b4ff", "#b07cff", "#ffb3d1"];
  const parts = [];

  addEventListener("pointermove", (e) => { mouseX = e.clientX; mouseY = e.clientY; }, { passive: true });

  function nasce(p, tipo, inicio) {
    p.tipo = tipo;
    p.x = Math.random() * w;
    p.y = inicio ? Math.random() * h : h + 10 + Math.random() * 40;
    p.fase = Math.random() * Math.PI * 2;
    p.vida = 0;
    p.vx = 0;
    if (tipo === "brasa") {
      p.r = 0.8 + Math.random() * 1.8;
      p.vy = 22 + Math.random() * 46;
      p.balanco = 8 + Math.random() * 26;
      p.cor = BRASAS[(Math.random() * BRASAS.length) | 0];
    } else if (tipo === "alma") {
      p.r = 2.2 + Math.random() * 2;
      p.vy = 10 + Math.random() * 12;
      p.balanco = 20 + Math.random() * 30;
      p.cor = "#6ff0e0";
      p.rastro = [];
    } else if (tipo === "losango") {
      p.r = 2.5 + Math.random() * 3.5;
      p.vy = 6 + Math.random() * 10;
      p.balanco = 10 + Math.random() * 14;
      p.cor = LUZES[(Math.random() * LUZES.length) | 0];
      p.dura = 3 + Math.random() * 4;
      p.vida = inicio ? Math.random() * p.dura : 0;
      if (!inicio) p.y = Math.random() * h;
    } else {
      p.r = 0.5 + Math.random() * 0.9;
      p.vy = 2 + Math.random() * 6;
      p.vx = 4 + Math.random() * 10;
      p.balanco = 6;
      p.cor = Math.random() < 0.3 ? "#6ff0e0" : "#cbb8ea";
    }
    return p;
  }

  function quantos() {
    // Mais brasas no herói; no resto da página só a poeira, os losangos e as almas.
    const area = (w * h) / 14000;
    noHeroi = heroi.getBoundingClientRect().bottom > h * 0.3;
    // Máquina fraca (poucos núcleos ou pouca memória): metade de tudo.
    const k = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 ? 0.5 : 1;
    return {
      brasa: Math.round(k * Math.min(noHeroi ? 55 : 12, Math.round(area * (noHeroi ? 0.5 : 0.12)))),
      alma: Math.round(k * Math.min(8, Math.round(area * 0.07))),
      losango: Math.round(k * Math.min(18, Math.round(area * 0.15))),
      poeira: Math.round(k * Math.min(45, Math.round(area * 0.4))),
    };
  }

  function ajusta() {
    dpr = Math.min(devicePixelRatio || 1, 1.25);
    w = innerWidth; h = innerHeight;
    tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    povoa(true);
  }

  function povoa(inicio) {
    const alvo = quantos();
    for (const tipo of Object.keys(alvo)) {
      const atuais = parts.filter((p) => p.tipo === tipo);
      for (let i = atuais.length; i < alvo[tipo]; i++) parts.push(nasce({}, tipo, inicio));
      // As que sobram morrem quando saem da tela (sem sumir de repente).
      atuais.forEach((p, i) => { p.sobra = i >= alvo[tipo]; });
    }
  }

  function losango(x, y, r, giro) {
    ctx.beginPath();
    ctx.moveTo(x + Math.sin(giro) * r, y - Math.cos(giro) * r * 1.4);
    ctx.lineTo(x + Math.cos(giro) * r, y + Math.sin(giro) * r);
    ctx.lineTo(x - Math.sin(giro) * r, y + Math.cos(giro) * r * 1.4);
    ctx.lineTo(x - Math.cos(giro) * r, y - Math.sin(giro) * r);
    ctx.closePath();
    ctx.fill();
  }

  let noHeroi = true, pula = false;
  function quadro(agora) {
    if (!ativo) return;
    parallax();
    // Fora do herói há poucas partículas e elas são lentas: 30 quadros bastam.
    pula = !pula;
    if (!noHeroi && pula) { requestAnimationFrame(quadro); return; }
    const dt = Math.min((agora - ultimo) / 1000 || 0, 0.05);
    ultimo = agora;
    t += dt;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vida += dt;
      // O cursor afasta as partículas de leve, como o vento da foice.
      const dx = p.x - mouseX, dy = p.y - mouseY, d2 = dx * dx + dy * dy;
      if (d2 < 14400) { const f = (1 - d2 / 14400) * 60 * dt; p.x += dx * f * 0.05; p.y += dy * f * 0.05; }
      p.y -= p.vy * dt;
      p.x += p.vx * dt;
      const x = p.x + Math.sin(p.fase + p.vida * (p.tipo === "brasa" ? 1.7 : 0.7)) * p.balanco;
      const fora = p.y < -30 || p.x > w + 30 || (p.tipo === "losango" && p.vida > p.dura);
      if (fora) {
        if (p.sobra) { parts.splice(i, 1); continue; }
        nasce(p, p.tipo, false);
        if (p.tipo === "poeira") { p.x = -10; p.y = Math.random() * h; }
        continue;
      }
      const altura = Math.max(0, Math.min(1, p.y / h));
      if (p.tipo === "brasa") {
        // Some perto do topo e tremula em degraus (borda dura, sem fade liso).
        const tremor = Math.floor((p.vida * 9 + p.fase) % 3) === 0 ? 0.55 : 1;
        const a = altura * tremor * 0.9;
        if (a <= 0.02) continue;
        ctx.fillStyle = p.cor;
        ctx.globalAlpha = a * 0.3;
        ctx.beginPath(); ctx.arc(x, p.y, p.r * 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      } else if (p.tipo === "alma") {
        p.rastro.unshift(x, p.y);
        if (p.rastro.length > 16) p.rastro.length = 16;
        const a = 0.25 + altura * 0.55;
        ctx.fillStyle = p.cor;
        for (let k = 2; k < p.rastro.length; k += 2) {
          ctx.globalAlpha = a * 0.35 * (1 - k / 16);
          ctx.beginPath(); ctx.arc(p.rastro[k], p.rastro[k + 1] + k * 1.6, p.r * (1 - k / 22), 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = a * 0.3;
        ctx.beginPath(); ctx.arc(x, p.y, p.r * 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      } else if (p.tipo === "losango") {
        // Acende, brilha e apaga, girando devagar; um risco em cruz no pico.
        const k = p.vida / p.dura;
        const brilho = Math.sin(Math.PI * k);
        const r = p.r * (0.4 + brilho * 0.6);
        ctx.fillStyle = p.cor;
        ctx.globalAlpha = brilho * 0.25;
        losango(x, p.y, r * 2.4, p.fase + p.vida * 0.5);
        ctx.globalAlpha = brilho * 0.95;
        losango(x, p.y, r, p.fase + p.vida * 0.5);
        if (brilho > 0.8) {
          ctx.globalAlpha = (brilho - 0.8) * 3;
          ctx.fillRect(x - r * 3, p.y - 0.5, r * 6, 1);
          ctx.fillRect(x - 0.5, p.y - r * 3, 1, r * 6);
        }
      } else {
        const a = 0.18 + 0.22 * Math.sin(p.fase + p.vida * 1.3) ** 2;
        ctx.fillStyle = p.cor;
        ctx.globalAlpha = a;
        ctx.fillRect(x, p.y, p.r * 2, p.r * 2);
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(quadro);
  }

  ajusta();
  addEventListener("resize", ajusta);
  let rePovoa = 0;
  addEventListener("scroll", () => {
    clearTimeout(rePovoa);
    rePovoa = setTimeout(() => povoa(false), 150);
  }, { passive: true });
  document.addEventListener("visibilitychange", () => {
    ativo = !document.hidden;
    if (ativo) { ultimo = performance.now(); requestAnimationFrame(quadro); }
  });
  requestAnimationFrame(quadro);
})();
