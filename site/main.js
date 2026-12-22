const board = document.getElementById('board'), status = document.getElementById('status');
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
let projects = [], votes = { counts: {}, mine: [] }, online = false;

function card(p, rank) {
  const n = votes.counts[p.id] || 0, mine = votes.mine.includes(p.id);
  const button = make('button', { className: 'vote', disabled: !online, onclick: () => vote(p.id, !mine) });
  button.setAttribute('aria-pressed', mine);
  button.setAttribute('aria-label', `${mine ? 'Remove your vote for' : 'Vote for'} ${p.title}. ${n} ${n === 1 ? 'vote' : 'votes'}`);
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9 11h-5v7H8v-7H3z"/></svg>';
  button.append(make('span', { textContent: mine ? 'Voted' : 'Vote' }), make('b', { textContent: n }));
  const actions = make('div', { className: 'actions' }, make('a', { className: 'btn', href: p.path, textContent: 'Play' }), button);
  if (p.source) actions.append(make('a', { className: 'code', href: p.source, textContent: 'Get the code' }));
  const li = make('li', { className: rank === 1 ? 'project top' : 'project', id: p.id },
    make('a', { className: 'cover', href: p.path, tabIndex: -1, ariaHidden: 'true' }, make('img', { src: p.cover, alt: '' })),
    make('span', { className: 'rank' }, make('span', { className: 'sr', textContent: 'Place ' }), String(rank)),
    make('div', { className: 'text' },
      make('p', { className: 'asked' }, make('span', { className: 'sr', textContent: 'Someone asked: ' }), p.asked),
      make('h2', { textContent: p.title }), make('p', { textContent: p.about }), actions));
  return li;
}

function draw() {
  const focused = document.activeElement?.closest('.project')?.id;
  const ranked = [...projects].sort((a, b) => (votes.counts[b.id] || 0) - (votes.counts[a.id] || 0));
  board.replaceChildren(...ranked.map((p, i) => card(p, i + 1)));
  if (focused) document.getElementById(focused)?.querySelector('.vote').focus();
}

async function vote(id, on) {
  status.textContent = '';
  try {
    const r = await fetch('api/vote', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, on }) });
    const data = await r.json();
    if (data.counts) votes = data;
    draw();
    if (data.error) status.textContent = data.error;
    else if (on) document.getElementById(id).querySelector('.vote').classList.add('pop');
  } catch { status.textContent = 'That vote did not go through. Try again.'; }
}

(async () => {
  projects = await (await fetch('projects.json')).json();
  try {
    const r = await fetch('api/votes');
    if (!r.ok) throw 0;
    votes = await r.json(); online = true;
  } catch { status.textContent = 'Voting is taking a short break. Everything is still open to play.'; }
  draw();
  // The cards are drawn late, so follow links such as /#chord-reporter by hand.
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'center' });
})();
