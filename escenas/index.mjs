// Animaciones del sitio. Cada carpeta tiene sus dibujos en .svg y su movimiento en estilo.css.
// build.mjs incrusta los dibujos en las páginas y suma los estilos a styles.css.
// Al editar un .svg hay que conservar sus class: el movimiento depende de ellas.
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
// Deja solo el <svg>, sin lo que añaden los editores ni los espacios entre etiquetas.
const svg = (file) => {
  const text = read(file).replace(/<!--[\s\S]*?-->/g, '');
  return text.slice(text.indexOf('<svg')).replace(' xmlns="http://www.w3.org/2000/svg"', '').replace(/>\s+</g, '><').trim();
};
// Lo de adentro, para armar una escena con varias piezas.
const inside = (file) => svg(file).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');

export const styles = ['tendedera', 'chismosas', 'almendron'].map((name) => read(`${name}/estilo.css`)).join('');

export const almendron = svg('almendron/dibujo.svg');
// Guardada, sin usar: el señor del balance. Para ponerla, añade 'balance' a la lista de estilos y ${balance} en build.mjs.
export const balance = svg('balance/dibujo.svg');

// El gorrión y el papalote van en capas propias, encima de la ropa.
export const tendedera = `<div class="line-box" aria-hidden="true"><div class="line-clip">${svg('tendedera/ropa.svg')}</div>${svg('tendedera/pajarito.svg')}${svg('tendedera/papalote.svg')}</div>`;

// La cuadra, de izquierda a derecha: vecino, pared, persiana y adorno delante de la baranda.
// Al cargar la página, src/app.js sortea quién va en cada balcón. En los dos del centro siempre se chismea.
const cuadra = [
  ['mirona', '#C9B6E4', '#7A5BA8', 'mata'],
  ['canario', '#F4B3A2', '#3F8F6B', 'ropa'],
  ['gorra', '#A9CDEB', '#E0A030', 'mata'],
  ['rolos', '#F7D88C', '#2E7BB4', 'mata'],
  ['panuelo', '#A5D6C8', '#D9694A', 'gato'],
  ['abuela', '#F2C2D3', '#4C6FB1', 'mata'],
  ['perro', '#F6E08E', '#B5473A'],
  ['movil', '#B9DDB0', '#2E7BB4', 'gato'],
];
const CENTRO = 3; // Posición en la lista del primero de los dos que chismean.
const PASO = 230; // Distancia entre balcones.

const O = 'stroke="#261816" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const pared = (wall, shutter) => `<path d="M0 192V14H190V192Z" fill="${wall}" ${O}/><path d="M-6 14H196" stroke="#261816" stroke-width="7" stroke-linecap="round"/><path d="M80 180V56Q124 14 168 56V180Z" fill="#FFF1E2" ${O}/><path d="M44 52H80V180H44Z" fill="${shutter}" ${O}/><path d="M51 66H73M51 78H73M51 90H73M51 102H73M51 114H73" stroke="#261816" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"/>`;
const barrotes = Array.from({ length: 11 }, (_, i) => `M${12 + i * 17} 136V184`).join('');
const baranda = `<path d="${barrotes}" stroke="#261816" stroke-width="3"/><path d="M2 135H192" stroke="#261816" stroke-width="7" stroke-linecap="round"/><path d="M-4 184H198V194H-4Z" fill="#E9DAD2" ${O}/>`;

// Los vecinos se dibujan mirando a la derecha; del segundo que chismea en adelante van volteados.
const balcon = ([vecino, wall, shutter, adorno], i) => {
  const lugar = i - CENTRO;
  const x = 50 + lugar * PASO;
  const habla = [' is-habla', ' is-habla is-otra'][lugar] ?? '';
  const place = lugar > 0 ? `translate(${x + 190} 0) scale(-1 1)` : `translate(${x} 0)`;
  return `<g class="piso${habla}" transform="${place}">${pared(wall, shutter)}${inside(`chismosas/vecinos/${vecino}.svg`)}${baranda}${adorno ? inside(`chismosas/adornos/${adorno}.svg`) : ''}</g>`;
};
const chisme = (cls) => `<path class="chisme ${cls}" d="M244 66l10-6M246 76h12M244 86l10 6" stroke="#A62515" stroke-width="3" stroke-linecap="round"/>`;
const largo = cuadra.length * PASO;

export const chismosas = `<svg class="chismosas" viewBox="0 10 520 185" aria-hidden="true"><g id="cuadra">${cuadra.map(balcon).join('')}${chisme('')}<g transform="translate(520 0) scale(-1 1)">${chisme('is-otra')}</g></g><g class="vecinos-mas"><use href="#cuadra" x="${-largo}"/><use href="#cuadra" x="${largo}"/></g></svg>`;
