/* Cozinha Falada — lógica do site (sem dependências externas) */
(function () {
  'use strict';

  /* ---------- Configuração do formulário de contato ----------
     Um site estático não tem servidor para receber mensagens.
     Escolha UMA das opções (veja o README):
     - endpoint: endereço de um serviço de formulários (ex.: Formspree).
     - email: abre o aplicativo de e-mail da pessoa com a mensagem pronta.
     Se os dois ficarem vazios, o formulário funciona em modo demonstração. */
  const CONTATO = {
    endpoint: '', // ex.: 'https://formspree.io/f/SEU_CODIGO'
    email: ''     // ex.: 'contato@exemplo.com'
  };

  const app = document.getElementById('app');
  const anuncio = document.getElementById('anuncio');

  /* ---------- Utilidades ---------- */

  // Guarda preferências no navegador. Se não for possível, segue sem guardar.
  const armazenamento = {
    ler(chave, padrao) {
      try {
        const valor = localStorage.getItem(chave);
        return valor === null ? padrao : JSON.parse(valor);
      } catch (e) {
        return padrao;
      }
    },
    gravar(chave, valor) {
      try {
        localStorage.setItem(chave, JSON.stringify(valor));
      } catch (e) { /* sem armazenamento: ignora */ }
    }
  };

  function esc(texto) {
    return String(texto).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function normalizar(texto) {
    return String(texto).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  function anunciar(mensagem) {
    anuncio.textContent = '';
    setTimeout(() => { anuncio.textContent = mensagem; }, 50);
  }

  function focarTitulo() {
    window.scrollTo(0, 0);
    const titulo = app.querySelector('h1');
    if (titulo) {
      titulo.setAttribute('tabindex', '-1');
      titulo.focus({ preventScroll: true });
    }
  }

  /* ---------- Preferências (letra, contraste, velocidade) ---------- */

  const NIVEIS_FONTE = 3;
  const prefs = {
    fonte: armazenamento.ler('cf-fonte', 0),
    contraste: armazenamento.ler('cf-contraste', false),
    velocidade: armazenamento.ler('cf-velocidade', 0.9)
  };
  if (!(prefs.fonte >= 0 && prefs.fonte < NIVEIS_FONTE)) prefs.fonte = 0;

  let favoritas = armazenamento.ler('cf-favoritas', []);
  if (!Array.isArray(favoritas)) favoritas = [];

  function aplicarPrefs() {
    const html = document.documentElement;
    for (let i = 0; i < NIVEIS_FONTE; i++) html.classList.remove('fonte-' + i);
    html.classList.add('fonte-' + prefs.fonte);
    html.classList.toggle('alto-contraste', prefs.contraste);
    document.getElementById('alternar-contraste').setAttribute('aria-pressed', String(prefs.contraste));
    document.getElementById('diminuir-letra').disabled = prefs.fonte === 0;
    document.getElementById('aumentar-letra').disabled = prefs.fonte === NIVEIS_FONTE - 1;
  }

  document.getElementById('diminuir-letra').addEventListener('click', () => {
    if (prefs.fonte > 0) prefs.fonte--;
    armazenamento.gravar('cf-fonte', prefs.fonte);
    aplicarPrefs();
    anunciar('Letra menor');
  });
  document.getElementById('aumentar-letra').addEventListener('click', () => {
    if (prefs.fonte < NIVEIS_FONTE - 1) prefs.fonte++;
    armazenamento.gravar('cf-fonte', prefs.fonte);
    aplicarPrefs();
    anunciar('Letra maior');
  });
  document.getElementById('alternar-contraste').addEventListener('click', () => {
    prefs.contraste = !prefs.contraste;
    armazenamento.gravar('cf-contraste', prefs.contraste);
    aplicarPrefs();
    anunciar(prefs.contraste ? 'Alto contraste ligado' : 'Alto contraste desligado');
  });

  /* ---------- Leitura em voz alta (síntese de voz) ---------- */
  // A receita é lida em pedaços curtos (um ingrediente ou passo por vez).
  // Isso evita cortes em textos longos e permite destacar o que está sendo lido.

  const Leitor = {
    suportado: 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
    voz: null,
    fila: [],
    indice: 0,
    ativo: false,
    pausado: false,
    atual: null,
    opcoes: {},

    escolherVoz() {
      const vozes = window.speechSynthesis.getVoices();
      this.voz = vozes.find((v) => v.lang === 'pt-BR') ||
        vozes.find((v) => /^pt/i.test(v.lang)) || null;
    },

    falar(segmentos, opcoes) {
      this.parar(true);
      this.fila = segmentos;
      this.indice = 0;
      this.ativo = true;
      this.pausado = false;
      this.opcoes = opcoes || {};
      this._seguinte();
    },

    _seguinte() {
      if (!this.ativo) return;
      if (this.indice >= this.fila.length) {
        this._encerrar('fim');
        return;
      }
      const segmento = this.fila[this.indice];
      const fala = new SpeechSynthesisUtterance(segmento.texto);
      fala.lang = 'pt-BR';
      if (this.voz) fala.voice = this.voz;
      fala.rate = prefs.velocidade;
      const avancar = () => {
        if (fala !== this.atual) return; // fala antiga, já cancelada
        this.indice++;
        this._seguinte();
      };
      fala.onend = avancar;
      fala.onerror = avancar;
      this.atual = fala;
      if (this.opcoes.aoMudar) this.opcoes.aoMudar(segmento);
      window.speechSynthesis.speak(fala);
    },

    pausar() {
      if (!this.ativo || this.pausado) return;
      window.speechSynthesis.pause();
      this.pausado = true;
    },

    continuar() {
      if (!this.pausado) return;
      window.speechSynthesis.resume();
      this.pausado = false;
    },

    // silencioso = true: para sem avisar quem pediu a leitura
    parar(silencioso) {
      if (!this.suportado) return;
      const estavaAtivo = this.ativo;
      if (this.pausado) window.speechSynthesis.resume(); // evita travar no Chrome
      this.ativo = false;
      this.pausado = false;
      this.atual = null;
      this.fila = [];
      window.speechSynthesis.cancel();
      if (estavaAtivo && !silencioso) this._encerrar('parado');
      else this.opcoes = {};
    },

    _encerrar(motivo) {
      this.ativo = false;
      this.pausado = false;
      this.atual = null;
      const aoFim = this.opcoes.aoFim;
      this.opcoes = {};
      if (aoFim) aoFim(motivo);
    }
  };

  if (Leitor.suportado) {
    Leitor.escolherVoz();
    window.speechSynthesis.addEventListener('voiceschanged', () => Leitor.escolherVoz());
    window.addEventListener('pagehide', () => window.speechSynthesis.cancel());
  }

  /* ---------- Comandos de voz (reconhecimento de fala) ---------- */
  // Disponível no Chrome e no Edge. O microfone fica desligado enquanto
  // o site está falando, para ele não "ouvir a si mesmo".

  const Reconhecimento = window.SpeechRecognition || window.webkitSpeechRecognition;

  const Comandos = {
    suportado: !!Reconhecimento,
    ativo: false,
    emPausa: false,
    rodando: false,
    rec: null,
    aoComando: null,

    ligar() {
      if (!this.suportado) return;
      if (!this.rec) {
        this.rec = new Reconhecimento();
        this.rec.lang = 'pt-BR';
        this.rec.continuous = true;
        this.rec.interimResults = false;
        this.rec.onresult = (evento) => {
          const resultado = evento.results[evento.results.length - 1];
          if (!resultado.isFinal) return;
          const texto = normalizar(resultado[0].transcript);
          if (this.aoComando) this.aoComando(texto);
        };
        this.rec.onend = () => {
          this.rodando = false;
          if (this.ativo && !this.emPausa) setTimeout(() => this._iniciar(), 300);
        };
        this.rec.onerror = (evento) => {
          const graves = ['not-allowed', 'service-not-allowed', 'audio-capture', 'network'];
          if (graves.includes(evento.error)) {
            this.ativo = false;
            atualizarBotaoComandos();
            anunciar(evento.error === 'not-allowed' || evento.error === 'service-not-allowed'
              ? 'O microfone não foi liberado. Os comandos de voz foram desligados.'
              : 'Não foi possível usar o microfone. Os comandos de voz foram desligados.');
          }
        };
      }
      this.ativo = true;
      this.emPausa = false;
      this._iniciar();
    },

    _iniciar() {
      if (this.rodando || !this.ativo || this.emPausa) return;
      try {
        this.rec.start();
        this.rodando = true;
      } catch (e) { /* já estava ouvindo */ }
    },

    pausar() {
      this.emPausa = true;
      if (this.rec && this.rodando) {
        try { this.rec.abort(); } catch (e) { /* ignora */ }
      }
    },

    retomar() {
      this.emPausa = false;
      this._iniciar();
    },

    desligar() {
      this.ativo = false;
      this.aoComando = null;
      if (this.rec && this.rodando) {
        try { this.rec.abort(); } catch (e) { /* ignora */ }
      }
    }
  };

  function atualizarBotaoComandos() {
    const botao = document.getElementById('botao-comandos');
    if (!botao) return;
    botao.setAttribute('aria-pressed', String(Comandos.ativo));
    botao.textContent = Comandos.ativo ? '🎤 Comandos de voz ligados' : '🎤 Ligar comandos de voz';
    botao.classList.toggle('ligado', Comandos.ativo);
  }

  /* ---------- Manter a tela acesa durante o passo a passo ---------- */

  let travaTela = null;
  let emModoPasso = false;

  async function manterTelaLigada() {
    if (!('wakeLock' in navigator) || travaTela) return;
    try {
      travaTela = await navigator.wakeLock.request('screen');
      travaTela.addEventListener('release', () => { travaTela = null; });
    } catch (e) { /* não suportado ou recusado */ }
  }

  function liberarTela() {
    if (travaTela) {
      travaTela.release().catch(() => {});
      travaTela = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && emModoPasso) manterTelaLigada();
  });

  function sairModoPasso() {
    emModoPasso = false;
    Comandos.desligar();
    liberarTela();
  }

  /* ---------- Favoritas ---------- */

  function ehFavorita(id) {
    return favoritas.includes(id);
  }

  function alternarFavorita(id) {
    favoritas = ehFavorita(id) ? favoritas.filter((f) => f !== id) : favoritas.concat(id);
    armazenamento.gravar('cf-favoritas', favoritas);
    return ehFavorita(id);
  }

  /* ---------- Tela: lista de receitas ---------- */

  const filtro = { busca: '', categoria: 'todas' };
  const CATEGORIAS = [
    ['todas', 'Todas'],
    ['doces', 'Doces'],
    ['salgados', 'Salgados'],
    ['sopas', 'Sopas'],
    ['favoritas', '⭐ Favoritas']
  ];

  function renderLista() {
    app.innerHTML = `
      <section class="boas-vindas">
        <h1>Receitas fáceis, com letra grande e leitura em voz alta</h1>
        <p>Escolha uma receita. Lá dentro, toque em <strong>Ouvir receita</strong> para escutar
        tudo, ou em <strong>Cozinhar passo a passo</strong> para seguir um passo de cada vez.</p>
      </section>

      <section class="busca" aria-label="Procurar receitas">
        <label for="campo-busca">Procurar receita ou ingrediente</label>
        <input id="campo-busca" type="search" autocomplete="off"
               placeholder="Ex.: bolo, frango, cenoura" value="${esc(filtro.busca)}">
        <div class="categorias" role="group" aria-label="Filtrar por tipo de receita">
          ${CATEGORIAS.map(([valor, texto]) => `
            <button type="button" class="botao botao-filtro" data-categoria="${valor}"
                    aria-pressed="${filtro.categoria === valor}">${texto}</button>`).join('')}
        </div>
      </section>

      <p id="contagem" class="contagem" aria-live="polite"></p>
      <ul class="grade-receitas" id="lista-receitas"></ul>
    `;

    document.getElementById('campo-busca').addEventListener('input', (e) => {
      filtro.busca = e.target.value;
      atualizarLista();
    });

    app.querySelectorAll('[data-categoria]').forEach((botao) => {
      botao.addEventListener('click', () => {
        filtro.categoria = botao.dataset.categoria;
        app.querySelectorAll('[data-categoria]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b === botao));
        });
        atualizarLista();
      });
    });

    atualizarLista();
    focarTitulo();
  }

  function atualizarLista() {
    const termo = normalizar(filtro.busca.trim());
    const encontradas = RECEITAS.filter((r) => {
      if (filtro.categoria === 'favoritas') {
        if (!ehFavorita(r.id)) return false;
      } else if (filtro.categoria !== 'todas' && r.categoria !== filtro.categoria) {
        return false;
      }
      if (!termo) return true;
      return normalizar(r.nome + ' ' + r.ingredientes.join(' ')).includes(termo);
    });

    document.getElementById('lista-receitas').innerHTML = encontradas.map((r) => `
      <li>
        <a class="cartao" href="#/receita/${esc(r.id)}">
          <span class="cartao-emoji" aria-hidden="true">${r.emoji}</span>
          <span class="cartao-nome">${esc(r.nome)}</span>
          <span class="cartao-info">⏱ ${esc(r.tempo)}</span>
          <span class="cartao-info">🍽 ${esc(r.porcoes)}</span>
          ${ehFavorita(r.id) ? '<span class="cartao-fav">⭐ Favorita</span>' : ''}
        </a>
      </li>`).join('');

    const contagem = document.getElementById('contagem');
    if (encontradas.length === 0) {
      contagem.textContent = filtro.categoria === 'favoritas' && !termo
        ? 'Você ainda não guardou nenhuma receita favorita. Abra uma receita e toque em "Guardar nas favoritas".'
        : 'Nenhuma receita encontrada. Tente outra palavra.';
    } else {
      contagem.textContent = encontradas.length === 1
        ? '1 receita encontrada'
        : encontradas.length + ' receitas encontradas';
    }
  }

  /* ---------- Tela: uma receita ---------- */

  const VELOCIDADES = [
    [0.7, 'Bem devagar'],
    [0.9, 'Devagar'],
    [1, 'Normal'],
    [1.2, 'Mais rápido']
  ];

  function textoFavorito(fav) {
    return fav ? '⭐ Está nas favoritas' : '☆ Guardar nas favoritas';
  }

  function renderReceita(r) {
    const fav = ehFavorita(r.id);

    app.innerHTML = `
      <nav class="navegacao" aria-label="Navegação">
        <a class="botao botao-voltar" href="#/">← Voltar para as receitas</a>
      </nav>

      <article class="receita">
        <header class="receita-cabecalho" data-seg="titulo">
          <span class="receita-emoji" aria-hidden="true">${r.emoji}</span>
          <h1>${esc(r.nome)}</h1>
          <ul class="receita-info">
            <li>⏱ <strong>Tempo:</strong> ${esc(r.tempo)}</li>
            <li>🍽 <strong>Rende:</strong> ${esc(r.porcoes)}</li>
            <li>📶 <strong>Dificuldade:</strong> ${esc(r.dificuldade)}</li>
          </ul>
          <button type="button" class="botao botao-favorito" id="botao-favorito"
                  aria-pressed="${fav}">${textoFavorito(fav)}</button>
        </header>

        <section class="painel-voz" aria-label="Ouvir a receita">
          ${Leitor.suportado ? `
            <div class="painel-botoes">
              <button type="button" class="botao botao-principal" id="ouvir">🔊 Ouvir receita</button>
              <button type="button" class="botao" id="pausar" hidden>⏸ Pausar</button>
              <button type="button" class="botao" id="parar" hidden>⏹ Parar</button>
            </div>
            <div class="campo-velocidade">
              <label for="velocidade">Velocidade da voz</label>
              <select id="velocidade">
                ${VELOCIDADES.map(([v, t]) => `
                  <option value="${v}" ${v === prefs.velocidade ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
          ` : `
            <p class="aviso">Este navegador não consegue ler em voz alta.
            Tente abrir o site no Google Chrome, no Microsoft Edge ou no Safari.</p>
          `}
          <a class="botao botao-destaque botao-largo" href="#/receita/${esc(r.id)}/passo/1">
            👩‍🍳 Cozinhar passo a passo
          </a>
        </section>

        <section class="bloco" aria-labelledby="titulo-ingredientes">
          <h2 id="titulo-ingredientes" data-seg="titulo-ing">Ingredientes</h2>
          <p class="explicacao">Marque cada ingrediente depois de separá-lo.</p>
          <ul class="ingredientes">
            ${r.ingredientes.map((ing, i) => `
              <li data-seg="ing-${i}">
                <label>
                  <input type="checkbox">
                  <span>${esc(ing)}</span>
                </label>
              </li>`).join('')}
          </ul>
        </section>

        <section class="bloco" aria-labelledby="titulo-preparo">
          <h2 id="titulo-preparo" data-seg="titulo-prep">Modo de preparo</h2>
          <ol class="passos">
            ${r.preparo.map((passo, i) => `
              <li data-seg="passo-${i}">
                <p>${esc(passo)}</p>
                ${Leitor.suportado ? `
                  <button type="button" class="botao botao-pequeno" data-ouvir-passo="${i}">
                    🔊 Ouvir este passo
                  </button>` : ''}
              </li>`).join('')}
          </ol>
        </section>

        ${r.dica ? `
          <aside class="dica" data-seg="dica">
            <h2>💡 Dica</h2>
            <p>${esc(r.dica)}</p>
          </aside>` : ''}
      </article>
    `;

    document.getElementById('botao-favorito').addEventListener('click', (e) => {
      const agora = alternarFavorita(r.id);
      e.currentTarget.setAttribute('aria-pressed', String(agora));
      e.currentTarget.textContent = textoFavorito(agora);
      anunciar(agora ? 'Receita guardada nas favoritas' : 'Receita tirada das favoritas');
    });

    if (Leitor.suportado) ligarControlesDeVoz(r);
    focarTitulo();
  }

  function segmentosDaReceita(r) {
    const segs = [
      { id: 'titulo', texto: `${r.nome}. Rende ${r.porcoes}. Tempo de preparo: ${r.tempo}.` },
      { id: 'titulo-ing', texto: 'Ingredientes.' }
    ];
    r.ingredientes.forEach((ing, i) => segs.push({ id: 'ing-' + i, texto: ing + '.' }));
    segs.push({ id: 'titulo-prep', texto: 'Modo de preparo.' });
    r.preparo.forEach((p, i) => segs.push({ id: 'passo-' + i, texto: `Passo ${i + 1}. ${p}` }));
    if (r.dica) segs.push({ id: 'dica', texto: 'Dica: ' + r.dica });
    return segs;
  }

  function ligarControlesDeVoz(r) {
    const botaoOuvir = document.getElementById('ouvir');
    const botaoPausar = document.getElementById('pausar');
    const botaoParar = document.getElementById('parar');

    function limparDestaque() {
      app.querySelectorAll('.lendo').forEach((el) => el.classList.remove('lendo'));
    }

    function destacar(segmento) {
      limparDestaque();
      const el = app.querySelector(`[data-seg="${segmento.id}"]`);
      if (el) {
        el.classList.add('lendo');
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }

    function estadoLendo(lendo) {
      botaoOuvir.hidden = lendo;
      botaoPausar.hidden = !lendo;
      botaoParar.hidden = !lendo;
      botaoPausar.textContent = '⏸ Pausar';
      if (!lendo) limparDestaque();
    }

    function ler(segmentos) {
      estadoLendo(true);
      Leitor.falar(segmentos, {
        aoMudar: destacar,
        aoFim: () => {
          estadoLendo(false);
          botaoOuvir.focus({ preventScroll: true });
        }
      });
      botaoParar.focus({ preventScroll: true });
    }

    botaoOuvir.addEventListener('click', () => ler(segmentosDaReceita(r)));

    botaoPausar.addEventListener('click', () => {
      if (Leitor.pausado) {
        Leitor.continuar();
        botaoPausar.textContent = '⏸ Pausar';
      } else {
        Leitor.pausar();
        botaoPausar.textContent = '▶ Continuar';
      }
    });

    botaoParar.addEventListener('click', () => Leitor.parar());

    app.querySelectorAll('[data-ouvir-passo]').forEach((botao) => {
      botao.addEventListener('click', () => {
        const i = Number(botao.dataset.ouvirPasso);
        ler([{ id: 'passo-' + i, texto: `Passo ${i + 1}. ${r.preparo[i]}` }]);
      });
    });

    document.getElementById('velocidade').addEventListener('change', (e) => {
      prefs.velocidade = Number(e.target.value);
      armazenamento.gravar('cf-velocidade', prefs.velocidade);
    });
  }

  /* ---------- Tela: passo a passo ---------- */

  function irParaPasso(r, alvo) {
    // replace: o botão "voltar" do navegador sai do passo a passo de uma vez
    location.replace(`#/receita/${r.id}/passo/${alvo}`);
  }

  function renderPasso(r, n) {
    const total = r.preparo.length;
    const ultimo = n === total;
    emModoPasso = true;
    manterTelaLigada();

    app.innerHTML = `
      <div class="modo-passo">
        <nav class="navegacao" aria-label="Navegação">
          <a class="botao botao-voltar" href="#/receita/${esc(r.id)}">← Sair do passo a passo</a>
        </nav>

        <h1 class="passo-receita">${esc(r.nome)}</h1>
        <p class="passo-contador">Passo ${n} de ${total}</p>
        <div class="barra" role="progressbar" aria-label="Progresso da receita"
             aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${n}">
          <span style="width:${Math.round((n / total) * 100)}%"></span>
        </div>

        <p class="passo-texto" id="passo-texto">${esc(r.preparo[n - 1])}</p>

        <div class="passo-controles">
          <button type="button" class="botao" id="anterior" ${n === 1 ? 'disabled' : ''}>← Anterior</button>
          ${Leitor.suportado ? '<button type="button" class="botao botao-principal" id="repetir">🔁 Ouvir de novo</button>' : ''}
          <button type="button" class="botao botao-destaque" id="proximo">
            ${ultimo ? '✔ Terminar' : 'Próximo →'}
          </button>
        </div>

        ${Comandos.suportado && Leitor.suportado ? `
          <div class="comandos">
            <button type="button" class="botao" id="botao-comandos" aria-pressed="false">🎤 Ligar comandos de voz</button>
            <p class="explicacao">Com os comandos ligados, espere a voz terminar e diga
            <strong>“próximo”</strong>, <strong>“voltar”</strong>,
            <strong>“repetir”</strong> ou <strong>“parar”</strong>.</p>
          </div>` : ''}

        <details class="ingredientes-rapido">
          <summary>Ver os ingredientes</summary>
          <ul>${r.ingredientes.map((ing) => `<li>${esc(ing)}</li>`).join('')}</ul>
        </details>
      </div>
    `;

    function falarPasso() {
      if (!Leitor.suportado) return;
      Comandos.pausar();
      Leitor.falar(
        [{ id: 'passo', texto: `Passo ${n} de ${total}. ${r.preparo[n - 1]}` }],
        { aoFim: () => Comandos.retomar() }
      );
    }

    function avancar() {
      if (ultimo) location.replace(`#/receita/${r.id}/passo/fim`);
      else irParaPasso(r, n + 1);
    }

    function voltar() {
      if (n > 1) irParaPasso(r, n - 1);
    }

    document.getElementById('anterior').addEventListener('click', voltar);
    document.getElementById('proximo').addEventListener('click', avancar);
    const botaoRepetir = document.getElementById('repetir');
    if (botaoRepetir) botaoRepetir.addEventListener('click', falarPasso);

    const botaoComandos = document.getElementById('botao-comandos');
    if (botaoComandos) {
      atualizarBotaoComandos();
      botaoComandos.addEventListener('click', () => {
        if (Comandos.ativo) {
          Comandos.desligar();
          anunciar('Comandos de voz desligados');
        } else {
          Comandos.ligar();
          anunciar('Comandos de voz ligados');
        }
        atualizarBotaoComandos();
      });
    }

    Comandos.aoComando = (texto) => {
      if (/proximo|avanca|seguinte|continua/.test(texto)) avancar();
      else if (/volta|anterior/.test(texto)) voltar();
      else if (/repet|de novo|outra vez/.test(texto)) falarPasso();
      else if (/\bpar(a|ar)\b|chega|silencio/.test(texto)) Leitor.parar();
    };

    window.scrollTo(0, 0);
    const textoPasso = document.getElementById('passo-texto');
    textoPasso.setAttribute('tabindex', '-1');
    textoPasso.focus({ preventScroll: true });

    falarPasso();
  }

  function renderFim(r) {
    sairModoPasso();
    app.innerHTML = `
      <section class="fim">
        <p class="fim-emoji" aria-hidden="true">🎉</p>
        <h1>Pronto! Bom apetite!</h1>
        <p>Você terminou a receita de <strong>${esc(r.nome)}</strong>.</p>
        <div class="painel-botoes">
          <a class="botao botao-principal" href="#/receita/${esc(r.id)}">Voltar para a receita</a>
          <a class="botao" href="#/">Ver outras receitas</a>
        </div>
      </section>
    `;
    focarTitulo();
    if (Leitor.suportado) {
      Leitor.falar([{ id: 'fim', texto: 'Pronto! Receita concluída. Bom apetite!' }]);
    }
  }

  function renderNaoEncontrada() {
    app.innerHTML = `
      <section class="fim">
        <h1>Receita não encontrada</h1>
        <p>Essa receita não existe ou mudou de endereço.</p>
        <a class="botao botao-principal" href="#/">Ver todas as receitas</a>
      </section>
    `;
    focarTitulo();
  }

  /* ---------- Tela: contato ---------- */

  const LIMITE_MENSAGEM = 1000;

  const ASSUNTOS = [
    'Sugestão de receita',
    'Dúvida sobre uma receita',
    'Problema no site',
    'Outro assunto'
  ];

  // Cada regra devolve '' quando está tudo certo, ou a mensagem de erro.
  const REGRAS = {
    nome(valor) {
      const v = valor.trim();
      if (!v) return 'Escreva o seu nome.';
      if (v.length < 2) return 'O nome precisa ter pelo menos 2 letras.';
      if (/\d/.test(v)) return 'O nome não deve ter números.';
      return '';
    },
    email(valor) {
      const v = valor.trim();
      if (!v) return 'Escreva o seu e-mail.';
      if (/\s/.test(v)) return 'O e-mail não pode ter espaços.';
      const formato = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;
      if (!formato.test(v) || v.includes('..')) {
        return 'Confira o e-mail. Ele deve ser parecido com nome@exemplo.com.br';
      }
      return '';
    },
    telefone(valor) {
      const digitos = valor.replace(/\D/g, '');
      if (!digitos) return ''; // opcional
      if (digitos.length < 10 || digitos.length > 11) {
        return 'Confira o telefone. Escreva o DDD e o número, por exemplo (11) 91234-5678.';
      }
      return '';
    },
    assunto(valor) {
      return valor ? '' : 'Escolha um assunto.';
    },
    mensagem(valor) {
      const v = valor.trim();
      if (!v) return 'Escreva a sua mensagem.';
      if (v.length < 10) return 'A mensagem está muito curta. Escreva pelo menos 10 letras.';
      if (v.length > LIMITE_MENSAGEM) return `A mensagem passou do limite de ${LIMITE_MENSAGEM} letras.`;
      return '';
    }
  };

  const ROTULOS = {
    nome: 'Seu nome',
    email: 'Seu e-mail',
    telefone: 'Telefone',
    assunto: 'Assunto',
    mensagem: 'Mensagem'
  };

  function formatarTelefone(valor) {
    const d = valor.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d.length ? `(${d}` : '';
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }

  function campoHTML(id, rotulo, obrigatorio, controle, ajuda) {
    const ajudaId = ajuda ? `ajuda-${id}` : '';
    return `
      <div class="campo">
        <label for="${id}">${rotulo}
          <span class="${obrigatorio ? 'obrigatorio' : 'opcional'}">${obrigatorio ? '(obrigatório)' : '(opcional)'}</span>
        </label>
        ${ajuda ? `<p class="explicacao" id="${ajudaId}">${ajuda}</p>` : ''}
        ${controle.replace('{{descricao}}', `aria-describedby="${(ajudaId + ' erro-' + id).trim()}"`)}
        <p class="erro" id="erro-${id}" hidden></p>
      </div>`;
  }

  function renderContato() {
    app.innerHTML = `
      <nav class="navegacao" aria-label="Navegação">
        <a class="botao botao-voltar" href="#/">← Voltar para as receitas</a>
      </nav>

      <section class="contato">
        <h1>Fale conosco</h1>
        <p>Mande uma sugestão de receita, uma dúvida ou um recado.
        Os campos marcados como <strong>obrigatório</strong> precisam ser preenchidos.</p>

        <div class="resumo-erros" id="resumo-erros" tabindex="-1" hidden>
          <h2>Falta corrigir alguns campos:</h2>
          <ul></ul>
        </div>

        <form id="form-contato" class="formulario" novalidate>
          ${campoHTML('nome', 'Seu nome', true,
            '<input id="nome" name="nome" type="text" autocomplete="name" required {{descricao}}>')}

          ${campoHTML('email', 'Seu e-mail', true,
            '<input id="email" name="email" type="email" inputmode="email" autocomplete="email" required {{descricao}}>',
            'Vamos responder neste e-mail. Exemplo: maria@exemplo.com.br')}

          ${campoHTML('telefone', 'Telefone', false,
            '<input id="telefone" name="telefone" type="tel" inputmode="numeric" autocomplete="tel-national" {{descricao}}>',
            'Com DDD. Exemplo: (11) 91234-5678')}

          ${campoHTML('assunto', 'Assunto', true, `
            <select id="assunto" name="assunto" required {{descricao}}>
              <option value="">Escolha uma opção</option>
              ${ASSUNTOS.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join('')}
            </select>`)}

          ${campoHTML('mensagem', 'Mensagem', true,
            `<textarea id="mensagem" name="mensagem" rows="6" maxlength="${LIMITE_MENSAGEM + 50}" required {{descricao}}></textarea>
             <p class="contador" id="contador-mensagem" aria-live="polite">0 de ${LIMITE_MENSAGEM} letras</p>`)}

          <!-- Campo invisível contra robôs de spam: pessoas não o veem nem preenchem -->
          <div class="armadilha" aria-hidden="true">
            <label for="site">Não preencha este campo</label>
            <input id="site" name="site" type="text" tabindex="-1" autocomplete="off">
          </div>

          <p class="erro-envio" id="erro-envio" role="alert" hidden></p>

          <button type="submit" class="botao botao-destaque botao-largo" id="enviar">✉ Enviar mensagem</button>
        </form>
      </section>
    `;

    const form = document.getElementById('form-contato');
    const campos = Object.keys(REGRAS).map((nome) => form.elements[nome]);
    const tocados = new Set();

    function mostrarErro(campo, mensagem) {
      const caixaErro = document.getElementById('erro-' + campo.id);
      caixaErro.textContent = mensagem ? '⚠ ' + mensagem : '';
      caixaErro.hidden = !mensagem;
      campo.setAttribute('aria-invalid', mensagem ? 'true' : 'false');
      campo.closest('.campo').classList.toggle('com-erro', !!mensagem);
    }

    function validarCampo(campo) {
      const mensagem = REGRAS[campo.name](campo.value);
      mostrarErro(campo, mensagem);
      return mensagem;
    }

    // Valida quando a pessoa sai do campo, e corrige em tempo real depois disso
    campos.forEach((campo) => {
      campo.addEventListener('blur', () => {
        if (campo.value.trim() || tocados.has(campo.name)) {
          tocados.add(campo.name);
          validarCampo(campo);
        }
      });
      campo.addEventListener(campo.tagName === 'SELECT' ? 'change' : 'input', () => {
        if (tocados.has(campo.name)) validarCampo(campo);
      });
    });

    const telefone = form.elements.telefone;
    telefone.addEventListener('input', () => {
      telefone.value = formatarTelefone(telefone.value);
    });

    const mensagem = form.elements.mensagem;
    const contador = document.getElementById('contador-mensagem');
    mensagem.addEventListener('input', () => {
      const total = mensagem.value.trim().length;
      contador.textContent = `${total} de ${LIMITE_MENSAGEM} letras`;
      contador.classList.toggle('passou', total > LIMITE_MENSAGEM);
    });

    form.addEventListener('submit', async (evento) => {
      evento.preventDefault();
      const erroEnvio = document.getElementById('erro-envio');
      erroEnvio.hidden = true;

      const erros = [];
      campos.forEach((campo) => {
        tocados.add(campo.name);
        const msg = validarCampo(campo);
        if (msg) erros.push({ campo, msg });
      });

      const resumo = document.getElementById('resumo-erros');
      if (erros.length) {
        resumo.querySelector('ul').innerHTML = erros.map(({ campo, msg }) =>
          `<li><a href="#${campo.id}" data-ir-para="${campo.id}">${ROTULOS[campo.name]}: ${esc(msg)}</a></li>`
        ).join('');
        resumo.querySelectorAll('[data-ir-para]').forEach((link) => {
          link.addEventListener('click', (e) => {
            e.preventDefault(); // não muda o endereço da página
            const alvo = document.getElementById(link.dataset.irPara);
            alvo.scrollIntoView({ block: 'center' });
            alvo.focus();
          });
        });
        resumo.hidden = false;
        resumo.scrollIntoView({ block: 'start' });
        resumo.focus({ preventScroll: true });
        return;
      }
      resumo.hidden = true;

      const dados = {
        nome: form.elements.nome.value.trim(),
        email: form.elements.email.value.trim(),
        telefone: form.elements.telefone.value.trim(),
        assunto: form.elements.assunto.value,
        mensagem: form.elements.mensagem.value.trim()
      };

      // Robô preencheu o campo invisível: finge que enviou e não faz nada
      if (form.elements.site.value) {
        renderContatoEnviado(dados, 'demo');
        return;
      }

      const botao = document.getElementById('enviar');
      botao.disabled = true;
      botao.textContent = 'Enviando…';

      try {
        if (CONTATO.endpoint) {
          const resposta = await fetch(CONTATO.endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(dados)
          });
          if (!resposta.ok) throw new Error('Falha no envio');
          renderContatoEnviado(dados, 'enviado');
        } else if (CONTATO.email) {
          const corpo = `Nome: ${dados.nome}\nE-mail: ${dados.email}\n` +
            (dados.telefone ? `Telefone: ${dados.telefone}\n` : '') + `\n${dados.mensagem}`;
          window.location.href = `mailto:${CONTATO.email}` +
            `?subject=${encodeURIComponent('[Cozinha Falada] ' + dados.assunto)}` +
            `&body=${encodeURIComponent(corpo)}`;
          renderContatoEnviado(dados, 'email');
        } else {
          renderContatoEnviado(dados, 'demo');
        }
      } catch (e) {
        botao.disabled = false;
        botao.textContent = '✉ Enviar mensagem';
        erroEnvio.textContent = '⚠ Não foi possível enviar agora. Confira a sua internet e tente de novo em alguns minutos.';
        erroEnvio.hidden = false;
      }
    });

    focarTitulo();
  }

  function renderContatoEnviado(dados, modo) {
    const textos = {
      enviado: `Recebemos a sua mensagem e vamos responder no e-mail <strong>${esc(dados.email)}</strong>.`,
      email: 'O seu aplicativo de e-mail foi aberto com a mensagem pronta. <strong>Toque em Enviar</strong> nele para concluir.',
      demo: 'A mensagem foi conferida e está correta. (O site está em modo demonstração: ainda não há um destino configurado para receber mensagens.)'
    };
    app.innerHTML = `
      <section class="fim">
        <p class="fim-emoji" aria-hidden="true">✅</p>
        <h1>Obrigado, ${esc(dados.nome.split(' ')[0])}!</h1>
        <p>${textos[modo]}</p>
        <div class="painel-botoes">
          <a class="botao botao-principal" href="#/">Ver as receitas</a>
        </div>
      </section>
    `;
    focarTitulo();
  }

  /* ---------- Navegação entre telas ---------- */

  function rotear() {
    // Âncoras internas (como o link "Pular para o conteúdo") não trocam de tela
    if (location.hash && !location.hash.startsWith('#/')) return;
    Leitor.parar(true);
    const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);

    if (partes[0] === 'contato') {
      sairModoPasso();
      renderContato();
      return;
    }

    if (partes[0] === 'receita' && partes[1]) {
      const receita = RECEITAS.find((r) => r.id === partes[1]);
      if (!receita) {
        sairModoPasso();
        renderNaoEncontrada();
        return;
      }
      if (partes[2] === 'passo') {
        if (partes[3] === 'fim') {
          renderFim(receita);
          return;
        }
        let n = parseInt(partes[3], 10);
        if (!(n >= 1 && n <= receita.preparo.length)) n = 1;
        renderPasso(receita, n);
        return;
      }
      sairModoPasso();
      renderReceita(receita);
      return;
    }

    sairModoPasso();
    renderLista();
  }

  aplicarPrefs();
  window.addEventListener('hashchange', rotear);
  rotear();
})();
