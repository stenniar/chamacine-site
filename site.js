// Site Chama — alinhamento dos textos, título do topo, menu, formulário e janela dos projetos.
// (O rosto 3D do topo fica em topo3d.js; a fileira de pôsteres em projetos3d.js.)
(() => {
  const celular = () => matchMedia('(max-width: 760px)').matches;
  // Escala do layout (1 px do PSD de 1920 px = u px na tela).
  // Computador: cabe na LARGURA e também na ALTURA da tela (o topo inteiro, 1440 px do PSD, cabe numa tela);
  // se sobrar largura, o layout fica centralizado (ox = sobra de cada lado).
  // Celular: só redimensiona pela largura (o topo é o mesmo do computador, reduzido).
  const ALTURA_TOPO = 1440;
  const u = () => {
    const W = document.documentElement.clientWidth;
    return celular() ? W / 1920 : Math.min(W / 1920, innerHeight / ALTURA_TOPO);
  };
  const ox = () => celular() ? 0 : Math.max(0, (document.documentElement.clientWidth - 1920 * u()) / 2);
  const aplicarEscala = () => {
    document.documentElement.style.setProperty('--u', u() + 'px');
    document.documentElement.style.setProperty('--ox', ox() + 'px');
  };
  aplicarEscala();

  // ---------- Conferência com o layout (?layout) ----------
  if (location.search.includes('layout')) {
    const ref = new Image(); ref.className = 'ref'; ref.alt = ''; ref.src = 'img/_layout-ref.jpg';
    document.body.appendChild(ref);
  }

  // ---------- Alinha os textos pela altura das maiúsculas, como no Photoshop ----------
  const regua = document.createElement('canvas').getContext('2d');
  function alinharTextos() {
    const k = u();
    document.querySelectorAll('.t[data-y], .menu a[data-y]').forEach(el => {
      if (celular() && !el.closest('.topo')) { el.style.left = el.style.top = ''; return; }
      const alvo = el.firstElementChild && !['BR', 'svg', 'SVG'].includes(el.firstElementChild.tagName) && !el.matches('.info-l') ? el.firstElementChild : el;
      const cs = getComputedStyle(alvo);
      const tam = parseFloat(cs.fontSize);
      regua.font = `${cs.fontStyle} ${cs.fontWeight} ${tam}px ${cs.fontFamily}`;
      const mH = regua.measureText('H');
      const A = mH.fontBoundingBoxAscent, D = mH.fontBoundingBoxDescent;
      const L = cs.lineHeight === 'normal' ? tam * 1.2 : parseFloat(cs.lineHeight);
      const capTopo = (L - (A + D)) / 2 + A - mH.actualBoundingBoxAscent;
      el.style.top = (el.dataset.y * k - capTopo) + 'px';
      el.style.left = (ox() + (el.dataset.cx ?? el.dataset.x) * k) + 'px';
    });
  }

  // ---------- Título do topo: tamanhos exatos do PSD (50 pt × 3,69 = 184,5 px; "NO" 97 px) ----------
  const titulo = document.getElementById('titulo');
  function posicionarTitulo() {
    const k = u();
    titulo.querySelectorAll(':scope > span').forEach((el, i) => {
      const d = { x: +el.dataset.x, y: +el.dataset.y, fs: +el.dataset.fs };
      const texto = el.textContent.toUpperCase();
      regua.font = '200px StretchPro';
      const capRatio = regua.measureText('H').actualBoundingBoxAscent / 200;
      const fs = d.fs * k;
      regua.font = `${fs}px StretchPro`;
      const m = regua.measureText(texto);
      const A = m.fontBoundingBoxAscent, D = m.fontBoundingBoxDescent;
      const capTop = (fs - (A + D)) / 2 + A - capRatio * fs;
      el.style.fontSize = fs + 'px';
      el.style.setProperty('--captopo', capTop + 'px');
      el.style.left = (ox() + d.x * k + m.actualBoundingBoxLeft) + 'px';
      el.style.top = (d.y * k - capTop) + 'px';
    });
    titulo.classList.add('pronto');
  }

  function arrumarTudo() {
    // a escala usa a largura real (sem a barra de rolagem), igual em CSS e no JS
    aplicarEscala();
    posicionarTitulo(); alinharTextos();
  }
  Promise.all(['200px StretchPro', '900 40px Stara', '500 40px Stara', '600 40px Stara', 'italic 500 40px Stara'].map(f => document.fonts.load(f)))
    .then(arrumarTudo);
  addEventListener('resize', arrumarTudo);

  // ---------- Menu do celular ----------
  const painel = document.getElementById('menu-cel'), abrirMenu = document.getElementById('abrir-menu');
  const fecharMenu = () => { painel.hidden = true; abrirMenu.setAttribute('aria-expanded', 'false'); };
  abrirMenu.onclick = () => { painel.hidden = false; abrirMenu.setAttribute('aria-expanded', 'true'); };
  document.getElementById('fechar-menu').onclick = fecharMenu;
  painel.querySelectorAll('a').forEach(a => a.addEventListener('click', fecharMenu));

  // ---------- Ano do rodapé sempre atual ----------
  const ano = document.getElementById('ano'); if (ano) ano.textContent = new Date().getFullYear();

  // ---------- Formulário de captação em 2 etapas ----------
  // O envio (gravar no banco e abrir a página de obrigado) fica em diagnostico/lp.js; aqui só a troca de etapa.
  const form = document.getElementById('form');
  const passo1 = document.getElementById('cl-passo1'), passo2 = document.getElementById('cl-passo2');
  const etapa = document.getElementById('cl-etapa'), progresso = document.getElementById('cl-progresso'), erroLead = document.getElementById('erro');
  function irPara(n, focar = true) {
    passo1.hidden = n !== 1; passo2.hidden = n !== 2;
    etapa.textContent = `Etapa ${n} de 2`; progresso.style.width = n === 1 ? '50%' : '100%';
    erroLead.textContent = '';
    if (n === 2) {
      const marcados = [...form.querySelectorAll('input[name=interesse]:checked')].map(c => c.parentElement.textContent.trim());
      document.getElementById('cl-resumo').textContent = `${marcados.join(' · ')}. Agora, para quem mandamos o diagnóstico?`;
      if (focar) form.nome.focus({ preventScroll: true });
    } else if (focar) form.querySelector('input[name=interesse]').focus({ preventScroll: true });
  }
  document.getElementById('cl-continuar').onclick = () => {
    if (!form.querySelector('input[name=interesse]:checked')) { erroLead.textContent = 'Marque pelo menos uma opção (ou “Ainda não sei”).'; return; }
    irPara(2);
    if (window.chamaEvento) chamaEvento('form_etapa2');
  };
  document.getElementById('cl-voltar').onclick = () => irPara(1);
  irPara(1, false);

  // ---------- Serviços: caixa explicativa ("Saiba mais") ----------
  const S = window.SERVICOS || [];
  const servs = [...document.querySelectorAll('.serv')];
  const janelaServ = document.getElementById('janela-serv');
  let servAtual = 0;
  function abrirServ(i) {
    servAtual = (i + S.length) % S.length; const s = S[servAtual];
    const icone = servs[servAtual].querySelector('.ico');
    const img = document.getElementById('s-icone'); img.src = icone.getAttribute('src'); img.alt = '';
    document.getElementById('s-num').textContent = `Serviço ${String(servAtual + 1).padStart(2, '0')} / ${String(S.length).padStart(2, '0')}`;
    document.getElementById('s-titulo').textContent = s.titulo;
    document.getElementById('s-resumo').textContent = s.resumo;
    const ul = document.getElementById('s-itens'); ul.innerHTML = '';
    s.itens.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    document.getElementById('s-ideal').textContent = s.ideal;
    if (!janelaServ.open) janelaServ.showModal();
    if (window.chamaEvento) chamaEvento('servico_saiba_mais', { servico: s.titulo });
  }
  servs.forEach((el, i) => {
    el.addEventListener('click', () => abrirServ(i));
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirServ(i); } });
  });
  document.getElementById('fechar-serv').onclick = () => janelaServ.close();
  janelaServ.addEventListener('click', e => { if (e.target === janelaServ) janelaServ.close(); });
  document.getElementById('s-ant').onclick = () => abrirServ(servAtual - 1);
  document.getElementById('s-prox').onclick = () => abrirServ(servAtual + 1);
  // "Quero este serviço": fecha, marca a opção no formulário e leva até o contato
  document.getElementById('s-pedir').onclick = () => {
    const alvo = form.querySelector(`input[name=interesse][value="${S[servAtual].interesse}"]`);
    if (alvo) alvo.checked = true;
    janelaServ.close(); irPara(1, false);
    document.getElementById('contato').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  // ---------- Projetos: texto em destaque e janela ----------
  const P = window.PROJETOS;
  const info = document.getElementById('info');
  let mostrado = -1;
  function mostrar(i) {
    if (i === mostrado || i < 0) return;
    mostrado = i; const p = P[i];
    const dois = n => String(n).padStart(2, '0');
    document.getElementById('info-num').textContent = `${dois(i + 1)} / ${dois(P.length)}`;
    document.getElementById('info-tipo').textContent = `${p.genero} · ${p.formato}`;
    document.getElementById('info-titulo').textContent = p.titulo;
    document.getElementById('info-resumo').textContent = p.resumo;
    info.querySelectorAll('.tipo, h3, p').forEach(el => { el.classList.remove('troca-txt'); void el.offsetWidth; el.classList.add('troca-txt'); });
  }
  const janela = document.getElementById('janela');
  function abrir(i) {
    const p = P[i];
    const img = document.getElementById('j-poster'); img.src = `img/posters/${p.id}.jpg`; img.alt = `Pôster de ${p.titulo}`;
    document.getElementById('j-titulo').textContent = p.titulo;
    document.getElementById('j-resumo').textContent = p.resumo;
    document.getElementById('j-genero').textContent = p.genero;
    document.getElementById('j-formato').textContent = p.formato;
    document.getElementById('j-local').textContent = p.local;
    document.getElementById('j-direcao').textContent = p.direcao;
    document.getElementById('j-class').textContent = p.classificacao;
    janela.showModal();
  }
  document.getElementById('fechar').onclick = () => janela.close();
  janela.addEventListener('click', e => { if (e.target === janela) janela.close(); });
  const lista = document.getElementById('lista');
  P.forEach((p, i) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.textContent = `Ver projeto: ${p.titulo}`; b.onclick = () => abrir(i); b.onfocus = () => mostrar(i);
    li.appendChild(b); lista.appendChild(li);
  });
  if (matchMedia('(pointer: coarse)').matches) document.getElementById('dica').textContent = 'Arraste a roda ou use as setas';
  mostrar(0);
  window.Chama = { mostrar, abrir, atual: () => mostrado };
})();

// ---------- Layout 02: seções empilhadas, vídeo que cresce e vídeos que só tocam na tela ----------
(() => {
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const secoes = [...document.querySelectorAll('body > .s')];
  // Transição entre seções: a que está saindo sobe mais devagar que a página (parallax leve)
  // e a próxima desliza por cima aos poucos. Para ver sem efeito nenhum: abra o site com ?sem-efeito ou #sem-efeito no endereço
  const semEfeito = reduzir || location.search.includes('sem-efeito') || location.hash === '#sem-efeito';
  // Desligado a pedido: a seção que saía ficava por baixo da próxima e "comia" o fim dela. Agora só desce normal.
  const SEM_SOBREPOSICAO = true;
  const LENTO = 0.3;       // quanto a seção que sai "fica para trás" (0 = nada, 1 = parada)
  const SOMBRA = 0.28;      // escurecimento máximo da seção que está sendo coberta
  secoes.forEach((s, i) => { s.style.zIndex = String(i + 1); });

  const vitrine = document.getElementById('vitrine');
  const secVideo = document.getElementById('video');
  const suave = t => 1 - Math.pow(1 - t, 3);
  let pendente = false;
  function atualizar() {
    pendente = false;
    const H = innerHeight;
    secoes.forEach((s, i) => {
      if (SEM_SOBREPOSICAO || semEfeito || i === secoes.length - 1) { s.style.transform = ''; s.style.setProperty('--cobre', 0); return; }
      const r = s.getBoundingClientRect();
      // só começa quando o FIM da seção já entrou na tela (seções altas rolam normalmente primeiro)
      const saindo = Math.max(0, H - r.bottom);
      const p = Math.min(1, saindo / Math.min(r.height, H));
      const ease = p * p * (3 - 2 * p);
      s.style.transform = saindo > 0 ? `translate3d(0, ${(saindo * LENTO).toFixed(1)}px, 0)` : '';
      s.style.setProperty('--cobre', (ease * SOMBRA / 0.5).toFixed(3));
    });
    // vídeo: entra pequeno e apagado e cresce até o tamanho do layout
    if (vitrine && !reduzir) {
      // começa quando a seção aparece no pé da tela e termina quando ela chega ao topo
      const t = Math.min(1, Math.max(0, (H - secVideo.getBoundingClientRect().top) / H));
      const e = t * t * (3 - 2 * t);   // começa devagar, acelera no meio, assenta no fim
      vitrine.style.transform = `scale(${(0.3 + 0.7 * e).toFixed(4)})`;
      vitrine.style.opacity = (0.3 + 0.7 * Math.min(1, t * 1.6)).toFixed(3);
    }
  }
  const pedir = () => { if (!pendente) { pendente = true; requestAnimationFrame(atualizar); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  atualizar();

  // vídeos só tocam quando aparecem (economiza bateria e dados)
  const tocarNaTela = v => new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) v.play().catch(() => {}); else v.pause();
  }), { threshold: 0.15 }).observe(v);
  document.querySelectorAll('video.ciranda, #demo').forEach(tocarNaTela);

  // botão "Assistir com som"
  const demo = document.getElementById('demo'), som = document.getElementById('som');
  if (demo && som) som.addEventListener('click', () => {
    const ligar = demo.muted;
    demo.muted = !ligar;
    if (ligar) { demo.currentTime = 0; demo.play().catch(() => {}); }
    som.setAttribute('aria-pressed', String(ligar));
    som.querySelector('span').textContent = ligar ? 'Tirar o som' : 'Assistir com som';
  });
})();
