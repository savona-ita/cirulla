/* Carte disegnate in SVG, sei mazzi: genovesi, essenziale (solo numero e seme), francesi, napoletane, cartoon, robot.
   Cartoon e Robot hanno personaggi originali, solo ispirati a uno stile.
   Gli id dei semi restano C, Q, F, P (cuori/coppe, quadri/denari, fiori/bastoni, picche/spade).
   Espone window.CardArt. */
{
const NS = 'http://www.w3.org/2000/svg';
const SUIT = {
  C: '<path d="M0 .48C-.95-.08-.55-.78 0-.3C.55-.78.95-.08 0 .48Z"/>',
  Q: '<path d="M0-.56L.42 0L0 .56L-.42 0Z"/>',
  P: '<path d="M0-.56C-.95.02-.5.62-.06.22L-.17.56H.17L.06.22C.5.62.95.02 0-.56Z"/>',
  F: '<circle cx="0" cy="-.27" r=".22"/><circle cx="-.26" cy=".08" r=".22"/><circle cx=".26" cy=".08" r=".22"/><path d="M-.05 0L-.16.56H.16L.05 0Z"/>'
};
const INK = '#1d1d1f', RED = '#c41a2e', GOLD = '#e9b425', BLUE = '#1f4fa3', SKIN = '#f6d7b8';
const LINE = `stroke="${INK}" stroke-width=".7" stroke-linejoin="round"`;
const face = (hair) => `
  <rect x="32" y="29" width="8" height="9" fill="${SKIN}" ${LINE}/>
  <ellipse cx="36" cy="24" rx="7.3" ry="8.8" fill="${SKIN}" ${LINE}/>
  ${hair}
  <circle cx="33.4" cy="23" r=".95" fill="${INK}"/><circle cx="38.6" cy="23" r=".95" fill="${INK}"/>
  <path d="M34 28.4Q36 29.6 38 28.4" fill="none" stroke="${RED}" stroke-width=".9"/>`;
const robe = (main, collar, trim) => `
  <path d="M3 56C5 44 17 38 28 36.5H44C55 38 67 44 69 56Z" fill="${main}" ${LINE}/>
  <path d="M12 56C14 47 20 42 28 40M60 56C58 47 52 42 44 40" fill="none" stroke="${trim}" stroke-width="2.2"/>
  <path d="M27 36.5L36 47L45 36.5Z" fill="${collar}" ${LINE}/>
  <path d="M36 47V56" stroke="${trim}" stroke-width="3"/>`;
const BUST = {
  // Re: corona, barba, scettro
  R: robe(RED, GOLD, BLUE) + `
  <path d="M60 18L55 56" stroke="${GOLD}" stroke-width="2.4"/><circle cx="60.3" cy="16.5" r="3" fill="${GOLD}" ${LINE}/>` +
  face(`<path d="M28.6 21C28 15 44 15 43.4 21L44.5 30C42 24 30 24 27.5 30Z" fill="#7a4522" ${LINE}/>
  <path d="M29.5 27C30 37 42 37 42.5 27C40 31 32 31 29.5 27Z" fill="#7a4522" ${LINE}/>`) + `
  <path d="M27.5 17L29 6L32.5 12L36 3.5L39.5 12L43 6L44.5 17Z" fill="${GOLD}" ${LINE}/>
  <circle cx="36" cy="14" r="1.3" fill="${RED}"/>`,
  // Donna: capelli biondi, diadema, fiore
  D: robe(BLUE, RED, GOLD) + `
  <path d="M15 47L19 36" stroke="#2f7d3a" stroke-width="1.4"/><circle cx="19.5" cy="34.5" r="3.4" fill="${RED}" ${LINE}/><circle cx="19.5" cy="34.5" r="1.2" fill="${GOLD}"/>` +
  face(`<path d="M27.5 27C25 11 47 11 44.5 27L47.5 38L42.5 31C44.5 17 27.5 17 29.5 31L24.5 38Z" fill="#e0a526" ${LINE}/>`) + `
  <path d="M29.5 15.5L32.5 10.5L36 14L39.5 10.5L42.5 15.5Z" fill="${GOLD}" ${LINE}/>`,
  // Fante: berretto con piuma, alabarda
  F: robe(GOLD, BLUE, RED) + `
  <path d="M61 10L58 56" stroke="#7a4522" stroke-width="1.8"/><path d="M57 9L61 2L65 9L61 13Z" fill="#b9c2cc" ${LINE}/>` +
  face(`<path d="M28.4 25C27.5 17 44.5 17 43.6 25L43 29C41 21 31 21 29 29Z" fill="#3b2414" ${LINE}/>`) + `
  <path d="M26 18C27.5 8 44.5 8 46 18Z" fill="${BLUE}" ${LINE}/>
  <path d="M44 13C52 3 59 6 63 3C60 12 51 15 45 16Z" fill="${RED}" ${LINE}/>`
};

// ---- semi italiani: coppe, denari, bastoni, spade (disegni a colori) ----
const ITA = {
  C: `<path d="M-.33-.38H.33C.33-.02.13.06.06.1V.27C.06.33.22.36.27.44H-.27C-.22.36-.06.33-.06.27V.1C-.13.06-.33-.02-.33-.38Z" fill="${GOLD}" stroke="#8a1222" stroke-width=".045"/><ellipse cx="0" cy="-.38" rx=".33" ry=".08" fill="${RED}" stroke="#8a1222" stroke-width=".04"/><path d="M-.26-.2H.26" stroke="${RED}" stroke-width=".05"/>`,
  Q: `<circle r=".45" fill="${GOLD}" stroke="#8a5d08" stroke-width=".045"/><circle r=".31" fill="none" stroke="${RED}" stroke-width=".06"/><path d="M0-.2L.06-.06L.2 0L.06.06L0 .2L-.06.06L-.2 0L-.06-.06Z" fill="${RED}"/>`,
  F: `<g transform="rotate(32)"><path d="M-.1-.5C.06-.52.13-.42.11-.32L.07.45C.07.51-.07.51-.07.45L-.13-.32C-.15-.42-.13-.49-.1-.5Z" fill="#8a5426" stroke="#3b2414" stroke-width=".04"/><path d="M.1-.18l.14-.07-.02.13zM-.12.02l-.14-.07.02.13zM.09.2l.14-.07-.02.13z" fill="#2f7d3a" stroke="#1d4d24" stroke-width=".02"/></g>`,
  P: `<g transform="rotate(-32)"><path d="M0-.52L.07-.4V.2H-.07V-.4Z" fill="#c9d3dc" stroke="${BLUE}" stroke-width=".035"/><path d="M0-.4V.18" stroke="${BLUE}" stroke-width=".02"/><rect x="-.21" y=".19" width=".42" height=".07" rx=".03" fill="${GOLD}" stroke="#8a5d08" stroke-width=".02"/><rect x="-.045" y=".26" width=".09" height=".17" fill="${RED}"/><circle cy=".47" r=".055" fill="${GOLD}"/></g>`
};
// ---- figure intere (un solo verso) per i mazzi italiani ----
const legs = (c1, c2) => `<path d="M24 86L22 106H33L35 88ZM48 86L50 106H39L37 88Z" fill="${c1}" ${LINE}/><path d="M18 106H35V110H16ZM54 106H37V110H56Z" fill="#3b2414"/><path d="M20 58C18 70 18 80 22 90H50C54 80 54 70 52 58Z" fill="${c2}" ${LINE}/>`;
const FULLFIG = {
  R: legs(BLUE, RED) + `<path d="M14 62C10 80 10 96 12 104H60C62 96 62 80 58 62Z" fill="${RED}" ${LINE}/><path d="M36 62V104" stroke="${GOLD}" stroke-width="3"/><path d="M14 80H58" stroke="${GOLD}" stroke-width="2.5"/><use href="#bu-R" x="0" y="6" width="72" height="56"/>`,
  C: `<path d="M64 74C72 80 70 92 66 100" stroke="#3b2414" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M20 92V108M28 94V108M50 94V108M58 92V108" stroke="#6b3b1a" stroke-width="5" stroke-linecap="round"/>
  <path d="M18 108h5M26 108h5M48 108h5M56 108h5" stroke="${INK}" stroke-width="3"/>
  <ellipse cx="40" cy="82" rx="26" ry="13" fill="#8a5426" ${LINE}/>
  <path d="M20 80C12 70 10 58 13 50L6 45C3 41 6 37 11 39L23 44C28 52 29 64 31 74Z" fill="#8a5426" ${LINE}/>
  <path d="M14 48C18 56 20 66 24 76" stroke="#3b2414" stroke-width="3" fill="none"/>
  <circle cx="10.5" cy="42" r="1.3" fill="${INK}"/><path d="M8 40L18 50" stroke="${GOLD}" stroke-width="1.2"/>
  <path d="M30 66H58V86H30Z" fill="${RED}" ${LINE}/><path d="M30 82H58" stroke="${GOLD}" stroke-width="2"/>
  <use href="#bu-C" x="10" y="12" width="64" height="50"/>`,
  F: legs(RED, GOLD) + `<path d="M16 60C14 72 16 82 20 90H52C56 82 58 72 56 60Z" fill="${GOLD}" ${LINE}/><path d="M20 76H52" stroke="${BLUE}" stroke-width="3"/><use href="#bu-F" x="0" y="6" width="72" height="56"/>`
};
// busto del cavaliere: elmo con pennacchio
BUST.C = robe(BLUE, GOLD, RED) + face(`<path d="M28.6 25C27.5 17 44.5 17 43.6 25L43 28C41 21 31 21 29 28Z" fill="#3b2414" ${LINE}/>`) + `<path d="M27 19C27 8 45 8 45 19L45 21H27Z" fill="#b9c2cc" ${LINE}/><path d="M36 9C40 0 50 2 52 -1C50 8 44 10 37 11Z" fill="${RED}" ${LINE}/>`;


// ---- mazzo Cartoon: forme tonde, sfumature morbide, occhi grandi (personaggi originali) ----
const GRAD = `
  <radialGradient id="gSkin" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffe3c8"/><stop offset="1" stop-color="#e9a87e"/></radialGradient>
  <radialGradient id="gRedC" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff7a7a"/><stop offset="1" stop-color="#c8102e"/></radialGradient>
  <radialGradient id="gGoldC" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#e59a00"/></radialGradient>
  <radialGradient id="gGreenC" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8ef07a"/><stop offset="1" stop-color="#1f8a3a"/></radialGradient>
  <radialGradient id="gPurpC" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#b9a2ff"/><stop offset="1" stop-color="#4b2fb3"/></radialGradient>
  <radialGradient id="gBlueC" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#1f5fc8"/></radialGradient>
  <radialGradient id="gCream" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#ffe6bf"/></radialGradient>
  <linearGradient id="gMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7fb"/><stop offset=".5" stop-color="#b8c4d2"/><stop offset="1" stop-color="#7d8ba0"/></linearGradient>
  <linearGradient id="gPanel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef3f9"/><stop offset="1" stop-color="#cbd6e3"/></linearGradient>
  <linearGradient id="gRedM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a5a"/><stop offset="1" stop-color="#a10d22"/></linearGradient>
  <linearGradient id="gBlueM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f8cff"/><stop offset="1" stop-color="#16348f"/></linearGradient>
  <linearGradient id="gGoldM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe066"/><stop offset="1" stop-color="#d18a00"/></linearGradient>`;
const shine = '<ellipse cx="-.14" cy="-.18" rx=".12" ry=".07" fill="#fff" opacity=".75" transform="rotate(-30 -.14 -.18)"/>';
const SUIT_C = {
  C: `<path d="M0 .46C-1-.1-.55-.8 0-.3C.55-.8 1-.1 0 .46Z" fill="url(#gRedC)" stroke="#8a0d1f" stroke-width=".04"/>${shine}`,
  Q: `<path d="M0-.52Q.1-.1.42 0Q.1.1 0 .52Q-.1.1-.42 0Q-.1-.1 0-.52Z" fill="url(#gGoldC)" stroke="#a85f00" stroke-width=".04"/><path d="M0-.3L.15 0L0 .3L-.15 0Z" fill="#fff" opacity=".35"/>`,
  F: `<circle cx="0" cy="-.25" r=".22" fill="url(#gGreenC)" stroke="#145c26" stroke-width=".035"/><circle cx="-.25" cy=".07" r=".22" fill="url(#gGreenC)" stroke="#145c26" stroke-width=".035"/><circle cx=".25" cy=".07" r=".22" fill="url(#gGreenC)" stroke="#145c26" stroke-width=".035"/><path d="M-.07.05L-.15.52H.15L.07.05Z" fill="#145c26"/><ellipse cx="-.06" cy="-.32" rx=".07" ry=".04" fill="#fff" opacity=".7"/>`,
  P: `<path d="M0-.54C-1 .04-.5.62-.06.22L-.16.54H.16L.06.22C.5.62 1 .04 0-.54Z" fill="url(#gPurpC)" stroke="#2a1873" stroke-width=".04"/><ellipse cx="-.16" cy="-.05" rx=".1" ry=".06" fill="#fff" opacity=".65" transform="rotate(-40 -.16 -.05)"/>`
};
const eyes = (y, r = 4.2) => `<ellipse cx="29" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="#fff" stroke="#3b2414" stroke-width=".8"/><ellipse cx="43" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="#fff" stroke="#3b2414" stroke-width=".8"/><circle cx="30" cy="${y + .8}" r="${r * .55}" fill="#3b2414"/><circle cx="44" cy="${y + .8}" r="${r * .55}" fill="#3b2414"/><circle cx="31" cy="${y - .6}" r="1" fill="#fff"/><circle cx="45" cy="${y - .6}" r="1" fill="#fff"/>`;
const cheeks = y => `<ellipse cx="23" cy="${y}" rx="3.2" ry="2" fill="#ff8a8a" opacity=".6"/><ellipse cx="49" cy="${y}" rx="3.2" ry="2" fill="#ff8a8a" opacity=".6"/>`;
const OL = 'stroke="#3b2414" stroke-width="1.2" stroke-linejoin="round"';
const FIG_C = {
  R: `<ellipse cx="36" cy="104" rx="22" ry="4" fill="#000" opacity=".12"/>
    <path d="M10 102C8 78 16 62 36 62C56 62 64 78 62 102Z" fill="url(#gRedC)" ${OL}/>
    <ellipse cx="36" cy="86" rx="15" ry="16" fill="url(#gGoldC)" ${OL}/><path d="M36 72V100" stroke="#a85f00" stroke-width="1.2"/>
    <ellipse cx="27" cy="103" rx="6" ry="3.5" fill="#5b3a1e"/><ellipse cx="45" cy="103" rx="6" ry="3.5" fill="#5b3a1e"/>
    <circle cx="36" cy="38" r="22" fill="url(#gSkin)" ${OL}/>${eyes(37)}${cheeks(45)}
    <path d="M24 49C28 58 44 58 48 49C44 52 28 52 24 49Z" fill="#fff" ${OL}/>
    <path d="M22 48C24 60 48 60 50 48C46 56 26 56 22 48Z" fill="#9a5a2a"/>
    <path d="M18 20L22 6L29 15L36 3L43 15L50 6L54 20Q36 25 18 20Z" fill="url(#gGoldC)" ${OL}/><circle cx="36" cy="12" r="2.4" fill="url(#gRedC)"/>`,
  D: `<ellipse cx="36" cy="104" rx="22" ry="4" fill="#000" opacity=".12"/>
    <path d="M12 104C14 80 22 64 36 64C50 64 58 80 60 104Z" fill="url(#gPurpC)" ${OL}/>
    <path d="M18 92Q36 98 54 92" stroke="#ffe680" stroke-width="2" fill="none"/>
    <path d="M14 46C10 26 22 12 36 12C50 12 62 26 58 46L62 62C56 60 52 54 52 48Z" fill="#ff8a3a" ${OL}/>
    <circle cx="36" cy="38" r="19" fill="url(#gSkin)" ${OL}/>
    <path d="M17 34C20 20 30 16 36 16C46 16 54 22 55 34C48 28 40 26 30 30C26 32 22 34 17 34Z" fill="#ff8a3a" ${OL}/>
    ${eyes(39, 3.8)}${cheeks(46)}<path d="M31 49Q36 53 41 49" stroke="#c8102e" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M27 17L31 10L36 15L41 10L45 17Z" fill="url(#gGoldC)" ${OL}/><circle cx="36" cy="13" r="1.8" fill="url(#gBlueC)"/>`,
  F: `<ellipse cx="36" cy="105" rx="20" ry="4" fill="#000" opacity=".12"/>
    <path d="M26 88V102M46 88V102" stroke="#1f5fc8" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="25" cy="104" rx="7" ry="3.6" fill="#fff" ${OL}/><ellipse cx="47" cy="104" rx="7" ry="3.6" fill="#fff" ${OL}/>
    <path d="M14 92C12 74 20 62 36 62C52 62 60 74 58 92Z" fill="url(#gGreenC)" ${OL}/><path d="M30 64Q36 72 42 64" stroke="#145c26" stroke-width="1.4" fill="none"/>
    <circle cx="36" cy="40" r="20" fill="url(#gSkin)" ${OL}/>${eyes(40)}${cheeks(47)}
    <circle cx="24" cy="44" r=".8" fill="#9a5a2a"/><circle cx="21" cy="46" r=".8" fill="#9a5a2a"/><circle cx="48" cy="44" r=".8" fill="#9a5a2a"/><circle cx="51" cy="46" r=".8" fill="#9a5a2a"/>
    <path d="M29 50Q36 57 43 50" stroke="#3b2414" stroke-width="1.6" fill="#fff" stroke-linecap="round"/>
    <path d="M15 33C16 18 56 18 57 33Z" fill="url(#gBlueC)" ${OL}/><path d="M15 33C6 34 4 30 8 28L18 29Z" fill="url(#gBlueC)" ${OL}/><circle cx="36" cy="22" r="2" fill="#ffe680"/>`
};
// ---- mazzo Robot: robot giganti originali, metallo, visiere e corna a V ----
const SUIT_R = {
  C: `<path d="M0 .46C-1-.1-.55-.8 0-.3C.55-.8 1-.1 0 .46Z" fill="url(#gRedM)" stroke="#2a0a10" stroke-width=".05"/><path d="M0 .2C-.5-.1-.3-.45 0-.15C.3-.45.5-.1 0 .2Z" fill="none" stroke="#ffd0d0" stroke-width=".04"/>`,
  Q: `<path d="M0-.54L.4 0L0 .54L-.4 0Z" fill="url(#gGoldM)" stroke="#3a2600" stroke-width=".05"/><path d="M0-.3L.22 0L0 .3L-.22 0Z" fill="none" stroke="#fff3b0" stroke-width=".04"/>`,
  F: `<path d="M-.06.02L-.16.52H.16L.06.02Z" fill="#2c3a4d"/>${[[0, -.26], [-.26, .06], [.26, .06]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".21" fill="url(#gMetal)" stroke="#141b26" stroke-width=".045"/><circle cx="${x}" cy="${y}" r=".08" fill="#30e0ff"/>`).join('')}`,
  P: `<path d="M0-.54L.38-.08L.18.18L.1.18L.16.52H-.16L-.1.18L-.18.18L-.38-.08Z" fill="url(#gBlueM)" stroke="#0a1640" stroke-width=".05"/><path d="M0-.3L.18-.08H-.18Z" fill="#9fd8ff"/>`
};
const ML = 'stroke="#141b26" stroke-width="1.3" stroke-linejoin="round"';
const FIG_R = {
  R: `<path d="M6 60H66L70 82L60 92H12L2 82Z" fill="url(#gBlueM)" ${ML}/>
    <path d="M20 62H52L48 96H24Z" fill="url(#gRedM)" ${ML}/><path d="M24 66L36 84L48 66" fill="none" stroke="url(#gGoldM)" stroke-width="5"/>
    <path d="M26 96H46V106H26Z" fill="url(#gMetal)" ${ML}/><path d="M18 106H54V110H18Z" fill="#141b26"/>
    <rect x="0" y="62" width="10" height="26" rx="3" fill="url(#gMetal)" ${ML}/><rect x="62" y="62" width="10" height="26" rx="3" fill="url(#gMetal)" ${ML}/>
    <path d="M22 26H50L54 46L46 58H26L18 46Z" fill="url(#gMetal)" ${ML}/>
    <path d="M24 36H48L46 44H26Z" fill="#141b26"/><path d="M27 38H34L33 42H28ZM38 38H45L44 42H39Z" fill="#ffe066"/>
    <path d="M29 50H43M29 53H43" stroke="#141b26" stroke-width="1.4"/>
    <path d="M36 28L14 6L20 4L36 20L52 4L58 6Z" fill="url(#gGoldM)" ${ML}/><rect x="31" y="20" width="10" height="9" rx="2" fill="url(#gRedM)" ${ML}/>`,
  D: `<path d="M18 62H54L58 78L50 100H22L14 78Z" fill="url(#gMetal)" ${ML}/>
    <path d="M26 64H46L42 82H30Z" fill="#ff6fae" ${ML}/><circle cx="36" cy="72" r="4" fill="#30e0ff" stroke="#141b26"/>
    <path d="M24 100L22 110H32L33 100ZM48 100L50 110H40L39 100Z" fill="#ff6fae" ${ML}/>
    <ellipse cx="36" cy="40" rx="17" ry="19" fill="#fff" ${ML}/><path d="M22 34Q36 26 50 34L48 44Q36 48 24 44Z" fill="#141b26"/>
    <path d="M26 37Q30 34 34 37M38 37Q42 34 46 37" stroke="#30e0ff" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M19 36L8 20L12 18L22 32ZM53 36L64 20L60 18L50 32Z" fill="#ff6fae" ${ML}/><circle cx="9" cy="19" r="2.4" fill="#30e0ff"/><circle cx="63" cy="19" r="2.4" fill="#30e0ff"/>
    <path d="M32 52H40" stroke="#ff6fae" stroke-width="2" stroke-linecap="round"/>`,
  F: `<rect x="14" y="62" width="44" height="32" rx="4" fill="#7c8f3a" ${ML}/><path d="M20 70H52M20 78H52" stroke="#4d5a20" stroke-width="2"/>
    <rect x="22" y="94" width="10" height="12" fill="url(#gMetal)" ${ML}/><rect x="40" y="94" width="10" height="12" fill="url(#gMetal)" ${ML}/><path d="M18 106H36V110H18ZM36 106H54V110H36Z" fill="#141b26"/>
    <rect x="4" y="64" width="10" height="22" rx="3" fill="url(#gMetal)" ${ML}/><rect x="58" y="64" width="10" height="22" rx="3" fill="url(#gMetal)" ${ML}/>
    <rect x="18" y="26" width="36" height="32" rx="6" fill="#9aad48" ${ML}/>
    <circle cx="36" cy="41" r="9" fill="#141b26"/><circle cx="36" cy="41" r="5.5" fill="#ff3b3b"/><circle cx="34" cy="39" r="1.6" fill="#fff"/>
    <path d="M24 54H48" stroke="#4d5a20" stroke-width="2"/><path d="M48 26L54 6" stroke="#141b26" stroke-width="2"/><circle cx="54" cy="5" r="3" fill="#ff3b3b" stroke="#141b26"/>`
};

const DECKS = {
  genovesi: { name: 'Genovesi', ita: false, idx: ['A', '2', '3', '4', '5', '6', '7', 'F', 'D', 'R'], back: ['#8e1b24', '#a8262f'],
    fig: ['Fante', 'Donna', 'Re'], bust: ['F', 'D', 'R'] },
  // solo numero e seme, grandi e in quattro colori: si legge anche con le carte sovrapposte su schermi piccoli
  essenziale: { name: 'Essenziale', ita: false, big: true, idx: ['A', '2', '3', '4', '5', '6', '7', 'F', 'D', 'R'], back: ['#17324d', '#24507a'],
    fig: ['Fante', 'Donna', 'Re'], bust: ['F', 'D', 'R'], colors: { C: '#c8102e', Q: '#1457b8', F: '#127339', P: '#17181c' } },
  francesi: { name: 'Francesi', ita: false, idx: ['A', '2', '3', '4', '5', '6', '7', 'J', 'Q', 'K'], back: ['#1f3f8a', '#2b55b0'],
    fig: ['Fante', 'Donna', 'Re'], bust: ['F', 'D', 'R'], alt: true },
  napoletane: { name: 'Napoletane', ita: true, idx: ['1', '2', '3', '4', '5', '6', '7', 'F', 'C', 'R'], back: ['#1f4fa3', '#e9eef7'],
    fig: ['Fante', 'Cavallo', 'Re'], bust: ['F', 'C', 'R'] },
  cartoon: { name: 'Cartoon', ita: false, style: 'c', idx: ['A', '2', '3', '4', '5', '6', '7', 'F', 'D', 'R'], back: ['#ff9a3c', '#ffc04d'],
    fig: ['Fante', 'Donna', 'Re'], bust: ['F', 'D', 'R'], font: 'Fredoka,Rubik,system-ui,sans-serif' },
  robot: { name: 'Robot', ita: false, style: 'r', idx: ['A', '2', '3', '4', '5', '6', '7', 'F', 'D', 'R'], back: ['#0f1c3d', '#1c3470'],
    fig: ['Fante', 'Donna', 'Re'], bust: ['F', 'D', 'R'], font: 'Orbitron,Rubik,system-ui,sans-serif' }
};
const SNAME = { fr: { C: 'cuori', Q: 'quadri', F: 'fiori', P: 'picche' }, it: { C: 'coppe', Q: 'denari', F: 'bastoni', P: 'spade' } };
const SSYM = { C: '♥\uFE0E', Q: '♦\uFE0E', F: '♣\uFE0E', P: '♠\uFE0E' };
let D = DECKS.genovesi;

const PIPS = {
  1: [], 2: [[50, 32], [50, 108]], 3: [[50, 30], [50, 70], [50, 110]],
  4: [[33, 32], [67, 32], [33, 108], [67, 108]],
  5: [[33, 32], [67, 32], [50, 70], [33, 108], [67, 108]],
  6: [[33, 32], [67, 32], [33, 70], [67, 70], [33, 108], [67, 108]],
  7: [[33, 32], [67, 32], [50, 51], [33, 70], [67, 70], [33, 108], [67, 108]]
};
// 8, 9 e 10 numerici: servono solo ai giochi con 52 carte (King)
const PIPS52 = {
  8: [[33, 32], [67, 32], [50, 51], [33, 70], [67, 70], [50, 89], [33, 108], [67, 108]],
  9: [[33, 28], [67, 28], [33, 56], [67, 56], [50, 70], [33, 84], [67, 84], [33, 112], [67, 112]],
  10: [[33, 28], [67, 28], [50, 42], [33, 56], [67, 56], [33, 84], [67, 84], [50, 98], [33, 112], [67, 112]]
};
// Nella Cirulla una carta ha v = 1..10 (8, 9, 10 sono le figure). Nei giochi con 52 carte ha n = 1..13:
// norm la riporta a v, oppure segnala con big che è un 8, 9 o 10 numerico.
const norm = c => !c.n ? { s: c.s, v: c.v, big: 0 } : c.n <= 7 ? { s: c.s, v: c.n, big: 0 } : c.n <= 10 ? { s: c.s, v: 0, big: c.n } : { s: c.s, v: c.n - 3, big: 0 };
const ixOf = c => { const k = norm(c); return k.big ? String(k.big) : D.idx[k.v - 1]; };

// definizioni condivise, inserite una volta nel documento
const defs = document.createElementNS(NS, 'svg');
defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.style.position = 'absolute';
const ALT = { R: robe(BLUE, RED, GOLD) , D: robe(RED, GOLD, BLUE), F: robe('#2f7d3a', RED, GOLD) };
const altBust = k => BUST[k].replace(robe(k === 'R' ? RED : k === 'D' ? BLUE : GOLD, k === 'R' ? GOLD : k === 'D' ? RED : BLUE, k === 'R' ? BLUE : k === 'D' ? GOLD : RED), ALT[k]);
defs.innerHTML = '<defs>' +
  Object.entries(SUIT).map(([s, p]) => `<symbol id="su${s}" viewBox="-.5 -.5 1 1" overflow="visible">${p}</symbol>`).join('') +
  Object.entries(ITA).map(([s, p]) => `<symbol id="si${s}" viewBox="-.5 -.5 1 1" overflow="visible">${p}</symbol>`).join('') +
  Object.entries(BUST).map(([k, p]) => `<symbol id="bu${k}" viewBox="0 0 72 56">${p}</symbol><symbol id="bu-${k}" viewBox="0 0 72 56" overflow="visible">${p}</symbol>`).join('') +
  ['R', 'D', 'F'].map(k => `<symbol id="ba${k}" viewBox="0 0 72 56">${altBust(k)}</symbol>`).join('') +
  Object.entries(FULLFIG).map(([k, p]) => `<symbol id="ff${k}" viewBox="0 0 72 112" overflow="visible">${p}</symbol>`).join('') +
  GRAD +
  Object.entries(SUIT_C).map(([x, p]) => `<symbol id="sc${x}" viewBox="-.5 -.5 1 1" overflow="visible">${p}</symbol>`).join('') +
  Object.entries(SUIT_R).map(([x, p]) => `<symbol id="sr${x}" viewBox="-.5 -.5 1 1" overflow="visible">${p}</symbol>`).join('') +
  Object.entries(FIG_C).map(([k, p]) => `<symbol id="fc${k}" viewBox="0 0 72 112" overflow="visible">${p}</symbol>`).join('') +
  Object.entries(FIG_R).map(([k, p]) => `<symbol id="fr${k}" viewBox="0 0 72 112" overflow="visible">${p}</symbol>`).join('') +
  '</defs>';
document.body.prepend(defs);

const pip = (s, x, y, size, flip) =>
  `<use href="#${D.style ? 's' + D.style : D.ita ? 'si' : 'su'}${s}" x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}"${flip ? ` transform="rotate(180 ${x} ${y})"` : ''}/>`;

function colOf(c) {
  return D.colors ? D.colors[c.s] : D.style === 'c' ? { C: '#c8102e', Q: '#d07a00', F: '#1f8a3a', P: '#4b2fb3' }[c.s]
    : D.style === 'r' ? { C: '#b3122a', Q: '#a86a00', F: '#2c3a4d', P: '#16348f' }[c.s]
    : D.ita ? INK : (c.s === 'C' || c.s === 'Q' ? RED : INK);
}
function svg(c0, matta) {
  const c = norm(c0), col = colOf(c), ix = ixOf(c0);
  const star = matta ? `<path d="M88 6l1.8 3.9 4.2.5-3.1 2.9.8 4.2-3.7-2.1-3.7 2.1.8-4.2-3.1-2.9 4.2-.5z" fill="${GOLD}" stroke="#8a6410" stroke-width=".6"/>` : '';
  if (D.big) return `<svg viewBox="0 0 100 140" fill="${col}" aria-hidden="true"><rect x=".5" y=".5" width="99" height="139" rx="9" fill="#fff" stroke="#b9bfc6"/>
    <text x="${ix.length > 1 ? 33 : 28}" y="41" text-anchor="middle" font-size="46"${ix.length > 1 ? ' textLength="54" lengthAdjust="spacingAndGlyphs"' : ''} font-weight="800" font-family="Rubik,system-ui,sans-serif">${ix}</text>
    ${pip(c.s, 28, 62, 34)}${pip(c.s, 64, 105, 58)}${star}</svg>`;
  const idx = `<text x="10" y="19" text-anchor="middle" font-size="16"${ix.length > 1 ? ' textLength="15" lengthAdjust="spacingAndGlyphs"' : ''} font-weight="800" font-family="${D.font || 'Rubik,system-ui,sans-serif'}">${ix}</text>${pip(c.s, 10, 28, D.ita ? 12 : 10)}`;
  let body = '';
  if (c.v === 1) {
    body = D.ita ? `<circle cx="50" cy="70" r="30" fill="none" stroke="${GOLD}" stroke-width="1.5" opacity=".7"/>${pip(c.s, 50, 70, 50)}`
      : `<circle cx="50" cy="70" r="27" fill="none" stroke="${col}" stroke-width="1.2" opacity=".5"/><circle cx="50" cy="70" r="23" fill="none" stroke="${GOLD}" stroke-width="1.5"/>${pip(c.s, 50, 70, 36)}`;
  } else if (c.big || c.v <= 7) {
    body = (c.big ? PIPS52[c.big] : PIPS[c.v]).map(([x, y]) => pip(c.s, x, y, (D.pipSize || (D.ita ? 24 : D.style === 'c' ? 23 : 21)) * (c.big > 8 ? .82 : c.big ? .92 : 1), D.flip !== undefined ? D.flip && y > 72 : !D.ita && D.style !== 'c' && y > 72)).join('');
  } else if (D.style) {
    const k = D.bust[c.v - 8];
    const fr = D.figBg !== undefined ? D.figBg : D.style === 'r' ? `<path d="M22 13H78L84 19V121L78 127H22L16 121V19Z" fill="#dfe7f1" stroke="#2c3a4d" stroke-width="1.4"/><path d="M16 96H84" stroke="#9aa8b8" stroke-width="1"/>` : '<ellipse cx="50" cy="66" rx="34" ry="44" fill="#fff" opacity=".55"/>';
    body = `${fr}<use href="#f${D.style}${k}" x="18" y="14" width="64" height="100" style="color:${col}"/>${pip(c.s, 74, 120, 16)}`;
  } else if (D.ita) {
    const k = D.bust[c.v - 8];
    const fr = D.frame ? `<rect x="17" y="13" width="66" height="114" rx="3" fill="#fbf1d6" stroke="${INK}" stroke-width="1.4"/><rect x="20" y="16" width="60" height="108" rx="2" fill="none" stroke="${RED}" stroke-width=".8"/>` : '';
    body = `${fr}<use href="#ff${k}" x="${D.frame ? 22 : 16}" y="${D.frame ? 17 : 12}" width="${D.frame ? 56 : 66}" height="${D.frame ? 88 : 102}"/>${pip(c.s, 68, D.frame ? 112 : 118, 18)}`;
  } else {
    const k = D.bust[c.v - 8], sym = (D.alt ? 'ba' : 'bu') + k;
    body = `<rect x="17" y="13" width="66" height="114" rx="4" fill="#fff8e8" stroke="${INK}" stroke-width="1"/>
      <use href="#${sym}" x="18" y="14" width="64" height="56"/>
      <use href="#${sym}" x="18" y="14" width="64" height="56" transform="rotate(180 50 70)"/>
      <path d="M17 70H83" stroke="${INK}" stroke-width=".8"/>
      ${pip(c.s, 26, 23, 11)}${pip(c.s, 74, 117, 11, true)}`;
  }
  const br = D.ita || D.style === 'c' ? '' : `<g transform="rotate(180 50 70)">${idx}</g>`;
  const face = D.face ? D.face : D.style === 'c' ? '<rect x=".8" y=".8" width="98.4" height="138.4" rx="12" fill="url(#gCream)" stroke="#e9c98f" stroke-width="1.6"/>'
    : D.style === 'r' ? '<rect x=".5" y=".5" width="99" height="139" rx="7" fill="url(#gPanel)" stroke="#5b6b7d"/><path d="M6 46H14M86 46H94M6 94H14M86 94H94" stroke="#9aa8b8" stroke-width="1"/>' + [[6, 6], [94, 6], [6, 134], [94, 134]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#8796aa"/>`).join('')
    : '<rect x=".5" y=".5" width="99" height="139" rx="9" fill="#fffdf6" stroke="#cfc6b0"/>';
  return `<svg viewBox="0 0 100 140" fill="${col}" aria-hidden="true">
    ${face}
    ${idx}${br}${body}${star}</svg>`;
}
const back = () => `<svg viewBox="0 0 100 140" aria-hidden="true"><rect x=".5" y=".5" width="99" height="139" rx="9" fill="#fffdf6" stroke="#cfc6b0"/><rect x="7" y="7" width="86" height="126" rx="5" style="fill:var(--b1)"/><rect x="7" y="7" width="86" height="126" rx="5" fill="url(#backPat)"/><path d="M50 50L64 70L50 90L36 70Z" fill="#f2c14e" opacity=".9"/></svg>`;

function setDeck(name) {
  D = DECKS[name] || DECKS.genovesi;
  const r = document.documentElement.style;
  r.setProperty('--b1', D.back[0]); r.setProperty('--b2', D.back[1]);
  const pat = document.getElementById('backPat');
  if (!pat) {
    defs.querySelector('defs').insertAdjacentHTML('beforeend', '<pattern id="backPat" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="12" style="fill:var(--b2)"/></pattern>');
  }
}
setDeck('genovesi');
const suitName = s => D.names ? D.names[s] : SNAME[D.ita ? 'it' : 'fr'][s];
const label = c => D.ita || D.names ? `${ixOf(c)} di ${suitName(c.s)}` : ixOf(c) + SSYM[c.s];
const cardName = c => `${norm(c).big ? ['Otto', 'Nove', 'Dieci'][c.n - 8] : ['Asso', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei', 'Sette', ...D.fig][norm(c).v - 1]} di ${suitName(c.s)}`;
const figNames = () => D.fig;
const symId = s => (D.style ? 's' + D.style : D.ita ? 'si' : 'su') + s;
// carta piccola per le carte scoperte degli avversari: indice e seme ben visibili
function mini(c) {
  const col = colOf(c), dark = D.style === 'n' || D.style === 's';
  return `<svg viewBox="0 0 40 56" fill="${col}" aria-hidden="true"><rect x=".5" y=".5" width="39" height="55" rx="5" fill="${dark ? '#11131c' : '#fffdf6'}" stroke="#cfc6b0"/>
    <text x="20" y="21" text-anchor="middle" font-size="17" font-weight="800" font-family="Rubik,system-ui,sans-serif">${ixOf(c)}</text>
    <use href="#${symId(c.s)}" x="8" y="26" width="24" height="24"/></svg>`;
}
function addDeck(key, cfg, defsHTML) { DECKS[key] = cfg; if (defsHTML) defs.querySelector('defs').insertAdjacentHTML('beforeend', defsHTML); }
const short = c => D.ita ? ixOf(c) : ixOf(c) + SSYM[c.s];
window.CardArt = { svg, mini, back, setDeck, addDeck, symId, label, cardName, suitName, figNames, short, color: s => colOf({ s }), DECKS, deck: () => D, idx: () => D.idx };
}
