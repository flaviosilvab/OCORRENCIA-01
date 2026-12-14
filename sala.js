// sala.js v1 — multiplayer COOPERATIVO. Cada sala tem um código de 5 letras e um estado compartilhado (conversas, provas,
// mapa, quadro). Os navegadores mandam só o que mudou (POST /sync) e recebem o que os outros fizeram por SSE (eventos do servidor).
// Em memória, com cópia em disco (salas.json) para sobreviver a reinícios do servidor. Sem dependências além do Express.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

module.exports = function (app, express, HIST) {
  const ARQ = path.join(process.env.DATA_DIR || __dirname, 'salas.json');
  const ALFA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sem 0/O/1/I, para ditar por voz sem erro
  const MAX_SALAS = 300, MAX_JOG = 8, TTL = 24 * 3600e3;
  const salas = new Map(); // codigo -> { codigo, h, criada, ultima, v, S, jog:[{pid,nome,i,on,oc}], conns:Set }

  const str = (s, n) => String(s == null ? '' : s).slice(0, n);
  const int = x => { const n = parseInt(x, 10); return Number.isFinite(n) ? n : 0; };
  const novoEstado = () => ({ chats: {}, found: [], vis: [], grupo: false, tent: 0, dicas: 0, fim: null, feitas: [], det: [], quadro: { pos: {}, links: [], notas: [] } });
  const norm = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  const idsDe = H => new Set(H.publico().contatos.map(c => c.id).concat('grupo'));

  // ---------- disco ----------
  let sujo = false, tSalva = null;
  const salvaLogo = () => { sujo = true; if (tSalva) return; tSalva = setTimeout(() => { tSalva = null; if (!sujo) return; sujo = false; try { fs.writeFileSync(ARQ, JSON.stringify({ salas: [...salas.values()].map(s => ({ codigo: s.codigo, h: s.h, criada: s.criada, ultima: s.ultima, v: s.v, S: s.S, jog: s.jog.map(j => ({ pid: j.pid, nome: j.nome, i: j.i })) })) })); } catch (e) { /* disco só leitura: segue em memória */ } }, 3000); };
  try {
    const d = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
    (d.salas || []).forEach(s => { if (s && s.codigo && HIST.carrega(s.h) && Date.now() - s.ultima < TTL) salas.set(s.codigo, { ...s, jog: (s.jog || []).map(j => ({ ...j, on: 0, oc: null })), conns: new Set() }); });
  } catch (e) { /* primeira execução */ }
  setInterval(() => { const agora = Date.now(); for (const [c, s] of salas) if (!s.conns.size && agora - s.ultima > TTL) { salas.delete(c); salvaLogo(); } }, 3600e3).unref();

  // ---------- limites simples por IP ----------
  const cont = new Map();
  const limite = (nome, max, janelaMs) => (req, res, next) => {
    const k = nome + ':' + req.ip, agora = Date.now(), c = cont.get(k);
    if (!c || agora - c.t > janelaMs) { cont.set(k, { t: agora, n: 1 }); return next(); }
    if (++c.n > max) return res.status(429).json({ erro: 'Muitas tentativas. Aguarde um instante.' });
    next();
  };
  setInterval(() => { const agora = Date.now(); for (const [k, c] of cont) if (agora - c.t > 3600e3) cont.delete(k); }, 600e3).unref();

  // ---------- utilitários de sala ----------
  const lista = s => s.jog.map(j => ({ i: j.i, nome: j.nome, on: j.on > 0, oc: j.oc }));
  const escreve = (res, ev, dados) => { try { res.write('event: ' + ev + '\ndata: ' + JSON.stringify(dados) + '\n\n'); } catch (e) { /* conexão caiu */ } };
  const difunde = (s, ev, dados, exceto) => { for (const c of s.conns) if (c.pid !== exceto) escreve(c.res, ev, dados); };
  const presenca = s => difunde(s, 'jog', { jog: lista(s) });
  const completo = s => { const H = HIST.carrega(s.h); return { agora: Date.now(), v: s.v, jog: lista(s), estado: { ...s.S, found: s.S.found.map(i => H.pista(i)).filter(Boolean) } }; };
  const unico = (s, nome) => { let n = str(nome, 20).trim() || 'Detetive', b = n, k = 2; while (s.jog.some(j => j.nome.toLowerCase() === n.toLowerCase())) n = b.slice(0, 17) + ' ' + k++; return n; };
  const acha = (codigo, pid) => { const s = salas.get(norm(codigo)); if (!s) return {}; return { s, j: s.jog.find(x => x.pid === pid) }; };

  // Mensagem de chat: só campos conhecidos, com tamanhos limitados.
  function limpaMsg(m, ids) {
    if (!m || typeof m !== 'object' || !['u', 'a', 's', 'p'].includes(m.r)) return null;
    const mid = str(m.mid, 40); if (!mid) return null;
    const o = { r: m.r, t: str(m.t, 1200), h: str(m.h, 5), mid, ts: Math.min(Math.max(Number(m.ts) || 0, 0), Date.now() + 3600e3) };
    if (m.w && ids.has(m.w)) o.w = m.w;
    if (m.ev) o.ev = int(m.ev);
    if (m.id) o.id = int(m.id);
    if (m.d) o.d = str(m.d, 600);
    if (m.by) { o.by = str(m.by, 20); o.bi = int(m.bi); }
    return o;
  }

  // Junta o que um jogador mandou ao estado da sala. Devolve só o que era novo (é isso que vai para os outros).
  function funde(s, d) {
    const H = HIST.carrega(s.h), S = s.S, ids = idsDe(H), out = {};
    if (d.chats && typeof d.chats === 'object') for (const [id, arr] of Object.entries(d.chats)) {
      if (!ids.has(id) || !Array.isArray(arr)) continue;
      const a = S.chats[id] || (S.chats[id] = []), tem = new Set(a.map(m => m.mid)), novas = [];
      for (const m0 of arr.slice(0, 40)) { const m = limpaMsg(m0, ids); if (m && !tem.has(m.mid)) { tem.add(m.mid); novas.push(m); } }
      if (novas.length) { a.push(...novas); a.sort((x, y) => x.ts - y.ts); if (a.length > 400) a.splice(0, a.length - 400); (out.chats || (out.chats = {}))[id] = novas; }
    }
    if (Array.isArray(d.found)) { const n = []; for (const x of d.found.slice(0, 60)) { const id = int(x), p = H.pista(id); if (p && !S.found.includes(id)) { S.found.push(id); n.push(p); } } if (n.length) out.found = n; }
    const uniao = (k, max, ok) => { if (!Array.isArray(d[k])) return; const n = []; for (const x of d[k].slice(0, max)) { const v = str(x, 60); if (v && ok(v) && !S[k].includes(v) && S[k].length < max) { S[k].push(v); n.push(v); } } if (n.length) out[k] = n; };
    uniao('vis', 40, v => ids.has(v)); uniao('feitas', 200, () => true); uniao('det', 300, () => true);
    if (d.grupo === true && !S.grupo) { S.grupo = true; out.grupo = true; }
    if (int(d.tent) > S.tent) { S.tent = Math.min(3, int(d.tent)); out.tent = S.tent; }
    if (int(d.dicas) > S.dicas) { S.dicas = Math.min(2, int(d.dicas)); out.dicas = S.dicas; }
    if (d.fim && typeof d.fim === 'object' && !S.fim) { S.fim = { vitoria: !!d.fim.vitoria, texto: str(d.fim.texto, 3000) }; out.fim = S.fim; }
    if (d.quadro && typeof d.quadro === 'object') {
      const q = d.quadro, Q = S.quadro, oq = {};
      if (q.pos && typeof q.pos === 'object') {
        const np = {};
        for (const [k, p] of Object.entries(q.pos).slice(0, 200)) {
          if (k.length > 40 || !p || !Number.isFinite(+p.x) || !Number.isFinite(+p.y)) continue;
          const x = Math.round(+p.x), y = Math.round(+p.y), a = Q.pos[k];
          if (!a || a.x !== x || a.y !== y) { Q.pos[k] = { x, y }; np[k] = { x, y }; }
        }
        if (Object.keys(np).length) oq.pos = np;
      }
      if (Array.isArray(q.links)) {
        const L = q.links.slice(0, 100).filter(l => l && typeof l.a === 'string' && typeof l.b === 'string').map(l => ({ a: str(l.a, 40), b: str(l.b, 40), c: l.c === 'g' ? 'g' : 'r' }));
        if (JSON.stringify(L) !== JSON.stringify(Q.links)) { Q.links = L; oq.links = L; }
      }
      if (Array.isArray(q.notas)) {
        const N = q.notas.slice(0, 60).filter(n => n && n.id != null).map(n => ({ id: str(n.id, 40), t: str(n.t, 80) }));
        if (JSON.stringify(N) !== JSON.stringify(Q.notas)) { Q.notas = N; oq.notas = N; }
      }
      if (Object.keys(oq).length) out.quadro = oq;
    }
    return Object.keys(out).length ? out : null;
  }

  // ---------- rotas ----------
  const r = express.Router();
  r.use(express.json({ limit: '300kb' })); // maior que o limite global de 20kb: um jogador que volta manda o histórico que ficou para trás

  r.post('/criar', limite('criar', 12, 3600e3), (req, res) => {
    const h = String(req.body.h || '');
    if (!HIST.IDS.includes(h) || !HIST.carrega(h)) return res.status(400).json({ erro: 'História desconhecida.' });
    if (salas.size >= MAX_SALAS) return res.status(503).json({ erro: 'Servidor cheio de salas no momento. Tente mais tarde.' });
    let codigo; do { codigo = Array.from({ length: 5 }, () => ALFA[crypto.randomInt(ALFA.length)]).join(''); } while (salas.has(codigo));
    const s = { codigo, h, criada: Date.now(), ultima: Date.now(), v: 0, S: novoEstado(), jog: [], conns: new Set() };
    const j = { pid: crypto.randomBytes(12).toString('base64url'), nome: unico(s, req.body.nome), i: 0, on: 0, oc: null };
    s.jog.push(j); salas.set(codigo, s); salvaLogo();
    res.json({ codigo, h, pid: j.pid, nome: j.nome, eu: j.i });
  });

  r.post('/entrar', limite('entrar', 60, 3600e3), (req, res) => {
    const s = salas.get(norm(req.body.codigo));
    if (!s) return res.status(404).json({ erro: 'Sala não encontrada. Confira o código.' });
    let j = req.body.pid ? s.jog.find(x => x.pid === req.body.pid) : null;
    if (!j) {
      if (s.jog.length >= MAX_JOG) return res.status(409).json({ erro: 'A sala está cheia (máximo de ' + MAX_JOG + ' pessoas).' });
      j = { pid: crypto.randomBytes(12).toString('base64url'), nome: unico(s, req.body.nome), i: s.jog.length ? Math.max(...s.jog.map(x => x.i)) + 1 : 0, on: 0, oc: null };
      s.jog.push(j); salvaLogo(); presenca(s);
    }
    s.ultima = Date.now();
    res.json({ codigo: s.codigo, h: s.h, pid: j.pid, nome: j.nome, eu: j.i, ...completo(s) });
  });

  r.get('/:codigo/eventos', (req, res) => {
    const { s, j } = acha(req.params.codigo, String(req.query.pid || ''));
    if (!j) return res.status(404).end();
    if (s.conns.size >= MAX_JOG * 3) return res.status(429).end();
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 3000\n\n');
    const c = { pid: j.pid, res }; s.conns.add(c); j.on++;
    escreve(res, 'estado', completo(s)); // quem volta (ou reconecta) recebe tudo e se atualiza
    presenca(s);
    const hb = setInterval(() => { try { res.write(': ping\n\n'); } catch (e) { /* fecha logo abaixo */ } }, 20000);
    req.on('close', () => { clearInterval(hb); s.conns.delete(c); j.on = Math.max(0, j.on - 1); if (!j.on) j.oc = null; presenca(s); });
  });

  r.post('/:codigo/sync', limite('sync', 400, 60e3), (req, res) => {
    const { s, j } = acha(req.params.codigo, String(req.body.pid || ''));
    if (!j) return res.status(404).json({ erro: 'Sala ou jogador desconhecido.' });
    s.ultima = Date.now();
    if ('ocupado' in req.body) {
      const oc = typeof req.body.ocupado === 'string' && idsDe(HIST.carrega(s.h)).has(req.body.ocupado) ? req.body.ocupado : null;
      if (oc !== j.oc) { j.oc = oc; presenca(s); }
    }
    let novo = null;
    if (req.body.d && typeof req.body.d === 'object') novo = funde(s, req.body.d);
    if (novo) { s.v++; salvaLogo(); difunde(s, 'delta', { de: j.nome, bi: j.i, v: s.v, d: novo }, j.pid); }
    res.json({ ok: true, v: s.v });
  });

  r.post('/:codigo/reiniciar', limite('reinicia', 20, 3600e3), (req, res) => {
    const { s, j } = acha(req.params.codigo, String(req.body.pid || ''));
    if (!j) return res.status(404).json({ erro: 'Sala ou jogador desconhecido.' });
    s.S = novoEstado(); s.v++; s.ultima = Date.now(); salvaLogo();
    difunde(s, 'reset', { por: j.nome });
    res.json({ ok: true });
  });

  r.post('/:codigo/sair', (req, res) => {
    const { s, j } = acha(req.params.codigo, String(req.body.pid || ''));
    if (s && j) { s.jog = s.jog.filter(x => x !== j); for (const c of [...s.conns]) if (c.pid === j.pid) { try { c.res.end(); } catch (e) {} s.conns.delete(c); } presenca(s); salvaLogo(); }
    res.json({ ok: true });
  });

  r.use((_, res) => res.status(404).json({ erro: 'Rota da sala desconhecida.' }));
  app.use('/api/sala', r);

  return { salas, funde, novoEstado }; // exposto para testes
};
