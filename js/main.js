/* Conecta Guará - JS mínimo (sem dependências) */
(function () {
  'use strict';

  /* ===== CONFIGURAÇÃO (único lugar para trocar número e mensagens) ===== */
  var WA_NUMBER = '5512988173937';          // formato internacional, só dígitos
  var WA_DISPLAY = '+55 12 98817-3937';     // como aparece na página
  var GA_ID = '';                           // opcional: ex. 'G-XXXXXXXXXX' (vazio = não carrega gtag)
  var WA_MESSAGES = {
    hero: 'Oi! Vi o site da Conecta Guará e quero ver o protótipo da página do meu negócio.',
    problema: 'Oi! Quero entender como levar quem vê meu Instagram para o meu WhatsApp.',
    servicos: 'Oi! Quero saber qual serviço da Conecta Guará serve para o meu negócio.',
    como: 'Oi! Quero começar pela conversa sem compromisso com a Conecta Guará.',
    local: 'Oi! Sou de Guaratinguetá e quero conversar com a Conecta Guará.',
    transparencia: 'Oi! Quero ver o protótipo do meu negócio antes de decidir.',
    final: 'Oi! Vim pelo site da Conecta Guará e quero ver o protótipo do meu negócio.'
  };
  /* ==================================================================== */

  var doc = document;
  window.dataLayer = window.dataLayer || [];

  function waUrl(key) {
    var msg = WA_MESSAGES[key] || WA_MESSAGES.final;
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
  }

  // Links de WhatsApp
  var links = doc.querySelectorAll('[data-wa]');
  Array.prototype.forEach.call(links, function (a) {
    a.setAttribute('href', waUrl(a.getAttribute('data-wa')));
    a.addEventListener('click', function () {
      var params = { event: 'whatsapp_click', cta_position: a.getAttribute('data-pos') || 'desconhecido', cta_message: a.getAttribute('data-wa') };
      window.dataLayer.push(params);
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'whatsapp_click', { cta_position: params.cta_position, cta_message: params.cta_message });
      }
    });
  });

  Array.prototype.forEach.call(doc.querySelectorAll('[data-wa-display]'), function (el) { el.textContent = WA_DISPLAY; });

  // Google Analytics opcional
  if (GA_ID) {
    var s = doc.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    doc.head.appendChild(s);
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
  }

  // JSON-LD: telefone vindo da constante
  var ld = doc.getElementById('ld-json');
  if (ld) {
    try {
      var data = JSON.parse(ld.textContent);
      data.telephone = '+' + WA_NUMBER;
      ld.textContent = JSON.stringify(data);
    } catch (e) { /* ignora */ }
  }

  var year = doc.getElementById('ano');
  if (year) year.textContent = new Date().getFullYear();

  if (!('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(doc.querySelectorAll('.reveal'), function (el) { el.classList.add('in'); });
    return;
  }

  // Reveal
  var rev = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  Array.prototype.forEach.call(doc.querySelectorAll('.reveal'), function (el) { rev.observe(el); });

  // Botão flutuante: aparece após o hero, some com o CTA final visível
  var floatBtn = doc.getElementById('wa-float');
  var heroCta = doc.getElementById('hero-cta');
  var finalCta = doc.getElementById('final-cta');
  var contato = doc.getElementById('contato');
  var heroOut = false, finalIn = false, contatoIn = false;
  function updateFloat() {
    var show = heroOut && !finalIn && !contatoIn;
    if (show) { floatBtn.hidden = false; requestAnimationFrame(function () { floatBtn.classList.add('on'); }); }
    else { floatBtn.classList.remove('on'); }
  }
  floatBtn.addEventListener('transitionend', function () { if (!floatBtn.classList.contains('on')) floatBtn.hidden = true; });
  if (heroCta) new IntersectionObserver(function (e) { heroOut = !e[0].isIntersecting && e[0].boundingClientRect.top < 0; updateFloat(); }).observe(heroCta);
  if (finalCta) new IntersectionObserver(function (e) { finalIn = e[0].isIntersecting; e[0].target.classList.toggle('pulse-on', finalIn); updateFloat(); }).observe(finalCta);
  if (contato) new IntersectionObserver(function (e) { contatoIn = e[0].isIntersecting; updateFloat(); }, { threshold: 0.3 }).observe(contato);

  // Header: borda ao rolar (sentinela)
  var header = doc.getElementById('header');
  var sentinel = doc.createElement('div');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none';
  doc.body.insertBefore(sentinel, doc.body.firstChild);
  new IntersectionObserver(function (e) { header.classList.toggle('scrolled', !e[0].isIntersecting); }).observe(sentinel);
})();
