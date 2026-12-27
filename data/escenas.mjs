// Dibujos de las bandas: las vecinas chismosas y el señor del balance. El movimiento está en src/styles.css.
const O = 'stroke="#261816" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const limb = (d, width, color) => `<path d="${d}" fill="none" stroke="#261816" stroke-width="${width + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

// Cada señora mira a la derecha; la segunda se voltea. El origen es la baranda.
const face = (skin) => `<path d="M-4-48H10V-34H-4Z" fill="${skin}" ${O}/><ellipse cx="4" cy="-62" rx="19" ry="21" fill="${skin}" ${O}/><path d="M21-66Q30-59 21-56" fill="${skin}" ${O}/>
<g class="ojos" fill="#261816"><circle cx="5" cy="-65" r="2.6"/><circle cx="15" cy="-65" r="2.6"/></g>`;
const rolos = [[-23, -70], [-19, -84], [-5, -92], [10, -90]].map(([x, y]) => `<rect x="${x}" y="${y}" width="15" height="11" rx="5" fill="#F58BB0" ${O}/>`).join('');
const vecina = `<g class="vecina">
${limb('M-20-24L-30 0H-6', 8, '#E2A578')}
<path d="M-30 14Q-36-28-14-37H14Q34-28 30 14Z" fill="#7CC3E0" ${O}/><g fill="#FFFFFF"><circle cx="-14" cy="-20" r="3"/><circle cx="2" cy="-26" r="3"/><circle cx="-6" cy="-6" r="3"/><circle cx="12" cy="-12" r="3"/><circle cx="-22" cy="-4" r="3"/></g>
<g class="cabeza">${face('#E2A578')}<path d="M0-73Q5-77 9-73M13-74Q17-77 20-73" fill="none" stroke="#5B5350" stroke-width="2.5" stroke-linecap="round"/><path d="M-15-54Q-20-84 4-84 20-84 21-74 4-80-6-70-9-62-10-52Z" fill="#8B827E" ${O}/>${rolos}<ellipse class="boca" cx="13" cy="-50" rx="4.500" ry="4" fill="#8E1B1B"/></g>
${limb('M18-24L38-2 31-40', 8, '#E2A578')}<ellipse cx="30" cy="-47" rx="6" ry="10" fill="#E2A578" ${O}/>
</g>`;
const comadre = `<g class="vecina">
${limb('M-20-24L-30 0H-6', 8, '#8D5A3B')}
<path d="M-30 14Q-36-28-14-37H14Q34-28 30 14Z" fill="#F2B632" ${O}/><path d="M-12-37Q0-20 13-37" fill="#FFFFFF" ${O}/>
<g class="cabeza">${face('#8D5A3B')}<path d="M0-74Q5-79 9-75M13-76Q17-79 20-75" fill="none" stroke="#261816" stroke-width="2.5" stroke-linecap="round"/><path d="M-15-52Q-24-88 4-88 24-88 22-73 4-80-6-68-10-60-11-50Z" fill="#C2297A" ${O}/><path d="M6-86Q-8-104-10-90-8-84 6-86ZM6-86Q20-104 22-91 20-84 6-86Z" fill="#C2297A" ${O}/><circle cx="-10" cy="-44" r="5" fill="none" stroke="#D99A1B" stroke-width="3"/><ellipse class="boca" cx="13" cy="-50" rx="4.500" ry="4" fill="#5E140B"/></g>
<g class="abanico"><path d="M42-14L24-46Q42-60 62-44Z" fill="#D9392B" ${O}/><path d="M42-14L33-51M42-14L43-53M42-14L53-50" stroke="#FFF8F6" stroke-width="2"/></g>
${limb('M18-24L34 0 42-12', 8, '#8D5A3B')}
</g>`;
const balcon = (x, wall, shutter) => `<g transform="translate(${x} 0)"><path d="M0 192V14H190V192Z" fill="${wall}" ${O}/><path d="M-6 14H196" stroke="#261816" stroke-width="7" stroke-linecap="round"/><path d="M80 180V56Q124 14 168 56V180Z" fill="#FFF1E2" ${O}/><path d="M44 52H80V180H44Z" fill="${shutter}" ${O}/><path d="M51 66H73M51 78H73M51 90H73M51 102H73M51 114H73" stroke="#261816" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"/></g>`;
const bars = Array.from({ length: 11 }, (_, i) => `M${12 + i * 17} 136V184`).join('');
const baranda = `<path d="${bars}" stroke="#261816" stroke-width="3"/><path d="M2 135H192" stroke="#261816" stroke-width="7" stroke-linecap="round"/><path d="M-4 184H198V194H-4Z" fill="#E9DAD2" ${O}/>`;
const mata = `<g transform="translate(24 132)"><path d="M0-14Q-20-22-20-38-6-34 0-14ZM0-14Q-8-36 2-48 12-34 0-14ZM0-14Q8-32 24-32 18-16 0-14Z" fill="#3E8E57" ${O}/><path d="M-12-15H12L9 1H-9Z" fill="#C8643C" ${O}/></g>`;
const gato = `<g transform="translate(26 132)"><path class="cola" d="M-9-3Q-24 4-20 22" fill="none" stroke="#261816" stroke-width="6" stroke-linecap="round"/><path d="M-13 1Q-15-22 0-24 13-22 12 1Z" fill="#4A4340" ${O}/><path d="M-9-30L-9-42-2-37H5L12-42 12-28Q10-19 1-19-9-20-9-30Z" fill="#4A4340" ${O}/><circle cx="0" cy="-30" r="1.8" fill="#F2D25C"/><circle cx="7" cy="-30" r="1.8" fill="#F2D25C"/></g>`;
const habla = (x, cls) => `<path class="chisme ${cls}" d="M${x} 66l10-6M${x + 2} 76h12M${x} 86l10 6" stroke="#A62515" stroke-width="3" stroke-linecap="round"/>`;

// Los demás vecinos. Todos miran a la derecha; los del lado derecho se voltean para mirar al centro.
const torso = (color) => `<path d="M-30 14Q-36-28-14-37H14Q34-28 30 14Z" fill="${color}" ${O}/>`;
const oreja = `<g class="vecina">${limb('M18-24L30 0H6', 8, '#C98B5E')}${torso('#FFFFFF')}<path d="M-9-37Q0-22 10-37" fill="#C98B5E" ${O}/>
<g class="cabeza">${face('#C98B5E')}<ellipse class="boca" cx="13" cy="-46" rx="4.500" ry="4" fill="#5E140B"/><path d="M8-50Q15-56 22-50" fill="none" stroke="#261816" stroke-width="4.5" stroke-linecap="round"/><path d="M-16-66Q-18-88 4-88 21-88 21-72H34Q37-67 31-65Z" fill="#1E6FB0" ${O}/></g>
${limb('M-18-22L-34-8-20-48', 8, '#C98B5E')}<ellipse cx="-17" cy="-56" rx="6" ry="10" transform="rotate(18 -17 -56)" fill="#C98B5E" ${O}/></g>`;
const cafe = `<g class="vecina">${limb('M-20-24L-30 0H-6', 8, '#F0C3A0')}${torso('#4FA36B')}<path d="M-12-37Q0-24 13-37" fill="#FFFFFF" ${O}/>
<g class="cabeza"><circle cx="-13" cy="-84" r="9" fill="#E9E4E1" ${O}/>${face('#F0C3A0')}<path d="M-15-52Q-22-86 4-85 22-85 21-74 6-82-6-68-10-60-11-50Z" fill="#E9E4E1" ${O}/><g fill="none" stroke="#261816" stroke-width="2"><circle cx="5" cy="-65" r="6.500"/><circle cx="17" cy="-65" r="5.500"/><path d="M-2-65L-11-67"/></g><ellipse class="boca" cx="13" cy="-49" rx="4.500" ry="4" fill="#5E140B"/><path class="risa" d="M8-49Q13-46 18-50" fill="none" ${O}/></g>
<path class="vapor" d="M34-46Q29-52 34-58T34-70M41-46Q36-52 41-58T41-70" fill="none" stroke="#8D706B" stroke-width="2" stroke-linecap="round"/><path d="M45-38Q54-38 52-31 50-26 44-28" fill="none" ${O}/><path d="M28-41H46L44-24H30Z" fill="#FFFFFF" ${O}/>${limb('M18-24L36 2 34-18', 8, '#F0C3A0')}</g>`;
const movil = `<g class="vecina"><path d="M-14-70Q-34-40-24-8H10L4-60Z" fill="#2B1B17" ${O}/>${limb('M-20-24L-30 0H-6', 8, '#A66A45')}${torso('#E2574C')}
<g class="cabeza">${face('#A66A45')}<path d="M-14-46Q-26-88 4-88 24-88 22-70 10-72 2-80-6-70-9-46Z" fill="#2B1B17" ${O}/><ellipse class="boca" cx="13" cy="-50" rx="4.500" ry="4" fill="#5E140B"/><path class="risa" d="M9-51Q14-46 19-52" fill="none" ${O}/></g>
<rect x="30" y="-58" width="17" height="29" rx="3.500" transform="rotate(12 38 -44)" fill="#261816"/><path d="M29-52L32-33" stroke="#9CC9D6" stroke-width="3" stroke-linecap="round"/>${limb('M18-24L40 0 40-26', 8, '#A66A45')}</g>`;
const perro = `<g transform="translate(124 134)"><path d="M-20 12Q-24-26 0-30 24-26 20 12Z" fill="#C98A4B" ${O}/><g class="cabeza is-perro"><path d="M-14-44Q-18-66 4-66 18-66 20-54L36-50Q40-40 30-36L12-32Q-12-30-14-44Z" fill="#C98A4B" ${O}/><path d="M22-37Q24-22 30-26 34-30 30-37Z" fill="#F07C8B" ${O}/><path class="oreja" d="M-4-62Q-22-60-20-38-10-36-4-48Z" fill="#7A4A25" ${O}/><circle cx="10" cy="-54" r="2.600" fill="#261816"/><ellipse cx="35" cy="-48" rx="4" ry="3.500" fill="#261816"/></g>${limb('M-10 0V4', 9, '#C98A4B')}${limb('M12 0V4', 9, '#C98A4B')}</g>`;
const jaula = `<g transform="translate(124 40)"><path d="M0-6V8" stroke="#261816" stroke-width="2.5"/><g class="canario"><path d="M-13 40L-6 34Q-6 26 3 26 11 27 9 35 7 42-4 41Z" fill="#F7CF3C" ${O}/><path d="M10 31L15 33 9 35Z" fill="#E07B2C"/><circle cx="5" cy="31" r="1.500" fill="#261816"/></g><path d="M-20 48V26Q-18 8 0 8 18 8 20 26V48Z" fill="none" ${O}/><path d="M-10 48V13M0 48V8M10 48V13" stroke="#261816" stroke-width="1.600"/><path d="M-23 48H23" stroke="#261816" stroke-width="5" stroke-linecap="round"/></g>`;
const ropa = `<g class="tendida"><path d="M18 134H58V172Q38 178 18 172Z" fill="#FFFFFF" ${O}/><path d="M19 146H57M19 158H57" stroke="#D9392B" stroke-width="5"/></g><g class="tendida is-otra"><path d="M116 134H164L166 180H146L141 152 134 180H113Z" fill="#4A74A8" ${O}/><path d="M118 142H163" stroke="#261816" stroke-opacity=".4" stroke-width="2.5"/></g>`;
const mirona = (color) => `<path d="M80 58H168V180H80Z" fill="#3A2723" ${O}/><g class="ojos-puerta"><circle cx="119" cy="104" r="6" fill="#FFFFFF"/><circle cx="131" cy="104" r="6" fill="#FFFFFF"/><circle cx="121" cy="104" r="2.800" fill="#261816"/><circle cx="133" cy="104" r="2.800" fill="#261816"/></g><path d="M80 58H112V180H80ZM138 58H168V180H138Z" fill="${color}" ${O}/><path d="M87 72H105M87 86H105M87 100H105M87 114H105M145 72H161M145 86H161M145 100H161M145 114H161" stroke="#261816" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"/>`;

const PASO = 230;
// Lugar en la cuadra: en el 0 y el 1 se chismea. Del 1 en adelante van volteados. src/app.js sortea quién va en cada lugar.
const piso = (lugar, wall, shutter, dentro, fuera = '') => {
  const x = 50 + lugar * PASO;
  return `<g class="piso${[' is-habla', ' is-habla is-otra'][lugar] ?? ''}" transform="${lugar > 0 ? `translate(${x + 190} 0) scale(-1 1)` : `translate(${x} 0)`}">${balcon(0, wall, shutter)}${dentro}${baranda}${fuera}</g>`;
};
const persona = (quien) => `<g transform="translate(142 134)">${quien}</g>`;

export const chismosas = `<svg class="chismosas" viewBox="0 10 520 185" aria-hidden="true">
<g id="cuadra">
${piso(-3, '#C9B6E4', '#7A5BA8', mirona('#7A5BA8'), mata)}
${piso(-2, '#F4B3A2', '#3F8F6B', jaula, ropa)}
${piso(-1, '#A9CDEB', '#E0A030', persona(oreja), mata)}
${piso(0, '#F7D88C', '#2E7BB4', persona(vecina), mata)}
${piso(1, '#A5D6C8', '#D9694A', persona(comadre), gato)}
${piso(2, '#F2C2D3', '#4C6FB1', persona(cafe), mata)}
${piso(3, '#F6E08E', '#B5473A', perro)}
${piso(4, '#B9DDB0', '#2E7BB4', persona(movil), gato)}
${habla(244, '')}<g transform="translate(520 0) scale(-1 1)">${habla(244, 'is-otra')}</g></g>
<g class="vecinos-mas"><use href="#cuadra" x="${-8 * PASO}"/><use href="#cuadra" x="${8 * PASO}"/></g>
</svg>`;

// Nubecitas de humo: manchas con degradado, sin borde. Cada una sale con otro rumbo y otro giro.
const humo = (cls, x, y, puffs) => `<g class="humo ${cls}"><g transform="translate(${x} ${y})">${puffs.map(([dx, dy, turn], i) => `<use href="#nube" x="-20" y="-20" width="40" height="40" style="--i:${i};--dx:${dx}px;--dy:${dy}px;--giro:${turn}deg"/>`).join('')}</g></g>`;
export const balance = `<svg class="balance" viewBox="0 0 200 160" aria-hidden="true">
<defs><radialGradient id="gris"><stop offset="0" stop-color="#8F847F" stop-opacity=".55"/><stop offset=".45" stop-color="#9A8F8A" stop-opacity=".26"/><stop offset="1" stop-color="#A89D98" stop-opacity="0"/></radialGradient>
<symbol id="nube" viewBox="0 0 40 40"><g fill="url(#gris)"><ellipse cx="17" cy="22" rx="13" ry="9" transform="rotate(-25 17 22)"/><ellipse cx="25" cy="15" rx="10" ry="7" transform="rotate(35 25 15)"/><ellipse cx="12" cy="13" rx="8" ry="5" transform="rotate(-50 12 13)"/><ellipse cx="28" cy="27" rx="9" ry="5" transform="rotate(20 28 27)"/><ellipse cx="20" cy="33" rx="8" ry="4" transform="rotate(-8 20 33)"/></g></symbol></defs>
<path d="M8 152H192" stroke="#8D706B" stroke-width="2.5" stroke-linecap="round"/>
<g class="mece">
${limb('M58 144L42 40M108 104L116 144', 4, '#A8653A')}${limb('M22 134A169 169 0 0 0 152 134', 5, '#A8653A')}
${limb('M53 104H112', 6, '#A8653A')}
${limb('M74 98H112L120 130', 13, '#5C7391')}<path d="M112 141V131H126Q138 133 138 141Z" fill="#6B3E26" ${O}/>
<path d="M54 102Q48 62 62 54H84Q96 62 92 102Z" fill="#FFFFFF" ${O}/><path d="M72 58V100M80 58V100" stroke="#CDB9B4" stroke-width="2"/><path d="M82 72H90V82H82Z" fill="#FFFFFF" stroke="#8D706B" stroke-width="1.5"/>
<g class="niega"><path d="M69 44H83V56H69Z" fill="#B97A50" ${O}/><ellipse cx="77" cy="35" rx="15" ry="16" fill="#B97A50" ${O}/><path d="M91 32Q99 38 91 41" fill="#B97A50" ${O}/><path d="M64 32Q60 38 64 44" fill="none" ${O}/><circle cx="84" cy="32" r="5" fill="#FFFFFF" fill-opacity=".7" stroke="#261816" stroke-width="2"/><path d="M79 32H66" stroke="#261816" stroke-width="2"/><circle cx="85.500" cy="32" r="1.600" fill="#261816"/><path d="M80 43Q88 38 95 44 88 47 80 43Z" fill="#F4F1EE" stroke="#261816" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M62 20Q61 2 77 2 93 2 92 20Z" fill="#EBCB82" ${O}/><path d="M62 16H92V21H62Z" fill="#261816"/><path d="M48 22Q77 15 106 22 77 30 48 22Z" fill="#EBCB82" ${O}/></g>
${limb('M46 84H108M104 84V104', 4, '#A8653A')}
<g class="brazo"><path d="M95 46L119 42" stroke="#261816" stroke-width="9" stroke-linecap="round"/><path d="M95 46L114 42.800" stroke="#8A5530" stroke-width="5" stroke-linecap="round"/><path class="brasa" d="M117 42.300L119 42" stroke="#FF7A2E" stroke-width="5" stroke-linecap="round"/>${limb('M97 80L103 50', 8, '#B97A50')}</g>
${limb('M74 64L97 80', 10, '#FFFFFF')}
${humo('', 143, 72, [[-4, -69, 111], [-6, -69, 120], [11, -60, -78], [2, -66, -63], [-3, -59, -132], [9, -60, -71], [-2, -62, 61], [10, -66, 114], [-4, -67, 61], [12, -60, 50], [11, -63, 115], [-5, -65, 105]])}
${humo('is-boca', 102, 44, [[46, -21, 45], [36, -16, 106], [48, -16, 58], [60, -22, 65], [51, -16, -85], [45, -13, -81], [37, -25, -75], [54, -12, -55]])}
</g>
</svg>`;
