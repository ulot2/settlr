import * as icons from '../node_modules/@hugeicons/core-free-icons/dist/esm/index.js';

const matches = Object.keys(icons).filter(k => (k.toLowerCase().includes('plus') || k.toLowerCase().startsWith('add')) && !k.includes('FreeIcons'));
console.log(matches.slice(0, 30));
