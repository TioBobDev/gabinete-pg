/*
 * Gabinete PG — medidor de força de senha.
 *
 * Os critérios são os mesmos que o servidor exige (Password::defaults() em
 * AppServiceProvider): 10 ou mais caracteres, minúscula, maiúscula, número e
 * símbolo. Só a senha "Forte" (todos os critérios) pode ser salva.
 */
(function () {
  'use strict';

  const CRITERIOS = [
    ['10 ou mais caracteres', (s) => [...s].length >= 10],
    ['Letra minúscula', (s) => /\p{Ll}/u.test(s)],
    ['Letra maiúscula', (s) => /\p{Lu}/u.test(s)],
    ['Número', (s) => /\p{N}/u.test(s)],
    ['Símbolo (ex.: ! @ # $ %)', (s) => /[\p{Z}\p{S}\p{P}]/u.test(s)],
  ];

  const NIVEIS = {
    vazio: { rotulo: '', cor: '', largura: 0 },
    fraco: { rotulo: 'Fraco', cor: 'fs-fraco', largura: 33 },
    medio: { rotulo: 'Médio', cor: 'fs-medio', largura: 66 },
    forte: { rotulo: 'Forte', cor: 'fs-forte', largura: 100 },
  };

  function avaliar(senha) {
    const criterios = CRITERIOS.map(([texto, teste]) => ({ texto, ok: teste(senha) }));
    const atendidos = criterios.filter((c) => c.ok).length;
    let nivel = 'fraco';
    if (!senha) {
      nivel = 'vazio';
    } else if (atendidos === CRITERIOS.length) {
      nivel = 'forte';
    } else if (atendidos >= 3 && [...senha].length >= 8) {
      nivel = 'medio';
    }
    return { nivel, ...NIVEIS[nivel], criterios, forte: nivel === 'forte' };
  }

  function escapar(texto) {
    return String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }

  /**
   * Draws the meter inside `alvo` and redraws it as `campo` changes.
   * `aoMudar(avaliacao)` runs on every change (and once at the start).
   */
  function montar(campo, alvo, aoMudar) {
    function desenhar() {
      const a = avaliar(campo.value);
      alvo.innerHTML =
        '<div class="fs-barra" aria-hidden="true"><i class="' + a.cor + '" style="width:' + a.largura + '%"></i></div>' +
        '<p class="fs-rotulo ' + a.cor + '" role="status" aria-live="polite">' + (a.rotulo ? 'Força da senha: <b>' + a.rotulo + '</b>' : 'Força da senha: —') + '</p>' +
        '<ul class="fs-lista">' + a.criterios.map((c) => '<li class="' + (c.ok ? 'ok' : '') + '">' + (c.ok ? '✓ ' : '○ ') + escapar(c.texto) + '</li>').join('') + '</ul>';
      if (aoMudar) {
        aoMudar(a);
      }
    }
    campo.addEventListener('input', desenhar);
    desenhar();
  }

  window.gpgForca = { avaliar, montar };
})();
