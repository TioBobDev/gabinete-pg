/*
 * Gabinete PG — ponte entre as telas e o servidor Laravel.
 *
 * As telas foram escritas sobre uma interface de banco de documentos
 * (collection().onSnapshot(), doc().set(), doc().delete()). Este arquivo
 * implementa essa mesma interface usando a API do Laravel, para que as telas
 * continuem iguais. Login, permissões e validação ficam todos no servidor.
 */
(function () {
  'use strict';

  let csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
  const INTERVALO = 15000;
  const COLECOES = ['unidades', 'objetivos', 'andamentos', 'eventos', 'reunioes', 'pauta', 'informes', 'determinacoes', 'pedidos', 'contratos', 'pareceres', 'membros', 'usuarios'];

  function atualizarCsrf(novoToken) {
    if (!novoToken) {
      return;
    }
    csrfToken = novoToken;
    const meta = document.querySelector('meta[name="csrf-token"]');
    if (meta) {
      meta.setAttribute('content', novoToken);
    }
  }

  class ErroApi extends Error {
    constructor(status, mensagem) {
      super(mensagem);
      this.status = status;
    }
  }

  async function renovarCsrfDaSessao() {
    try {
      const r = await fetch('/api/sessao', {
        method: 'GET',
        credentials: 'same-origin',
        headers: {
          Accept: 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      if (!r.ok) {
        return false;
      }
      const token = r.headers.get('X-CSRF-Token');
      if (token) {
        atualizarCsrf(token);
        return true;
      }
    } catch (_) {}
    return false;
  }

  async function chamar(metodo, url, corpo, tentativaCsrf) {
    const resposta = await fetch(url, {
      method: metodo,
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': csrfToken,
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });

    const novoCsrf = resposta.headers.get('X-CSRF-Token');
    if (novoCsrf) {
      atualizarCsrf(novoCsrf);
    }

    if (resposta.status === 419 && !tentativaCsrf && (await renovarCsrfDaSessao())) {
      return chamar(metodo, url, corpo, true);
    }

    if (resposta.status === 401 || resposta.status === 419) {
      location.href = '/login';
      throw new ErroApi(resposta.status, 'Sessão encerrada. Entre novamente.');
    }

    if (resposta.status === 204) {
      return null;
    }

    const dados = await resposta.json().catch(() => null);

    if (!resposta.ok) {
      if (resposta.status === 403 && dados && dados.codigo === 'senha_provisoria') {
        location.href = '/senha/trocar';
        throw new ErroApi(403, dados.message);
      }

      let mensagem = 'Erro ao salvar';
      if (resposta.status === 403) {
        mensagem = 'Você não tem permissão para esta ação';
      } else if (dados && dados.errors) {
        mensagem = Object.values(dados.errors)[0][0];
      } else if (dados && dados.message) {
        mensagem = dados.message;
      }
      throw new ErroApi(resposta.status, mensagem);
    }

    return dados;
  }

  /* ---------- coleções com atualização periódica ---------- */

  const ouvintes = {};
  const cache = {};

  function instantaneo(lista) {
    return {
      docs: lista.map((documento) => ({ id: String(documento.id), exists: true, data: () => documento })),
      metadata: { fromCache: false },
    };
  }

  const SO_GABINETE = ['usuarios'];

  async function atualizar(colecao) {
    let lista;
    if (SO_GABINETE.includes(colecao) && (await sessao()).perfil !== 'gab') {
      cache[colecao] = [];
      (ouvintes[colecao] || []).forEach((o) => o.fn(instantaneo([])));
      return;
    }
    try {
      lista = await chamar('GET', '/api/' + colecao);
    } catch (erro) {
      if (erro.status === 403) {
        lista = [];
      } else {
        (ouvintes[colecao] || []).forEach((o) => o.erro && o.erro(erro));
        return;
      }
    }
    cache[colecao] = lista;
    (ouvintes[colecao] || []).forEach((o) => o.fn(instantaneo(lista)));
  }

  setInterval(() => {
    if (document.hidden) {
      return;
    }
    Object.keys(ouvintes).forEach(atualizar);
  }, INTERVALO);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      renovarCsrfDaSessao();
      Object.keys(ouvintes).forEach(atualizar);
    }
  });

  function colecao(nome) {
    if (!COLECOES.includes(nome)) {
      throw new Error('Coleção desconhecida: ' + nome);
    }
    return {
      onSnapshot(fn, erro) {
        const ouvinte = { fn, erro };
        (ouvintes[nome] = ouvintes[nome] || []).push(ouvinte);
        atualizar(nome);
        return () => {
          ouvintes[nome] = ouvintes[nome].filter((o) => o !== ouvinte);
        };
      },
    };
  }

  /* ---------- documentos ---------- */

  function documento(caminho) {
    const partes = caminho.split('/');

    if (partes[0] === 'data' && partes[1] === 'users') {
      return partes[3] === 'prefs' ? preferencias() : semDocumento();
    }

    const [nome, id] = partes;

    return {
      async get() {
        const lista = cache[nome] || (await chamar('GET', '/api/' + nome));
        const achado = lista.find((d) => String(d.id) === id);
        return { exists: !!achado, id, data: () => achado };
      },
      async set(dados) {
        if (nome === 'membros') {
          return;
        }
        let resposta = null;
        if (nome === 'usuarios') {
          resposta = await salvarUsuario(id, dados);
        } else {
          await chamar('PUT', '/api/' + nome + '/' + encodeURIComponent(id), { documento: dados });
        }
        atualizar(nome);
        return resposta;
      },
      async delete() {
        try {
          await chamar('DELETE', '/api/' + nome + '/' + encodeURIComponent(id));
        } catch (erro) {
          if (erro.status !== 404) {
            throw erro;
          }
        }
        atualizar(nome);
        if (nome === 'objetivos') {
          atualizar('andamentos');
        }
      },
      onSnapshot(fn) {
        this.get().then(fn).catch(() => {});
        return () => {};
      },
    };
  }

  async function salvarUsuario(id, dados) {
    if (dados.reset) {
      const reenviado = await chamar('POST', '/api/usuarios/' + id + '/senha');
      atualizar('membros');
      return reenviado;
    }
    const corpo = {
      nome: dados.nome,
      login: dados.login,
      email: dados.email || null,
      perfil: dados.perfil,
      unidade: dados.unidade || null,
      ativo: dados.ativo !== false,
    };
    const resposta = /^\d+$/.test(id)
      ? await chamar('PUT', '/api/usuarios/' + id, corpo)
      : await chamar('POST', '/api/usuarios', corpo);
    atualizar('membros');
    return resposta;
  }

  function preferencias() {
    return {
      async get() {
        const dados = await chamar('GET', '/api/preferencias');
        return { exists: true, data: () => dados };
      },
      async set(dados) {
        await chamar('PUT', '/api/preferencias', dados);
      },
      onSnapshot(fn) {
        this.get().then(fn).catch(() => {});
        return () => {};
      },
    };
  }

  function semDocumento() {
    return {
      async get() {
        return { exists: false, data: () => null };
      },
      async set() {},
      async delete() {},
      onSnapshot(fn) {
        fn({ exists: false });
        return () => {};
      },
    };
  }

  /* ---------- sessão ---------- */

  let sessaoAtual = null;

  async function sessao() {
    if (!sessaoAtual) {
      sessaoAtual = chamar('GET', '/api/sessao');
    }
    return sessaoAtual;
  }

  function sair(porInatividade, motivoPwa) {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = '/logout' + (porInatividade ? '?inatividade=1' + (motivoPwa ? '&motivo=pwa' : '') : '');
    const token = document.createElement('input');
    token.type = 'hidden';
    token.name = '_token';
    token.value = csrfToken;
    form.appendChild(token);
    document.body.appendChild(form);
    form.submit();
  }

  async function trocarSenha(atual, senha, confirmacao) {
    await chamar('PUT', '/api/senha', { atual, senha, senha_confirmation: confirmacao });
  }

  const usuario = {
    async id() {
      return String((await sessao()).id);
    },
    async canEdit() {
      return (await sessao()).perfil === 'gab';
    },
    async isOwner() {
      return false;
    },
    async me() {
      const s = await sessao();
      return { email: '', name: s.nome };
    },
    async profiles(ids) {
      const membros = cache.membros || (await chamar('GET', '/api/membros'));
      const mapa = {};
      membros.forEach((m) => {
        if (ids.includes(String(m.id))) {
          mapa[m.id] = { name: m.nome };
        }
      });
      return mapa;
    },
  };

  /* ---------- instalação como aplicativo (PWA) ---------- */

  let pedidoDeInstalacao = null;

  window.addEventListener('beforeinstallprompt', (evento) => {
    evento.preventDefault();
    pedidoDeInstalacao = evento;
    if (window.gpgOnInstallAvailable) {
      window.gpgOnInstallAvailable();
    }
  });

  const desktop = {
    install: {
      async state() {
        return pedidoDeInstalacao ? 'available' : 'unavailable';
      },
      async request() {
        if (!pedidoDeInstalacao) {
          return 'failed';
        }
        pedidoDeInstalacao.prompt();
        const escolha = await pedidoDeInstalacao.userChoice;
        pedidoDeInstalacao = null;
        return escolha.outcome === 'accepted' ? 'installed' : 'dismissed';
      },
    },
  };

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  window.gpgApi = { sessao, sair, trocarSenha };

  window.claude = {
    laravel: true,
    async use(recurso) {
      if (recurso === 'db') {
        return { collection: colecao, doc: documento };
      }
      if (recurso === 'user') {
        return usuario;
      }
      if (recurso === 'desktop') {
        return desktop;
      }
      return null;
    },
  };
})();
