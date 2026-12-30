(() => {
const C = window.CONFIG, $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const e = v => String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fundo = u => u ? `style="background-image:linear-gradient(#0003,#000c),url('${e(encodeURI(u))}')"` : "";
const fill = (s, arr, fn) => $(s).innerHTML = arr.map(fn).join("");
let timer;
const aviso = t => { $("#aviso").textContent = t; clearTimeout(timer); timer = setTimeout(() => $("#aviso").textContent = "", 6000); };
const zap = msg => {
  const n = C.whatsapp.replace(/\D/g, "");
  if (!n) return aviso("O WhatsApp do artista ainda não foi configurado (js/config.js).");
  const url = `https://wa.me/${n}?text=${encodeURIComponent(msg)}`;
  if (!window.open(url, "_blank")) location.href = url;
};

$$("[data-t]").forEach(el => el.textContent = C[el.dataset.t]);
$$(".marca").forEach(el => {
  const img = new Image();
  img.alt = `${C.nome}, cantor`;
  img.onerror = () => el.innerHTML = `<span class="sem-logo">Logotipo oficial: adicione ${e(C.logo)}</span>`;
  img.src = C.logo;
  el.append(img);
});
if (C.fotoCapa) $("#inicio").style.backgroundImage = `linear-gradient(90deg,#050505ee,#05050555),url("${encodeURI(C.fotoCapa)}")`;

fill("#apresentacao", C.apresentacao, p => `<p>${e(p)}</p>`);
fill("#destaques", C.destaques, p => `<li>${e(p)}</li>`);
fill("#estilos", C.estilos, p => `<li>${e(p)}</li>`);

if (C.fotos.length) fill("#fotos", C.fotos, (f, i) => `<button data-i="${i}"><img loading="lazy" src="${e(f.src)}" alt="${e(f.legenda || "Show de " + C.nome)}"></button>`);
else fill("#fotos", [1,2,3,4,5,6], n => `<div class="demo">Espaço demonstrativo: foto de show ${n}</div>`);

const ytId = u => (u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/) || [])[1];
const videos = C.videos.filter(v => ytId(v.url));
if (videos.length) fill("#listaVideos", videos, v => `<div><button class="video" data-v="${ytId(v.url)}" aria-label="Reproduzir ${e(v.titulo)}" ${fundo(v.capa || `https://i.ytimg.com/vi/${ytId(v.url)}/hqdefault.jpg`)}><span>▶ Assistir</span></button><p>${e(v.titulo)}</p></div>`);
else fill("#listaVideos", [1], () => `<p class="demo">Os vídeos dos shows entram aqui em breve.</p>`);

fill("#cardsEventos", C.eventos, v => `<article class="card" ${fundo(v.foto)}><h3>${e(v.nome)}</h3></article>`);
fill("#planos", C.planos, p => `<article class="card"><h3>${e(p.nome)}</h3><p>${e(p.descricao)}</p><dl><dt>Duração</dt><dd>${e(p.duracao)}</dd><dt>Formação musical</dt><dd>${e(p.formacao)}</dd><dt>Estrutura</dt><dd>${e(p.estrutura)}</dd><dt>Características</dt><dd>${p.caracteristicas.map(e).join("<br>")}</dd><dt>Valor</dt><dd>${e(p.valor)}</dd></dl><a class="btn" data-zap="${e(`Olá, DIONÍSIO! Quero um orçamento do ${p.nome}.`)}">SOLICITAR ORÇAMENTO</a></article>`);

if (C.depoimentos.length) fill("#listaDep", C.depoimentos, d => `<figure class="card">${d.foto ? `<img src="${e(d.foto)}" alt="" width="72">` : ""}<blockquote>${e(d.comentario)}</blockquote><figcaption><b>${e(d.nome)}</b><br>${e(d.evento)}</figcaption></figure>`);
else fill("#listaDep", [1], () => `<p class="demo">Em breve, avaliações reais de quem contratou.</p>`);

fill("#perguntas", C.faq, ([p, r]) => `<details><summary>${e(p)}</summary><p>${e(r)}</p></details>`);
const opcoes = (nome, lista) => $(`[name="${nome}"]`).innerHTML = `<option value="">Selecione</option>` + lista.map(x => `<option>${e(x)}</option>`).join("");
opcoes("Tipo de evento", [...C.eventos.map(x => x.nome), "Outro"]);
opcoes("Formato", C.planos.map(x => x.nome));
const hoje = new Date(); hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
$('[name="Data"]').min = hoje.toISOString().slice(0, 10);

fill("#redes", [["Instagram", C.instagram], ["WhatsApp", C.whatsapp && "zap"], ["YouTube", C.youtube]], ([n, u]) =>
  u === "zap" ? `<a href="#" data-zap="Olá, DIONÍSIO! Vim pelo rodapé do seu site.">${n}</a>` : u ? `<a href="${e(u)}" target="_blank" rel="noopener">${n}</a>` : `<span>${n} (a configurar)</span>`);
$("#direitos").textContent = `© ${new Date().getFullYear()} ${C.nome}. Todos os direitos reservados.`;

const lb = $("#lightbox"); let atual = 0;
const mostra = i => { atual = (i + C.fotos.length) % C.fotos.length; const f = C.fotos[atual]; lb.querySelector("img").src = f.src; lb.querySelector("img").alt = f.legenda || ""; lb.querySelector("p").textContent = f.legenda || ""; };
lb.addEventListener("keydown", ev => { if (ev.key === "ArrowLeft") mostra(atual - 1); if (ev.key === "ArrowRight") mostra(atual + 1); });

const menu = $("#menu"), nav = $("#nav");
menu.onclick = () => menu.setAttribute("aria-expanded", nav.classList.toggle("aberto"));
document.addEventListener("click", ev => {
  const t = s => ev.target.closest(s);
  if (t("nav a")) { nav.classList.remove("aberto"); menu.setAttribute("aria-expanded", false); }
  if (t("[data-zap]")) { ev.preventDefault(); zap(t("[data-zap]").dataset.zap); }
  if (t("[data-i]")) { mostra(+t("[data-i]").dataset.i); lb.showModal(); }
  if (t("[data-p]")) { const p = +t("[data-p]").dataset.p; p ? mostra(atual + p) : lb.close(); }
  if (t("[data-v]")) t("[data-v]").outerHTML = `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${t("[data-v]").dataset.v}?autoplay=1" title="Vídeo do show" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
});
$("#form").addEventListener("submit", ev => {
  ev.preventDefault();
  const linhas = [...new FormData(ev.target)].filter(([, v]) => v.trim()).map(([k, v]) => `*${k}:* ${k === "Data" ? v.split("-").reverse().join("/") : v.trim()}`);
  zap(`Olá, DIONÍSIO! Quero um orçamento pelo formulário do site.\n\n${linhas.join("\n")}`);
});
})();
// no celular, o botão flutuante não cobre os botões da capa
new IntersectionObserver(([x]) => document.querySelector(".flutua").classList.toggle("escondido", x.isIntersecting)).observe(document.querySelector(".capa .acoes"));


// "No palco": carrossel com fotos grandes e inteiras
if (window.CONFIG.fotos.length) {
  const velho = document.querySelector("#fotos");
  const palco = document.createElement("div");
  palco.className = "palco";
  palco.innerHTML = `<div class="trilho">${window.CONFIG.fotos.map((f, i) => `<button data-i="${i}" aria-label="Ampliar foto ${i + 1}"><img src="${encodeURI(f.src)}" alt="Show de Dionísio, foto ${i + 1}"></button>`).join("")}</div><button class="seta ant" aria-label="Foto anterior">‹</button><button class="seta prox" aria-label="Próxima foto">›</button><p></p>`;
  velho.replaceWith(palco);
  const estilo = document.createElement("style");
  estilo.textContent = `.palco{position:relative}
.trilho{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}
.trilho::-webkit-scrollbar{display:none}
.trilho button{flex:0 0 100%;height:clamp(320px,calc(100vh - 270px),680px);padding:0;background:#000;scroll-snap-align:center}
.trilho img{width:100%;height:100%;object-fit:contain}
.seta{position:absolute;top:calc(clamp(320px,calc(100vh - 270px),680px)/2 - 28px);width:56px;height:56px;padding:0;border-radius:50%;border:1px solid #d9dde2;background:#000b;font-size:2rem;line-height:1;z-index:1}
.ant{left:.75rem}.prox{right:.75rem}
.palco p{text-align:center;margin-top:.75rem;color:#aeb4bc}
@media(max-width:800px){.trilho button{height:60vh}.seta{top:calc(30vh - 22px);width:44px;height:44px}}`;
  document.head.append(estilo);
  const trilho = palco.querySelector(".trilho"), total = () => window.CONFIG.fotos.length;
  const atual = () => Math.round(trilho.scrollLeft / trilho.clientWidth);
  const conta = () => palco.querySelector("p").textContent = `${atual() + 1} de ${total()}`;
  const anda = n => trilho.scrollTo({ left: ((atual() + n + total()) % total()) * trilho.clientWidth, behavior: "smooth" });
  palco.querySelector(".ant").onclick = () => anda(-1);
  palco.querySelector(".prox").onclick = () => anda(1);
  trilho.addEventListener("scroll", conta);
  conta();

  // troca automática a cada 4 segundos; pausa com o dedo sobre a foto e com a foto ampliada
  let parado = false, visivel = false;
  ["touchstart"].forEach(ev => palco.addEventListener(ev, () => parado = true, { passive: true }));
  ["touchend", "touchcancel"].forEach(ev => palco.addEventListener(ev, () => parado = false));
  new IntersectionObserver(([x]) => visivel = x.isIntersecting, { threshold: 0.2 }).observe(palco);
  setInterval(() => {
    if (visivel && !parado && !document.hidden && !document.querySelector("#lightbox").open) anda(1);
  }, 4000);

  // fotos novas em sequência: imagem6, imagem7... entram sozinhas
  const testar = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(src); i.onerror = () => ok(null); i.src = src; });
  (async () => {
    let n = Math.max(0, ...window.CONFIG.fotos.map(f => +(f.src.match(/imagem(\d+)\./) || [])[1] || 0)) + 1;
    for (; n <= 200; n++) {
      const achadas = await Promise.all(["jpg", "jpeg", "JPG", "JPEG", "png", "PNG"].map(x => testar(`assets/images/imagem${n}.${x}`)));
      const src = achadas.find(Boolean);
      if (!src) break;
      const i = window.CONFIG.fotos.push({ src, legenda: "" }) - 1;
      trilho.insertAdjacentHTML("beforeend", `<button data-i="${i}" aria-label="Ampliar foto ${i + 1}"><img loading="lazy" src="${src}" alt="Show de Dionísio, foto ${i + 1}"></button>`);
      conta();
    }
  })();
}

// seção de apresentação: ritmos no topo e diferenciais em cartões
(() => {
  const secao = document.querySelector("#sobre");
  secao.prepend(secao.querySelector("#estilos"));
  secao.querySelector("h2").innerHTML = "Muito mais que música,<br>uma Experiência!";
  secao.querySelector("#apresentacao").textContent = "DIONÍSIO canta, conversa, chama o público para perto e transforma a apresentação em diversão.";
  const icones = ["comments", "music", "star", "bolt", "users"];
  secao.querySelectorAll("#destaques li").forEach((li, i) => li.insertAdjacentHTML("afterbegin", `<i class="fa-solid fa-${icones[i % 5]}" aria-hidden="true"></i>`));
  const estilo = document.createElement("style");
  estilo.textContent = `#sobre{text-align:center}
#sobre h2{max-width:none;margin-inline:auto}#sobre h2:after{margin-inline:auto}
#sobre #estilos{justify-content:center;margin:0 0 2rem}
#sobre #estilos li{border:1px solid #454a51;border-radius:99px;padding:.35rem 1.2rem}
#sobre #destaques{display:flex;flex-wrap:wrap;justify-content:center;gap:1rem;margin-top:2rem}
#sobre #destaques li{flex:1 1 180px;max-width:230px;padding:1.75rem .75rem;border:1px solid #454a51;border-radius:16px;background:linear-gradient(160deg,#24272b,#0a0b0c);font-size:1.1rem}
#sobre #destaques i{display:block;font-size:1.9rem;margin-bottom:.9rem;color:#d9dde2}
#sobre{padding:3.5rem max(1.25rem,calc((100% - 1088px)/2))}
#sobre h2{font-size:clamp(1.7rem,4.6vw,46px);line-height:1.15;margin-bottom:1.1rem}#sobre h2:after{display:none}
#sobre #apresentacao p{max-width:none;margin:0;font-size:18px}
#sobre #estilos li{color:#d9dde2;font-size:18px}
#sobre #destaques{gap:14px}
#sobre #destaques li{flex:1 1 0;min-width:170px;min-height:160px;padding:28px 12px;font-size:18px;color:#fff}
@media(max-width:600px){#sobre #destaques li{flex:1 1 40%;min-width:0}}`;
  document.head.append(estilo);
})();

// vídeos com moldura cromada, intercalados
(() => {
  const estilo = document.createElement("style");
  estilo.textContent = `#videos{text-align:center}#videos h2{max-width:none;margin-inline:auto}#videos h2:after{margin-inline:auto}
.clips{gap:1.5rem;align-items:start;padding-bottom:2rem}
.clip{border-radius:28px;border:4px solid transparent;background:linear-gradient(#111,#111) padding-box,linear-gradient(145deg,#fff,#6d727a 30%,#d9dde2 55%,#3b3f45 75%,#fff) border-box;box-shadow:0 18px 40px #000c,0 0 24px #d9dde226}
.clip:nth-child(even){transform:translateY(2rem)}
.clip:before{content:"";position:absolute;inset:8px;border:1px solid #fff5;border-radius:18px;z-index:1;pointer-events:none}
@media(max-width:800px){.clips{gap:.75rem}.clip{border-radius:20px}}`;
  document.head.append(estilo);
})();

// botões e menu: enquadram o conteúdo da seção no centro da tela
document.querySelectorAll(".print img").forEach(i => i.loading = "eager"); // evita a página "pular" durante a rolagem
document.addEventListener("click", ev => {
  const link = ev.target.closest('a[href^="#"]');
  const alvo = link && link.getAttribute("href").length > 1 && document.querySelector(link.getAttribute("href"));
  if (!alvo) return;
  ev.preventDefault();
  const topo = document.querySelector("header").offsetHeight;
  let y = 0;
  if (alvo.id !== "inicio") {
    const partes = [...alvo.children].map(c => c.getBoundingClientRect()).filter(r => r.height > 0);
    const inicio = Math.min(...partes.map(r => r.top)) + scrollY, fim = Math.max(...partes.map(r => r.bottom)) + scrollY;
    const sobra = innerHeight - topo - (fim - inicio);
    y = inicio - topo - (sobra > 0 ? sobra / 2 : 12); // se não couber inteira, começa pelo título
  }
  scrollTo({ top: Math.max(0, y), behavior: "smooth" });
});

// menu do topo: botões arredondados; "Orçamento" sempre destacado
(() => {
  const estilo = document.createElement("style");
  estilo.textContent = `#nav{gap:10px;align-items:center}
#nav a{border:1px solid #454a51;border-radius:99px;padding:9px 22px;text-align:center;transition:border-color .2s,background .2s,color .2s}
#nav a:hover{border-color:#fff;color:#fff}
#nav a:active{background:#24272b}
@media(max-width:800px){#nav{align-items:stretch}}`;
  document.head.append(estilo);
  document.querySelectorAll("#nav a").forEach(a => a.addEventListener("click", () => {
    document.querySelectorAll("#nav a").forEach(x => x.classList.toggle("on", x === a));
  }));
})();

// ícone da aba: usa o arquivo que está em assets/images
document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach(l => l.href = "assets/images/favicon.png?v=2");

// botões da capa e do final: contorno cromado
(() => {
  const estilo = document.createElement("style");
  estilo.textContent = `.capa .acoes .btn,.final .btn{border:4px solid transparent!important;border-radius:99px;color:#fff;padding:.85rem 1.8rem;
background:linear-gradient(#000,#000) padding-box,linear-gradient(145deg,#fff,#6d727a 30%,#d9dde2 55%,#3b3f45 75%,#fff) border-box!important;transition:box-shadow .25s,transform .25s}
.capa .acoes .btn:hover,.final .btn:hover{box-shadow:0 0 22px #d9dde266;transform:translateY(-2px)}`;
  document.head.append(estilo);
})();

// capa: mesma posição do bloco, sem o quadro preto atrás do logotipo
(() => {
  const estilo = document.createElement("style");
  estilo.textContent = `@media(min-width:801px){.capa .texto{transform:none!important;left:max(0px,40vw - 66vh);top:5vh}}`;
  document.head.append(estilo);
})();

// celular: botão do menu em círculo cromado
(() => {
  const botao = document.querySelector("#menu");
  botao.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
  botao.setAttribute("aria-label", "Abrir menu");
  const estilo = document.createElement("style");
  estilo.textContent = `@media(max-width:800px){#menu{width:54px;height:54px;padding:0;font-size:22px;color:#fff;border:3px solid transparent;border-radius:50%;
background:linear-gradient(#000,#000) padding-box,linear-gradient(145deg,#fff,#6d727a 30%,#d9dde2 55%,#3b3f45 75%,#fff) border-box}}`;
  document.head.append(estilo);
  // o ícone vira X enquanto o menu está aberto
  new MutationObserver(() => botao.firstElementChild.className = botao.getAttribute("aria-expanded") === "true" ? "fa-solid fa-xmark" : "fa-solid fa-bars")
    .observe(botao, { attributes: true, attributeFilter: ["aria-expanded"] });
})();
