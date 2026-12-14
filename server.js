// server.js v6 — Express. Serve o index.html e as rotas de IA (suspeito, Inspetor, grupo, acusação) e do mapa. A chave NUNCA vai ao navegador.
const express = require('express');
const path = require('path');
const fs = require('fs');
const HIST = require('./historias'); // registro das histórias (historias/<id>/historia.js)

const app = express();
app.set('trust proxy', 1); // Railway fica atrás de proxy: necessário para pegar o IP real
require('./sala')(app, express, HIST); // multiplayer cooperativo (/api/sala/*): vem ANTES do parser global de 20kb, pois usa um limite maior
app.use(express.json({ limit: '20kb' }));
// Só o index.html é público. Os historia.js (com a solução) nunca são servidos; do navegador só vai o cliente.js de cada história.
app.get('/', (_, res) => res.sendFile(path.join(__dirname, 'index.html')));
// Parte visual (mapa, avatares) da história: sem segredos. Só ids registrados em historias/index.js.
app.get('/historias/:id/cliente.js', (req, res) => {
  if (!HIST.IDS.includes(req.params.id)) return res.status(404).end();
  res.sendFile(path.join(__dirname, 'historias', req.params.id, 'cliente.js'));
});
// Fotos dos personagens: coloque fotos/<história>/<id>.jpg (os ids estão em historia.js; o Inspetor é sempre anibal).
app.use('/fotos', express.static(path.join(__dirname, 'fotos'), { maxAge: '1d' }));
app.use('/locais', express.static(path.join(__dirname, 'locais'), { maxAge: '1d' }));
app.use('/capas', express.static(path.join(__dirname, 'capas'), { maxAge: '1d' })); // capa de cada história no menu: capas/<id>.jpg // fotos dos lugares: locais/<id>.jpg
// Fotos: fotos/<história>/<id>.jpg e locais/<história>/<id>.jpg. A história padrão também aceita os arquivos soltos (fotos/<id>.jpg).
const arquivoDe = (pasta, id, hid) => {
  for (const d of hid === HIST.PADRAO ? [hid, ''] : [hid])
    for (const e of ['jpg', 'jpeg', 'png', 'webp'])
      if (fs.existsSync(path.join(__dirname, pasta, d, id + '.' + e))) return '/' + pasta + '/' + (d ? d + '/' : '') + id + '.' + e;
  return null; // sem arquivo: o app usa o desenho (SVG) como reserva
};
const fotoDe = (id, hid) => arquivoDe('fotos', id, hid);

// ---- Rate limit por IP (em memória) ----
const hits = new Map();
const limite = (rota, max) => (req, res, next) => {
  const k = rota + req.ip, agora = Date.now();
  const h = (hits.get(k) || []).filter(t => agora - t < 60000);
  if (h.length >= max) return res.status(429).json({ erro: 'Calma, detetive! Muitas ações seguidas. Aguarde um minuto.' });
  h.push(agora); hits.set(k, h); next();
};
setInterval(() => hits.clear(), 600000);

// ---- IAs: tenta uma por vez; se der erro, limite, timeout ou resposta vazia, passa para a próxima ----
// Chaves (só entram na lista as que existirem): ANTHROPIC_API_KEY, GEMINI_API_KEY, XAI_API_KEY (Grok), COHERE_API_KEY, GROQ_API_KEY, MISTRAL_API_KEY.
// Ordem padrão: claude, gemini, grok, cohere, groq, mistral. Para mudar: AI_ORDER=gemini,grok,cohere,claude
// Modelos podem ser trocados por MODEL_NAME, GEMINI_MODEL, GROK_MODEL, COHERE_MODEL, GROQ_MODEL e MISTRAL_MODEL.
const ESPERA = +process.env.AI_TIMEOUT_MS || 20000;
async function post(url, headers, body) {
  const r = await fetch(url, {
    method: 'POST', headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body), signal: AbortSignal.timeout(ESPERA)
  });
  if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 300));
  return r.json();
}
const PROV = {
  claude: {
    key: process.env.ANTHROPIC_API_KEY, model: process.env.MODEL_NAME || 'claude-haiku-5-5',
    run: async (k, m, system, msgs, max) => {
      const d = await post('https://api.anthropic.com/v1/messages',
        { 'x-api-key': k, 'anthropic-version': '2023-06-01' }, { model: m, max_tokens: max, system, messages: msgs });
      return (d.content || []).map(b => b.text || '').join('');
    }
  },
  gemini: {
    key: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || 'gemini-flash-latest',
    run: async (k, m, system, msgs, max) => {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, h = { 'x-goog-api-key': k };
      // Modelos Gemini recentes "pensam" antes de responder e isso estourava o tempo limite. Nível "low" = rápido.
      // Para mudar: GEMINI_THINKING=minimal|low|medium|high|off
      const nivel = (process.env.GEMINI_THINKING || 'low').toLowerCase();
      const corpo = extra => ({
        systemInstruction: { parts: [{ text: system }] },
        contents: msgs.map(x => ({ role: x.role === 'assistant' ? 'model' : 'user', parts: [{ text: x.content }] })),
        generationConfig: { maxOutputTokens: Math.max(max * 4, 1500), ...extra }
      });
      let d;
      try { d = await post(url, h, corpo(nivel === 'off' ? {} : { thinkingConfig: { thinkingLevel: nivel } })); }
      catch (e) { // modelo que não aceita esse parâmetro: tenta de novo sem ele
        if (/^400/.test(e.message) && /think/i.test(e.message)) d = await post(url, h, corpo({})); else throw e;
      }
      return (((d.candidates || [])[0] || {}).content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
    }
  },
  grok: {
    key: process.env.XAI_API_KEY || process.env.GROK_API_KEY, model: process.env.GROK_MODEL || 'grok-4-1-fast-non-reasoning',
    run: async (k, m, system, msgs, max) => {
      const d = await post('https://api.x.ai/v1/chat/completions', { authorization: 'Bearer ' + k },
        { model: m, max_tokens: max, messages: [{ role: 'system', content: system }, ...msgs] });
      return ((d.choices || [])[0] || {}).message?.content || '';
    }
  },
  groq: {
    key: process.env.GROQ_API_KEY, model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
    run: async (k, m, system, msgs, max) => {
      // gpt-oss "pensa" antes de responder; esforço baixo + mais tokens evita resposta vazia
      const gpt = /gpt-oss/i.test(m);
      const d = await post('https://api.groq.com/openai/v1/chat/completions', { authorization: 'Bearer ' + k },
        { model: m, max_tokens: gpt ? Math.max(max * 4, 1500) : max, ...(gpt ? { reasoning_effort: 'low' } : {}),
          messages: [{ role: 'system', content: system }, ...msgs] });
      return ((d.choices || [])[0] || {}).message?.content || '';
    }
  },
  mistral: {
    key: process.env.MISTRAL_API_KEY, model: process.env.MISTRAL_MODEL || 'mistral-small-latest',
    run: async (k, m, system, msgs, max) => {
      const d = await post('https://api.mistral.ai/v1/chat/completions', { authorization: 'Bearer ' + k },
        { model: m, max_tokens: max, messages: [{ role: 'system', content: system }, ...msgs] });
      return ((d.choices || [])[0] || {}).message?.content || '';
    }
  },
  cohere: {
    key: process.env.COHERE_API_KEY, model: process.env.COHERE_MODEL || 'command-a-plus-05-2026',
    run: async (k, m, system, msgs, max) => {
      const corpo = extra => ({ model: m, max_tokens: max, messages: [{ role: 'system', content: system }, ...msgs], ...extra });
      const h = { authorization: 'Bearer ' + k };
      let d;
      try { d = await post('https://api.cohere.com/v2/chat', h, corpo({ thinking: { type: 'disabled' } })); }
      catch (e) { // modelo sem "thinking": tenta de novo sem o parâmetro
        if (/^400/.test(e.message) && /think/i.test(e.message)) d = await post('https://api.cohere.com/v2/chat', h, corpo({})); else throw e;
      }
      return ((d.message || {}).content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    }
  }
};
const ORDEM = (process.env.AI_ORDER || 'claude,gemini,grok,cohere,groq,mistral').split(',').map(x => x.trim().toLowerCase())
  .filter((n, i, a) => PROV[n] && a.indexOf(n) === i);
const ativas = ORDEM.filter(n => PROV[n].key);
if (ativas.length) console.log('IAs ativas, em ordem:', ativas.join(' → '));
else console.warn('⚠️  Nenhuma chave de IA definida (ANTHROPIC_API_KEY, GEMINI_API_KEY, XAI_API_KEY, COHERE_API_KEY, GROQ_API_KEY ou MISTRAL_API_KEY).');

// Quem falhou vai para o fim da fila: chave recusada 30 min, timeout 3 min, outros erros 1 min.
// Assim o jogador não espera o timeout (ou um erro certo) a cada mensagem.
const castigo = {};
const pausa = ms => new Promise(r => setTimeout(r, ms));
const status = e => (e.message.match(/^\d{3}/) || [e.name === 'TimeoutError' ? 'timeout' : 'erro'])[0];
const chaveRuim = e => /^(401|403)|incorrect api key|invalid api key|api key not valid|api_key_invalid/i.test(e.message);
const pena = e => chaveRuim(e) ? 1800000 : e.name === 'TimeoutError' ? 180000 : 60000;
const temporario = e => /^(429|5\d\d)/.test(e.message); // limite de uso ou instabilidade: vale uma 2ª tentativa
async function ia(system, messages, max) {
  const livre = n => (castigo[n] || 0) < Date.now();
  const fila = [...ativas.filter(livre), ...ativas.filter(n => !livre(n))];
  if (!fila.length) throw new Error('Nenhuma chave de IA configurada.');
  const erros = [], resumo = [];
  for (const n of fila) {
    for (let tent = 1; tent <= 2; tent++) {
      try {
        const t = String(await PROV[n].run(PROV[n].key, PROV[n].model, system, messages, max) || '').trim();
        if (!t) throw new Error('resposta vazia');
        castigo[n] = 0;
        if (n !== fila[0] || erros.length) console.log('IA que respondeu:', n);
        return t;
      } catch (e) {
        if (tent === 1 && temporario(e)) { await pausa(700); continue; }
        castigo[n] = Date.now() + pena(e);
        if (chaveRuim(e)) console.warn('⚠️  A chave de ' + n + ' foi recusada. Confira a variável de ambiente no Railway.');
        erros.push(n + ' (' + e.message.slice(0, 200) + ')');
        resumo.push(n + ' ' + status(e));
        console.warn('IA falhou:', erros[erros.length - 1]);
        break;
      }
    }
  }
  const err = new Error('Todas as IAs falharam: ' + erros.join(' | '));
  err.resumo = resumo.join(' · '); // só nome da IA e código, sem chave nem texto da API
  throw err;
}

// Tira gestos entre *asteriscos* e tags internas ([[CONFESSA]] etc.) do texto das IAs.
const semGestos = t => String(t || '').replace(/\[\[[A-Z]+\]\]/g, '').replace(/\*[^*\n]*\*/g, ' ').replace(/\*/g, '')
  .replace(/[ \t]{2,}/g, ' ').replace(/ *\n */g, '\n').trim();

// Últimas 12 mensagens + mensagem atual; garante começar por "user" e alternar papéis.
// Respostas antigas da IA entram sem gestos, para o estilo antigo não ser copiado.
function monta(hist, msg) {
  const m = (Array.isArray(hist) ? hist : []).slice(-12)
    .filter(x => x && typeof x === 'object')
    .map(x => x.r === 'u'
      ? { role: 'user', content: String(x.t || '').trim().slice(0, 800) }
      : { role: 'assistant', content: semGestos(x.t).slice(0, 800) })
    .filter(x => x.content);
  m.push({ role: 'user', content: msg });
  while (m[0].role !== 'user') m.shift();
  return m.reduce((o, x) => {
    if (o.length && o[o.length - 1].role === x.role) o[o.length - 1].content += '\n' + x.content;
    else o.push(x);
    return o;
  }, []);
}
const ids = (a, H) => (Array.isArray(a) ? a : []).map(Number).filter(n => H.pistas.some(p => p.id === n));
const texto = v => String(v || '').trim().slice(0, 500);
// Prova mostrada pelo detetive: só vale se ele já a descobriu (id dentro de "found"). O texto da prova vem sempre do servidor.
const provaDe = (v, f, H) => { const n = Number(v); return n && f.includes(n) ? H.pista(n) : null; };
const mostradasDe = (v, f) => [...new Set((Array.isArray(v) ? v : []).map(Number))].filter(n => f.includes(n));
const erro = (res, e) => {
  console.error(e.message);
  res.status(500).json({ erro: 'O detetive perdeu o fio da meada. Tente de novo em instantes.', detalhe: e.resumo || '' });
};

// Toda chamada /api diz de qual história é (campo "h" no corpo ou ?h= na URL). Sem "h", vale a história padrão.
app.use('/api', (req, res, next) => {
  const id = String((req.body && req.body.h) || (req.query && req.query.h) || HIST.PADRAO);
  req.hid = id; req.H = HIST.carrega(id);
  if (!req.H) return res.status(400).json({ erro: 'História desconhecida.' });
  next();
});
const capaDe = id => { for (const e of ['jpg', 'jpeg', 'png', 'webp']) if (fs.existsSync(path.join(__dirname, 'capas', id + '.' + e))) return '/capas/' + id + '.' + e; return null; };
app.get('/api/historias', (_, res) => res.json({ padrao: HIST.PADRAO, lista: HIST.lista().map(x => ({ ...x, capa: capaDe(x.id) })) }));

app.get('/api/caso', (req, res) => {
  const H = req.H, c = H.publico();
  c.contatos.forEach(x => { x.foto = fotoDe(x.id, req.hid); });
  c.locais = {};
  (H.LOCAIS || []).forEach(id => { c.locais[id] = arquivoDe('locais', id, req.hid); });
  res.json(c);
});

// Mapa: olhar de perto um ponto (sem IA: o servidor decide o que há ali) e pegar os palpites do Inspetor.
app.post('/api/examinar', limite('exam', 80), (req, res) => {
  const H = req.H, r = H.examinar(String(req.body.det || ''), ids(req.body.found, H));
  if (!r) return res.status(400).json({ erro: 'Ponto desconhecido.' });
  res.json(r);
});
app.post('/api/mapa', limite('mapa', 80), (req, res) => res.json(req.H.mapa(ids(req.body.found, req.H))));

// Conversa com um suspeito (cada um tem seu próprio prompt)
app.post('/api/chat', limite('chat', 25), async (req, res) => {
  try {
    const H = req.H;
    const { id, msg, hist, found } = req.body, t = texto(msg), f = ids(found, H);
    const pv = provaDe(req.body.prova, f, H), mo = mostradasDe(req.body.mostradas, f);
    if (pv && !mo.includes(pv.id)) mo.push(pv.id);
    if (!H.suspeitos[id]) return res.status(400).json({ erro: 'Personagem desconhecido.' });
    if (!t && !pv) return res.status(400).json({ erro: 'Escreva uma mensagem.' });
    const out = await ia(H.promptSuspeito(id, f, mo), monta(hist, pv ? H.falaProva(pv, t) : t), 300);
    const r = { texto: semGestos(out) || out.replace(/\[\[[A-Z]+\]\]/g, '').replace(/\*/g, '').trim() };
    if (/\[\[CONFESSA\]\]/.test(out) && id === H.CULPADO) r.confessou = true;
    res.json(r);
  } catch (e) { erro(res, e); }
});

// Narrador (Inspetor): examinar, revistar, testemunhas, dicas e criação do grupo de interrogatório
const PEDIU_GRUPO = /suspeit|quem (eram|era|estava|estavam|circula|mais)|interrog|ouvir (todos|os quatro)|todos juntos|reuni|grupo/i;
app.post('/api/inspetor', limite('insp', 25), async (req, res) => {
  try {
    const H = req.H;
    const { msg, hist, found, dica } = req.body, f = ids(found, H), grupoJa = !!req.body.grupo;
    const t = dica ? 'Inspetor, preciso de uma dica.' : texto(msg);
    if (!t) return res.status(400).json({ erro: 'Escreva uma mensagem.' });
    const out = await ia(H.promptNarrador(f, !!dica, grupoJa), monta(hist, t), 400);
    const m = out.match(/PISTA:\s*(\d+)/i), id = m ? +m[1] : 0;
    let txt = out.replace(/\n?\s*PISTA:.*$/is, '').replace(/\[\[GRUPO\]\]/g, '').trim(), grupo = false;
    if (!grupoJa && !dica) {
      if (/\[\[GRUPO\]\]/.test(out)) grupo = true; // o Inspetor achou melhor reunir todos
      else if (PEDIU_GRUPO.test(t)) { grupo = true; txt += '\n\nCriei um grupo com os quatro para você interrogá-los juntos.'; }
    }
    res.json({ texto: txt, grupo, pista: id && !f.includes(id) && !dica ? H.pista(id) : null });
  } catch (e) { erro(res, e); }
});

// Grupo de interrogatório: uma chamada devolve de 2 a 4 falas, de suspeitos diferentes, que podem acusar e provocar uns aos outros
app.post('/api/grupo', limite('grupo', 25), async (req, res) => {
  try {
    const H = req.H;
    const { msg, hist, found } = req.body, t = texto(msg), f = ids(found, H);
    const pv = provaDe(req.body.prova, f, H), mo = mostradasDe(req.body.mostradas, f);
    if (pv && !mo.includes(pv.id)) mo.push(pv.id);
    if (!t && !pv) return res.status(400).json({ erro: 'Escreva uma mensagem.' });
    const linhas = (Array.isArray(hist) ? hist : []).slice(-14).filter(x => x && typeof x === 'object')
      .map(x => x.r === 'u' ? 'Detetive: ' + String(x.t || '').slice(0, 600)
        : H.suspeitos[x.w] ? H.suspeitos[x.w].nome + ': ' + semGestos(x.t).slice(0, 600) : '').filter(Boolean);
    const conversa = (linhas.length ? 'CONVERSA ATÉ AGORA:\n' + linhas.join('\n') + '\n\n' : '') +
      'NOVA MENSAGEM DO DETETIVE: ' + (pv ? H.falaProva(pv, t, true) : t) + '\n\nResponda agora no formato "id: fala", de 2 a 4 linhas.';
    const out = await ia(H.promptGrupo(f, mo), [{ role: 'user', content: conversa }], 600);
    const falas = [];
    for (const l of out.split('\n').map(x => x.trim()).filter(Boolean)) {
      const m = l.match(new RegExp('^\\W*(' + H.GRUPO.join('|') + ')\\W*[:|\\-–]\\s*(.+)$', 'i'));
      if (m) falas.push({ w: m[1].toLowerCase(), bruto: m[2] });
      else if (falas.length && !/^[\wÀ-ÿ. ]{2,20}\s*:/.test(l)) falas[falas.length - 1].bruto += ' ' + l; // continuação da fala; linha de id desconhecido é descartada
    }
    const r = { falas: falas.slice(0, 4).map(x => ({ w: x.w, t: semGestos(x.bruto) })).filter(x => x.t) };
    if (!r.falas.length) return res.status(500).json({ erro: 'Ninguém respondeu no grupo. Tente de novo.' });
    if (falas.some(x => x.w === H.CULPADO && /\[\[CONFESSA\]\]/.test(x.bruto))) r.confessou = true;
    res.json(r);
  } catch (e) { erro(res, e); }
});

// Acusação: culpado + arma + motivo. O modelo conta argumentos; a decisão é do servidor
app.post('/api/acusar', limite('acusar', 8), async (req, res) => {
  try {
    const H = req.H;
    const { suspeito, tentativa } = req.body, t = texto(req.body.texto), n = Math.min(3, Math.max(1, +tentativa || 1));
    const s = H.suspeitos[suspeito], arma = H.ARMAS.find(x => x.id === req.body.arma), motivo = H.MOTIVOS.find(x => x.id === req.body.motivo);
    if (!s || !s.acusavel) return res.status(400).json({ erro: 'Escolha um suspeito.' });
    if (!arma) return res.status(400).json({ erro: 'Escolha a arma do crime.' });
    if (!motivo) return res.status(400).json({ erro: 'Escolha o motivo.' });
    if (t.length < 10) return res.status(400).json({ erro: 'Explique sua dedução (mínimo 10 caracteres).' });
    const correto = suspeito === H.CULPADO && arma.id === H.ARMA_CERTA && motivo.id === H.MOTIVO_CERTO;
    const out = await ia(H.promptAcusacao(s.nome, arma.nome, motivo.nome, correto), [{ role: 'user', content: 'Minha dedução: ' + t }], 500);
    const args = +(out.match(/ARGS:\s*(\d+)/i) || [0, 0])[1];
    let fala = out.replace(/^.*ARGS:.*\n?/i, '').trim();
    const vitoria = correto && args >= 3, fim = vitoria || n >= 3;
    if (fim) fala += (vitoria ? '\n\n' : '\n\nSuas tentativas acabaram. A verdade era esta:\n\n') + H.SOLUCAO;
    res.json({ texto: fala, vitoria, fim, correto });
  } catch (e) { erro(res, e); }
});

app.listen(process.env.PORT || 3000, () => console.log('Caso Aberto no ar.'));
