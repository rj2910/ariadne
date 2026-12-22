/* ariadne learning site: renders all content from data/ariadne.json. No build step and no dependencies. */
(() => {
  'use strict';
  const app = document.getElementById('app');
  const STORE = 'ariadne.cards.v1';
  const STATUS = { repo: 'standalone repository', folder: 'folder within Daedalus', new: 'no GitHub repository yet' };
  const PRIVATE_NOTE = 'Private repository: the link is accessible only to its owner.';
  let D, L, R;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const known = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
  const setKnown = (k, v) => { const m = known(); m[k] = v; try { localStorage.setItem(STORE, JSON.stringify(m)); } catch {} };
  const layerOf = r => L[r.layer];
  const pill = r => { const l = layerOf(r); return `<a class="pill${r.status === 'new' ? ' new' : ''}" href="#/repo/${r.id}" style="border-color:${l.color};color:${l.color}" title="${esc(r.title)}">${r.id}</a>`; };
  const ghLink = r => r.url
    ? `<a class="btn gh" href="${esc(r.url)}" rel="noopener"${r.private ? ` title="${PRIVATE_NOTE}"` : ''}>${esc(r.url.replace('https://github.com/', ''))} on GitHub</a>${r.private ? `<span class="tag private" title="${PRIVATE_NOTE}">Private</span>` : ''}`
    : '<span class="tag nogh">No GitHub repository yet</span>';
  const byLayer = () => [...D.layers].sort((a, b) => b.num - a.num);

  function home() {
    const stack = byLayer().map(l => {
      const rs = D.repos.filter(r => r.layer === l.key);
      return `<div class="layer" style="background:${l.tint};border-color:${l.color}4d">
        <span class="num" style="color:${l.color}">${l.num}</span>
        <div><b>${esc(l.name)}</b><small>${esc(l.short)}</small></div>
        <div class="pills">${rs.map(pill).join('') || '<small class="muted">Physical hardware</small>'}</div></div>`;
    }).join('');
    const body = D.body.map(b => `<tr><td><b>${esc(b.part)}</b></td><td>${esc(b.does)}</td><td>${b.repo ? pill(R[b.repo]) : '<span class="muted">Hardware</span>'}</td></tr>`).join('');
    const paths = D.paths.map(p => `<div class="card"><h3>${esc(p.name)}</h3><p class="muted">Recommended reading order:</p><div class="pills" style="justify-content:flex-start">${p.repos.map(id => pill(R[id])).join('')}</div></div>`).join('');
    return `<h1>Daedalus repository index</h1>
      <p class="lede">The repositories behind the Daedalus <a href="#/robot">streamlined humanoid</a>, organised by layer from the motor bus upward. Each layer depends only on the layers below it. Select a repository to view its details.</p>
      <div class="stack" role="list">${stack}</div>
      <p class="muted">${D.repos.some(r => r.status === 'new') ? 'Solid outline: standalone GitHub repository. Dashed outline: no GitHub repository yet. ' : ''}Repository status as of ${esc(D.meta.repos_as_of)}.</p>
      <h2>Functional overview</h2>
      <table><thead><tr><th>Function</th><th>Description</th><th>Repository</th></tr></thead><tbody>${body}</tbody></table>
      <h2>Reading paths</h2><div class="grid">${paths}</div>`;
  }

  function robot() {
    const rb = D.robot;
    const facts = rb.facts.map(f => `<div class="fact"><b>${esc(f.k)}</b>${esc(f.v)}<small>${esc(f.src)}</small></div>`).join('');
    const open = rb.open.map(o => `<li>${esc(o)}</li>`).join('');
    const errata = D.errata.map(e => `<div class="err${e.fixed ? ' fixed' : ''}"><span class="tag ${e.fixed ? 'ok' : 'open'}">${e.fixed ? 'Fixed' : 'Open'}</span> <b>${esc(e.where)}</b><p class="said">${esc(e.said)}</p><p>${esc(e.actually)}</p>${e.fixed ? `<p class="fixnote">${esc(e.fixed)}${e.fixed_url ? ` <a href="${esc(e.fixed_url)}">View the pull request</a>.` : ''}</p>` : ''}<small class="muted">Source: ${esc(e.src)}</small></div>`).join('');
    const m = D.meta;
    return `<h1>${esc(rb.name)}</h1><p class="lede">${esc(rb.status)}</p>
      <p class="muted">Facts were taken from <code>rj2910/Daedalus</code> at <code>${esc(m.source_commit)}</code> (branch <code>${esc(m.source_branch)}</code>) and the live portal on ${esc(m.as_of)}.</p>
      <div class="facts">${facts}</div>
      <h2>Open items</h2><ul>${open}</ul>
      <h2 id="errata">Errata</h2><p class="muted">Statements in other documents that were found to be incorrect, with the correction and its source.</p>${errata}`;
  }

  function repo(id) {
    const r = R[id]; if (!r) return notFound();
    const l = layerOf(r);
    const down = D.links.filter(k => k[0] === id), up = D.links.filter(k => k[1] === id);
    const link = (a, b, lab) => `<li>${a === id ? `<b>${id}</b>` : pill(R[a])} → ${b === id ? `<b>${id}</b>` : pill(R[b])} <span class="muted">${esc(lab)}</span></li>`;
    return `<div class="hero-repo" style="background:${l.tint};border-color:${l.color}4d">
        <div class="tag" style="color:${l.color}">LAYER ${l.num} · ${esc(l.name.toUpperCase())} · ${esc(STATUS[r.status].toUpperCase())} · ${r.minutes} MIN READ</div>
        <h1>${esc(r.id)}</h1><p>${esc(r.title)}</p>
        <p class="analogy">${esc(r.analogy)}</p>
        <div class="steps">${r.inside.map(s => `<span>${esc(s)}</span>`).join('<i>→</i>')}</div>
        <div class="row"><a class="btn primary" href="#/cards/${id}">Flash cards (${r.cards.length})</a><a class="btn" href="#/quiz/${id}">Quiz</a>${ghLink(r)}</div>
        ${r.private ? `<p class="muted">${PRIVATE_NOTE}</p>` : ''}
      </div>
      <h2>Status</h2><p class="state">${esc(r.state)} <small class="muted">(${esc(D.meta.repos_as_of)})</small></p>
      <h2>Summary</h2><ul>${r.thirty.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <h2>Key terms</h2><table><tbody>${r.terms.map(t => `<tr><td><b>${esc(t.t)}</b></td><td>${esc(t.d)}</td></tr>`).join('')}</tbody></table>
      <h2>Dependencies</h2><ul>${down.map(k => link(...k)).join('')}${up.map(k => link(...k)).join('') || ''}</ul>
      <div class="grid"><div class="card"><h3>Contents</h3><ul>${r.today.map(p => `<li><code>${esc(p)}</code></li>`).join('')}</ul></div>
      <div class="card"><h3>Recommended starting files</h3><ul>${r.open_first.map(p => `<li><code>${esc(p)}</code></li>`).join('')}</ul><p class="muted">Reference model: ${esc(r.learn_from)}</p></div></div>`;
  }

  function flows() {
    return `<h1>Flows</h1><p class="lede">Two end-to-end processes across the repositories, shown step by step.</p>` + D.flows.map(f =>
      `<h2>${esc(f.name)}</h2><ol class="flow">${f.steps.map(s => `<li><div class="pills" style="justify-content:flex-start">${s.repos.map(id => pill(R[id])).join('')}</div>${esc(s.text)}</li>`).join('')}</ol>`).join('');
  }

  function cardsIndex() {
    const k = known();
    const rows = D.repos.map(r => {
      const n = r.cards.filter((_, i) => k[`${r.id}:${i}`]).length;
      return `<a class="card" href="#/cards/${r.id}" style="text-decoration:none;color:inherit"><h3>${r.id}</h3>
        <div class="meter"><i style="width:${100 * n / r.cards.length}%"></i></div><small class="muted">${n} of ${r.cards.length} known</small></a>`;
    }).join('');
    const all = D.repos.reduce((s, r) => s + r.cards.length, 0);
    return `<h1>Flash cards</h1><p class="lede">${all} cards. Progress is stored locally in this browser.</p>
      <div class="row"><a class="btn primary" href="#/cards/all">Review all cards, unmarked first</a></div><div class="grid">${rows}</div>`;
  }

  function deck(id) {
    const pool = (id === 'all' ? D.repos : [R[id]]).filter(Boolean)
      .flatMap(r => r.cards.map((c, i) => ({ ...c, key: `${r.id}:${i}`, repo: r.id })));
    if (!pool.length) return notFound();
    const k = known();
    pool.sort((a, b) => (k[a.key] ? 1 : 0) - (k[b.key] ? 1 : 0));
    let i = 0, back = false;
    const draw = () => {
      const c = pool[i];
      app.innerHTML = `<h1>Flash cards: ${esc(id)}</h1><p class="muted">Card ${i + 1} of ${pool.length} · ${pill(R[c.repo])}</p>
        <div class="flip${back ? ' back' : ''}" role="button" tabindex="0" aria-live="polite">${esc(back ? c.a : c.q)}</div>
        <div class="row"><button class="btn" data-a="flip">${back ? 'Show question' : 'Show answer'} (space)</button>
        <button class="btn" data-a="no">Review again (←)</button><button class="btn primary" data-a="yes">Mark as known (→)</button></div>`;
    };
    const act = a => {
      if (a === 'flip') back = !back;
      else { setKnown(pool[i].key, a === 'yes'); i = (i + 1) % pool.length; back = false; }
      draw();
    };
    app.onclick = e => { const b = e.target.closest('[data-a]'); if (b) act(b.dataset.a); else if (e.target.closest('.flip')) act('flip'); };
    deck.keys = e => { if (e.key === ' ') { e.preventDefault(); act('flip'); } if (e.key === 'ArrowRight') act('yes'); if (e.key === 'ArrowLeft') act('no'); };
    draw();
    return null;
  }

  function quiz(id) {
    const qs = (id ? [R[id]] : D.repos).filter(Boolean).flatMap(r => r.quiz.map(q => ({ ...q, repo: r.id })));
    if (!qs.length) return notFound();
    if (!id) qs.sort(() => Math.random() - .5);
    let i = 0, score = 0, answered = false;
    const draw = () => {
      if (i >= qs.length) {
        app.innerHTML = `<h1>Quiz complete</h1><p class="lede">Score: ${score} of ${qs.length}.</p><div class="row"><a class="btn primary" href="#/quiz${id ? '/' + id : ''}" onclick="location.reload()">Retake the quiz</a><a class="btn" href="#/cards">Flash cards</a></div>`;
        return;
      }
      const q = qs[i];
      app.innerHTML = `<h1>Quiz${id ? ': ' + esc(id) : ''}</h1><p class="muted">Question ${i + 1} of ${qs.length} · score <span id="score">${score}</span> · ${pill(R[q.repo])}</p>
        <div class="card"><h3>${esc(q.q)}</h3>${q.options.map((o, j) => `<button class="btn opt" data-j="${j}">${esc(o)}</button>`).join('')}</div>
        <div class="row" id="next"></div>`;
      answered = false;
    };
    app.onclick = e => {
      const b = e.target.closest('[data-j]');
      if (b && !answered) {
        answered = true;
        const q = qs[i], j = +b.dataset.j;
        if (j === q.answer) score++;
        document.getElementById('score').textContent = score;
        app.querySelectorAll('[data-j]').forEach(x => { const k = +x.dataset.j; if (k === q.answer) x.classList.add('right'); else if (k === j) x.classList.add('wrong'); x.disabled = true; });
        document.getElementById('next').innerHTML = `<button class="btn primary" data-next>Next</button>`;
        app.querySelector('[data-next]').focus();
      } else if (e.target.closest('[data-next]')) { i++; draw(); }
    };
    draw();
    return null;
  }

  function glossary() {
    const terms = D.repos.flatMap(r => r.terms.map(t => ({ ...t, repo: r.id }))).sort((a, b) => a.t.localeCompare(b.t));
    return `<h1>Glossary</h1><p class="lede">${terms.length} terms drawn from all repositories.</p>
      <table><tbody>${terms.map(t => `<tr><td><b>${esc(t.t)}</b></td><td>${esc(t.d)}</td><td>${pill(R[t.repo])}</td></tr>`).join('')}</tbody></table>`;
  }

  const notFound = () => `<h1>Page not found</h1><p><a href="#/">Return to the overview</a></p>`;

  function route() {
    const [, page, arg] = (location.hash.replace(/^#/, '') || '/').split('/');
    app.onclick = null; deck.keys = null;
    document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === `#/${page || ''}`));
    const views = { '': home, robot, flows, glossary, repo: () => repo(arg), cards: () => arg ? deck(arg) : cardsIndex(), quiz: () => quiz(arg) };
    const html = (views[page || ''] || notFound)();
    if (html !== null) app.innerHTML = html;
    window.scrollTo(0, 0); app.focus({ preventScroll: true });
  }

  document.addEventListener('keydown', e => deck.keys && deck.keys(e));
  fetch('data/ariadne.json').then(r => r.json()).then(data => {
    D = data; L = Object.fromEntries(D.layers.map(l => [l.key, l])); R = Object.fromEntries(D.repos.map(r => [r.id, r]));
    const m = D.meta;
    document.getElementById('banner').textContent = m.note;
    document.getElementById('foot').innerHTML = `ariadne · <a href="${esc(m.repo)}">Source</a> · <a href="${esc(m.daedalus_repo)}">Daedalus</a> · Layout based on <a href="https://github.com/mkchoithani/pantheon">pantheon</a>`;
    window.addEventListener('hashchange', route);
    route();
  }).catch(err => { app.innerHTML = `<h1>The data could not be loaded</h1><p class="muted">${esc(err)}. Serve this folder over HTTP: <code>python3 -m http.server -d docs 8000</code></p>`; });
})();
