import * as icons from '../node_modules/@hugeicons/core-free-icons/dist/esm/index.js';

const searchTerms = {
  dashboard: ['dashboard'],
  users: ['user'],
  group: ['group'],
  invoice: ['invoice'],
  alert: ['alert'],
  settings: ['setting'],
  help: ['help'],
  logout: ['logout'],
  search: ['search'],
  filter: ['filter'],
  notification: ['notification', 'bell'],
  plus: ['plus'],
  cancel: ['cancel', 'remove', 'close'],
  copy: ['copy', 'clipboard'],
  arrow: ['arrow']
};

for (const [key, terms] of Object.entries(searchTerms)) {
  console.log(`=== Matches for "${key}":`);
  let matches = [];
  for (const term of terms) {
    matches = matches.concat(Object.keys(icons).filter(k => k.toLowerCase().includes(term) && !k.includes('FreeIcons')));
  }
  console.log(matches.slice(0, 10));
}
