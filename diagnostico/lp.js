// Landing page de tráfego pago da Chama (chamacine.com.br/diagnostico/)
// Usada pela página do formulário e pela página de obrigado.
//
// ===== PREENCHA AQUI quando tiver os códigos das contas de anúncio =====
// Deixe vazio ('') o que ainda não existir: nada é carregado.
const CHAMA_LP = {
  metaPixel: '1133384796234804', // ID do Pixel/Conjunto de dados da Meta, só números. Ex.: '123456789012345'
  ga4: 'G-D3Y4EFNJ59',    // Google Analytics 4 (conta Chama Cine, propriedade "Chama Cine Site"). Ex.: 'G-XXXXXXXXXX'
  googleAds: '',          // Google Ads. Ex.: 'AW-123456789'
  googleAdsLead: '',      // Rótulo da conversão "Lead" do Google Ads. Ex.: 'AbCdEfGhIjKlMn'
  whatsapp: '5584996305371',
  // Supabase da Chama (Project Settings -> API). Só a URL e a chave PÚBLICA (anon / publishable).
  // NUNCA cole aqui a service_role / secret.
  supabaseUrl: 'https://heyrntymkmxgfwosomji.supabase.co',
  supabaseAnon: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhleXJudHlta214Z2Z3b3NvbWppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzOTg1ODMsImV4cCI6MjExMTk3NDU4M30.aWukmjy98i94ZJntTwr26nJeNVR3VAOZ8Qzqkwjmfbc',
};

(() => {
  const C = CHAMA_LP;

  // ---------- Pixels (só carregam se o ID estiver preenchido) ----------
  if (C.metaPixel) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', C.metaPixel);
    fbq('track', 'PageView');
  }
  const gid = C.ga4 || C.googleAds;
  if (gid) {
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + gid; document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ dataLayer.push(arguments); };
    gtag('js', new Date());
    if (C.ga4) gtag('config', C.ga4);
    if (C.googleAds) gtag('config', C.googleAds);
  }
  const evento = (nome, dados = {}) => {
    if (window.gtag && C.ga4) gtag('event', nome, dados);
    if (window.fbq) fbq('trackCustom', nome, dados);
  };
  window.chamaEvento = evento;

  // ---------- Origem do clique (UTM, fbclid, gclid) guardada para o lead ----------
  const CHAVES = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
  const q = new URLSearchParams(location.search);
  let origem = {};
  try { origem = JSON.parse(sessionStorage.getItem('chama_origem') || '{}'); } catch {}
  if (CHAVES.some(k => q.get(k))) {
    origem = {};
    CHAVES.forEach(k => { if (q.get(k)) origem[k] = q.get(k).slice(0, 290); });
    origem.referencia = document.referrer.slice(0, 290) || null;
  } else if (!origem.referencia && document.referrer && !document.referrer.includes(location.host)) {
    origem.referencia = document.referrer.slice(0, 290);
  }
  try { sessionStorage.setItem('chama_origem', JSON.stringify(origem)); } catch {}

  // ---------- Cliques em botões marcados ----------
  document.querySelectorAll('[data-evento]').forEach(el => el.addEventListener('click', () => {
    evento(el.dataset.evento);
    if (el.dataset.evento === 'whatsapp_direto' && window.fbq) fbq('track', 'Contact');
  }));

  // ======================= PÁGINA DO FORMULÁRIO =======================
  // landing: <form id="diagnostico">; home: <form data-lead data-obrigado="diagnostico/obrigado/">
  const form = document.querySelector('form[data-lead]') || document.getElementById('diagnostico');
  if (form) {
    const erro = document.getElementById('erro'), botao = document.getElementById('enviar');
    const whats = form.whatsapp, nome = form.nome;

    // máscara do telefone: (84) 99999-9999
    whats.addEventListener('input', () => {
      let d = whats.value.replace(/\D/g, '');
      if (d.startsWith('55') && d.length > 11) d = d.slice(2);
      d = d.slice(0, 11);
      let v = d;
      if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
      if (d.length > 7) v = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
      whats.value = v;
      whats.removeAttribute('aria-invalid');
    });
    nome.addEventListener('input', () => nome.removeAttribute('aria-invalid'));

    let comecou = false;
    form.addEventListener('focusin', () => { if (!comecou) { comecou = true; evento('form_inicio'); } });

    const normalizar = v => {
      let d = v.replace(/\D/g, '');
      if (d.length === 10 || d.length === 11) d = '55' + d;
      return /^55\d{10,11}$/.test(d) ? d : null;
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      erro.textContent = '';
      if (form.site.value) return;                      // robô
      const n = nome.value.trim(), w = normalizar(whats.value);
      if (n.length < 2) { nome.setAttribute('aria-invalid', 'true'); erro.textContent = 'Escreva o seu nome.'; nome.focus(); return; }
      if (!w) { whats.setAttribute('aria-invalid', 'true'); erro.textContent = 'Confira o WhatsApp com DDD. Ex.: (84) 99999-9999'; whats.focus(); return; }
      if (!form.aceite.checked) { erro.textContent = 'Marque a caixa de concordância para podermos te chamar no WhatsApp.'; form.aceite.focus(); return; }

      const interesses = [...form.querySelectorAll('input[name=interesse]:checked')].map(c => c.value);
      const lead = {
        nome: n.slice(0, 120), whatsapp: w,
        empresa: form.empresa.value.trim().slice(0, 120) || null,
        interesses, investimento: form.investimento.value || null,
        utm_source: origem.utm_source || null, utm_medium: origem.utm_medium || null,
        utm_campaign: origem.utm_campaign || null, utm_content: origem.utm_content || null,
        utm_term: origem.utm_term || null, fbclid: origem.fbclid || null, gclid: origem.gclid || null,
        pagina: (location.origin + location.pathname).slice(0, 290), referencia: origem.referencia || null,
        consentimento: true,
      };

      botao.disabled = true; botao.textContent = 'Enviando…';
      let salvo = null;   // null = banco ainda não configurado (vai direto para o WhatsApp, sem aviso de erro)
      if (C.supabaseUrl && C.supabaseAnon) try {
        salvo = false;
        const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 8000);
        const r = await fetch(C.supabaseUrl + '/rest/v1/chama_leads', {
          method: 'POST', signal: ctrl.signal,
          // chave antiga (JWT "eyJ...") vai também no Authorization; a nova (sb_publishable_...) só no apikey
          headers: Object.assign({ apikey: C.supabaseAnon, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
            C.supabaseAnon.startsWith('eyJ') ? { Authorization: 'Bearer ' + C.supabaseAnon } : {}),
          body: JSON.stringify(lead),
        });
        clearTimeout(t);
        salvo = r.ok;
        if (!r.ok) console.warn('lead', r.status, await r.text());
      } catch (x) { console.warn('lead', x); }

      // Mesmo se o banco falhar, o lead não se perde: a página de obrigado leva ao WhatsApp com tudo escrito.
      try { sessionStorage.setItem('chama_lead', JSON.stringify({ nome: lead.nome, empresa: lead.empresa, interesses, investimento: lead.investimento, salvo, novo: true })); } catch {}
      location.href = form.dataset.obrigado || 'obrigado/';
    });

    // vídeo: só baixa quando a pessoa pede (economiza dados no celular)
    const tocar = document.getElementById('tocar');
    if (tocar) tocar.addEventListener('click', () => {
      const v = document.createElement('video');
      v.src = '../video/demonstracao.mp4'; v.controls = true; v.autoplay = true; v.playsInline = true;
      v.poster = '../video/demonstracao-capa.jpg';
      const tela = tocar.parentElement; tela.innerHTML = ''; tela.appendChild(v);
      v.play().catch(() => {});
    });

    // botão fixo do celular some quando o formulário está na tela
    const fixo = document.getElementById('fixo');
    if (fixo && 'IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(en => fixo.classList.toggle('some', en.isIntersecting)), { threshold: 0.15 }).observe(form);
    }
  }

  // ======================= PÁGINA DE OBRIGADO =======================
  const zap = document.getElementById('zap');
  if (zap) {
    let l = {};
    try { l = JSON.parse(sessionStorage.getItem('chama_lead') || '{}'); } catch {}
    const primeiro = (l.nome || '').split(' ')[0];
    if (primeiro) document.getElementById('ola').textContent = `Recebemos, ${primeiro}!`;
    const linhas = [`Olá, Chama! Sou ${l.nome || ''}${l.empresa ? ` (${l.empresa})` : ''} e acabei de pedir um diagnóstico pelo site.`];
    if (l.interesses && l.interesses.length) linhas.push(`Tenho interesse em: ${l.interesses.join(', ')}.`);
    if (l.investimento) linhas.push(`Investimento previsto: ${l.investimento}.`);
    zap.href = `https://wa.me/${C.whatsapp}?text=` + encodeURIComponent(linhas.join('\n'));
    if (l.salvo === false) document.getElementById('aviso-falha').hidden = false;

    // conversão: conta uma vez só (recarregar a página não conta de novo)
    if (l.novo) {
      if (window.fbq) fbq('track', 'Lead', { content_name: 'Diagnóstico Chama' });
      if (window.gtag && C.ga4) gtag('event', 'generate_lead', { form: 'diagnostico' });
      if (window.gtag && C.googleAds && C.googleAdsLead) gtag('event', 'conversion', { send_to: `${C.googleAds}/${C.googleAdsLead}` });
      l.novo = false;
      try { sessionStorage.setItem('chama_lead', JSON.stringify(l)); } catch {}
    }
    zap.addEventListener('click', () => { if (window.fbq) fbq('track', 'Contact'); });
  }
})();
