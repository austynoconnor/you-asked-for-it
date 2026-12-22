/* Steno layout, stroke parsing and formatting. Works in the browser and in Node. */
(function (root) {
  // Every key in official steno order. "-" marks which hand a letter belongs to.
  const ORDER = ['S-','T-','K-','P-','W-','H-','R-','A-','O-','*','-E','-U','-F','-R','-P','-B','-L','-G','-T','-S','-D','-Z'];
  const RIGHT_START = ORDER.indexOf('-F');
  const letter = k => k.replace('-', '');

  // Physical keys, by position, so any keyboard language works.
  const PHYSICAL = {
    KeyQ:'S-', KeyA:'S-', KeyW:'T-', KeyS:'K-', KeyE:'P-', KeyD:'W-', KeyR:'H-', KeyF:'R-',
    KeyC:'A-', KeyV:'O-', KeyT:'*', KeyG:'*', KeyY:'*', KeyH:'*', KeyN:'-E', KeyM:'-U',
    KeyU:'-F', KeyJ:'-R', KeyI:'-P', KeyK:'-B', KeyO:'-L', KeyL:'-G',
    KeyP:'-T', Semicolon:'-S', BracketLeft:'-D', Quote:'-Z'
  };

  const sort = keys => [...new Set(keys)].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));

  // "KAT" -> ['K-','A-','-T']
  function parse(text) {
    let at = 0;
    const out = [];
    for (const ch of text) {
      if (ch === '-') { at = Math.max(at, RIGHT_START); continue; }
      let i = at;
      while (i < ORDER.length && letter(ORDER[i]) !== ch) i++;
      if (i === ORDER.length) throw new Error(`"${text}" is not in steno order at "${ch}"`);
      out.push(ORDER[i]);
      at = i + 1;
    }
    return out;
  }

  // ['K-','A-','-T'] -> "KAT"
  function format(keys) {
    const s = sort(keys);
    const middle = s.some(k => ['A-','O-','*','-E','-U'].includes(k));
    const right = s.findIndex(k => ORDER.indexOf(k) >= RIGHT_START);
    return s.map((k, i) => (!middle && i === right ? '-' : '') + letter(k)).join('');
  }

  // One printed line of paper tape: every key has its own fixed column.
  const tapeRow = keys => ORDER.map(k => (keys.includes(k) ? letter(k) : ' ')).join('');

  const api = { ORDER, PHYSICAL, letter, sort, parse, format, tapeRow };
  if (typeof module !== 'undefined') module.exports = api; else root.Steno = api;
})(this);
