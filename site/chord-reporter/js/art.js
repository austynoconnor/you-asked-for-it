/* Every character is drawn on a 240 x 240 stage. The witness box hides the bottom edge. */
window.Art = (() => {
  const INK = '#16201c';
  const wrap = (id, inner) => `<svg class="toon toon-${id}" viewBox="0 0 240 240" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="none">${inner}</g></svg>`;
  const eye = (x, y, r = 11, dx = -3) => `<g class="eye"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + dx}" cy="${y + 1}" r="${r * .42}" fill="${INK}" stroke="none"/></g>`;
  const blob = (x, y, r, fill = '#fff') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

  const wig = (cx, top, w, drop) => {
    let s = '';
    for (let i = 0; i < drop; i++) for (const side of [-1, 1]) s += `<ellipse cx="${cx + side * w}" cy="${top + 34 + i * 25}" rx="18" ry="13" fill="#fffdf6"/>`;
    s += `<path d="M${cx - w - 8} ${top + 34}Q${cx - w} ${top - 22} ${cx} ${top - 24}Q${cx + w} ${top - 22} ${cx + w + 8} ${top + 34}Q${cx + w * .55} ${top + 6} ${cx} ${top + 6}Q${cx - w * .55} ${top + 6} ${cx - w - 8} ${top + 34}Z" fill="#fffdf6"/>`;
    s += `<path d="M${cx} ${top - 22}V${top + 4}M${cx - w * .5} ${top - 12}q-10 8 -12 22M${cx + w * .5} ${top - 12}q10 8 12 22" stroke-width="3"/>`;
    return s;
  };

  const art = {
    cat: `
      <path d="M52 244Q54 176 120 172Q186 176 188 244Z" fill="#a99bd8"/>
      <path d="M58 132L52 72L92 92Q120 86 148 92L188 72L182 132Q182 188 120 188Q58 188 58 132Z" fill="#a99bd8"/>
      <path d="M66 88l4 24 14-14zM174 88l-4 24-14-14z" fill="#ff9fb2" stroke-width="3"/>
      <path d="M86 14H154L150 78H90Z" fill="#2b3a35"/><path d="M89 60H151L150 78H90Z" fill="#e5432d"/>
      <path d="M68 78H172" stroke-width="13"/>
      ${eye(94, 126, 13)}${eye(146, 126, 13)}
      <path d="M80 114h28M132 114h28" stroke-width="6"/>
      <path d="M112 146h16l-8 9z" fill="#ff9fb2" stroke-width="4"/>
      <g class="mouth"><path d="M106 162q14 16 28 0z" fill="#7a1f2b" stroke-width="4"/></g>
      <path d="M76 150l-34-6M76 160l-32 6M164 150l34-6M164 160l32 6" stroke-width="3"/>
      <path d="M104 206l16 10 16-10v22l-16-10-16 10z" fill="#e5432d"/>`,
    crab: `
      <path d="M58 190Q26 178 34 140M182 190Q214 178 206 140" stroke-width="16"/><path d="M58 190Q26 178 34 140M182 190Q214 178 206 140" stroke="#f0573f" stroke-width="7"/>
      <path d="M34 144A34 34 0 1 1 52 84L36 110L62 100A34 34 0 0 1 34 144Z" fill="#f0573f"/>
      <path d="M206 144A34 34 0 1 0 188 84L204 110L178 100A34 34 0 0 0 206 144Z" fill="#f0573f"/>
      <path d="M96 140V96M144 140V96" stroke-width="14"/><path d="M96 140V96M144 140V96" stroke="#f0573f" stroke-width="5"/>
      <path d="M40 186Q46 128 120 128Q194 128 200 186Q200 246 120 246Q40 246 40 186Z" fill="#f0573f"/>
      ${eye(96, 88, 18, -5)}${eye(144, 88, 18, -5)}
      <circle cx="76" cy="184" r="10" fill="#ff9d86" stroke="none"/><circle cx="164" cy="184" r="10" fill="#ff9d86" stroke="none"/>
      <g class="mouth"><path d="M94 172q26 40 52 0z" fill="#7a1f2b"/></g>
      <path d="M66 152q8-8 20-10" stroke="#ffc1b1" stroke-width="6"/>`,
    dog: `
      <path d="M54 246Q56 178 120 176Q184 178 186 246Z" fill="#fff1d6"/>
      <path d="M64 120Q64 66 120 66Q176 66 176 120Q176 192 120 192Q64 192 64 120Z" fill="#fff1d6"/>
      <path d="M124 68Q174 66 174 118Q170 146 146 144Q124 138 126 112Z" fill="#a5653a" stroke="none"/>
      <path d="M64 120Q64 66 120 66Q176 66 176 120Q176 192 120 192Q64 192 64 120Z"/>
      <path d="M72 84Q36 84 34 136Q36 164 54 160Q70 146 72 84ZM168 84Q204 84 206 136Q204 164 186 160Q170 146 168 84Z" fill="#7b4526"/>
      <path d="M70 82Q86 22 146 26Q196 30 204 66Q170 50 166 82Q120 62 70 82Z" fill="#5aa9e6"/>
      <path d="M104 36l6 34M142 28l-2 38" stroke="#fffdf6" stroke-width="7"/>
      <path d="M64 86Q120 60 174 86" stroke-width="18"/><path d="M64 86Q120 60 174 86" stroke="#fffdf6" stroke-width="9"/>
      ${blob(206, 70, 12, '#ffd15c')}
      ${eye(98, 118, 12)}${eye(142, 118, 12)}
      <ellipse cx="120" cy="140" rx="15" ry="10" fill="${INK}"/>
      <path d="M120 150v8" /><g class="mouth"><path d="M96 158q24 30 48 0z" fill="#7a1f2b"/><path d="M110 168v14q10 10 20 0v-14z" fill="#ff9fb2" stroke-width="4"/></g>
      <path d="M78 202q42 18 84 0" stroke="#e5432d" stroke-width="11"/><circle cx="120" cy="222" r="10" fill="#ffd15c" stroke-width="4"/>`,
    pig: `
      <path d="M44 246Q48 184 120 182Q192 184 196 246Z" fill="#ff9fb2"/>
      <circle cx="120" cy="124" r="68" fill="#ff9fb2"/>
      ${wig(120, 64, 66, 4)}
      ${eye(94, 114, 12)}${eye(146, 114, 12)}
      <path d="M82 94l22 6M158 94l-22 6" stroke-width="6"/>
      <ellipse cx="120" cy="142" rx="27" ry="19" fill="#ff7f98"/><path d="M111 137v9M129 137v9" stroke-width="7"/>
      <g class="mouth"><path d="M102 168q18 18 36 0z" fill="#7a1f2b" stroke-width="4"/></g>
      <path d="M92 202l28 14 28-14v26l-28-10-28 10z" fill="#5aa9e6"/>`,
    hen: `
      <path d="M36 246Q36 170 92 150L148 150Q204 170 204 246Z" fill="#fffdf6"/>
      <path d="M78 176Q74 72 120 72Q166 72 162 176Z" fill="#fffdf6" stroke="none"/><path d="M80 158Q74 72 120 72Q166 72 160 158"/>
      <path d="M36 246Q36 178 86 158L120 246ZM204 246Q204 178 154 158L120 246Z" fill="#39454f"/>
      <path d="M58 246q-2-34 8-60M182 246q2-34-8-60" stroke="#7c8a96" stroke-width="3"/>
      <path d="M112 196h16l6 50h-28z" fill="#e5432d"/>
      <path d="M70 66Q74 22 102 26Q120 36 138 26Q166 22 170 66Z" fill="#39454f"/><path d="M71 54H169V68H71Z" fill="#e5432d"/>
      <path d="M46 72Q120 58 194 72" stroke-width="14"/>
      ${eye(98, 104, 12)}${eye(142, 104, 12)}
      <path d="M84 90l28 8M156 90l-28 8" stroke-width="6"/>
      <path d="M111 142q-10 26 9 28q19-2 9-28z" fill="#e5432d"/>
      <path d="M100 124L120 110L140 124L120 134Z" fill="#ffb627"/><g class="mouth"><path d="M104 127L120 146L136 127L120 134Z" fill="#e8921a"/></g>
      <path d="M140 134l34 10" stroke-width="10"/><path d="M140 134l34 10" stroke="#ff9fb2" stroke-width="4"/>`,
    duck: `
      <path d="M36 246Q40 172 120 170Q200 172 204 246Z" fill="#ffd15c"/>
      <path d="M120 40q-6-24 12-30q-4 14 10 14q-12 4-14 18z" fill="#ffd15c"/>
      <circle cx="120" cy="100" r="62" fill="#ffd15c"/>
      ${eye(94, 90, 17, -4)}${eye(146, 90, 17, -4)}
      <circle cx="94" cy="90" r="23"/><circle cx="146" cy="90" r="23"/><path d="M117 88h6M71 86l-12-6M169 86l12-6"/>
      <g class="mouth"><path d="M84 132Q120 176 156 132Z" fill="#c9601a"/></g>
      <path d="M72 128Q88 108 120 114Q152 108 168 128Q120 146 72 128Z" fill="#ff8c32"/><path d="M110 122v2M130 122v2" stroke-width="4"/>
      <path d="M66 184L118 194V244H66ZM174 184L122 194V244H174Z" fill="#5aa9e6"/><path d="M78 204l28 5M162 204l-28 5" stroke="#fffdf6"/>`,
    goose: `
      <path d="M44 246Q52 190 104 184L100 96Q100 40 142 40Q184 42 182 92Q176 140 178 184Q208 196 212 246Z" fill="#fffdf6"/>
      <g class="mouth"><path d="M106 92L44 108Q62 122 108 112Z" fill="#c9601a"/></g>
      <path d="M108 66Q72 74 30 92Q64 104 110 100Z" fill="#ff8c32"/><path d="M78 82l-8 3" stroke-width="4"/>
      ${eye(132, 76, 12, -4)}<path d="M112 58l32 9" stroke-width="7"/>
      <path d="M124 42L156 -2L176 50Q150 34 124 42Z" fill="#e5432d"/><path d="M140 22l28 6" stroke="#ffd15c" stroke-width="6"/>${blob(156, 2, 8, '#ffd15c')}
      <path d="M38 90q4 14 12 4q6 14 14 2" fill="#ff9fb2" stroke-width="4"/>
      <circle cx="70" cy="140" r="4" fill="#ff9fb2" stroke-width="3"/><circle cx="50" cy="160" r="3" fill="#ff9fb2" stroke-width="3"/><circle cx="84" cy="166" r="3" fill="#ff9fb2" stroke-width="3"/>
      <path d="M150 210q26-2 36 20M140 224q20 0 28 18" />`,
    judge: `
      <path d="M26 246Q30 170 120 164Q210 170 214 246Z" fill="#2b3a35"/>
      <ellipse cx="120" cy="112" rx="66" ry="68" fill="#b9814f"/>
      <path class="blush" d="M56 112a64 66 0 0 0 128 0z" fill="#e5432d" stroke="none"/>
      <circle cx="93" cy="104" r="33" fill="#f3d9b1"/><circle cx="147" cy="104" r="33" fill="#f3d9b1"/>
      ${eye(95, 104, 19, 3)}${eye(145, 104, 19, 3)}
      <path class="brow" d="M66 74l44 14M174 74l-44 14" stroke-width="9"/>
      <g class="mouth"><path d="M108 138L120 162L132 138Z" fill="#c9601a"/></g><path d="M106 126L120 112L134 126L120 146Z" fill="#ffb627"/>
      ${wig(120, 52, 74, 5)}
      <path d="M104 178h32l8 50-24-10-24 10z" fill="#fffdf6"/><path d="M120 184v28" stroke-width="3"/>`
  };
  // The goose borrows the wig when it takes the bench.
  art.gooseJudge = `
      <path d="M26 246Q34 192 78 186L74 98Q74 42 116 42Q158 44 156 94Q150 142 152 186Q206 194 214 246Z" fill="#fffdf6"/>
      <path d="M26 246Q34 192 78 186Q116 206 152 186Q206 194 214 246Z" fill="#2b3a35"/>
      ${wig(112, 54, 48, 5)}
      <g transform="translate(228 0) scale(-1 1)"><g class="mouth"><path d="M106 96L44 112Q62 126 108 116Z" fill="#c9601a"/></g>
      <path d="M108 70Q72 78 30 96Q64 108 110 104Z" fill="#ff8c32"/><path d="M78 86l-8 3" stroke-width="4"/></g>
      ${eye(108, 82, 12, 4)}<path class="brow" d="M124 64l-30 9" stroke-width="7"/>`;
  const out = {};
  for (const k in art) out[k] = wrap(k, art[k]);
  out.gavel = `<svg class="gavel" viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(-35 20 20)"><rect x="17.5" y="18" width="5" height="21" rx="2.5"/><rect x="7" y="5" width="26" height="15" rx="2"/><rect x="4" y="3" width="6" height="19" rx="2"/><rect x="30" y="3" width="6" height="19" rx="2"/></g></svg>`;
  return out;
})();
