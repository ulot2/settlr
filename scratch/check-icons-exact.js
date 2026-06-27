import * as icons from '../node_modules/@hugeicons/core-free-icons/dist/esm/index.js';

const exactNames = [
  'DashboardSquare01Icon',
  'UserGroup02Icon',
  'UserGroup01Icon',
  'Invoice01Icon',
  'AlertCircleIcon',
  'Settings01Icon',
  'Settings02Icon',
  'HelpCircleIcon',
  'Logout01Icon',
  'Logout02Icon',
  'Search01Icon',
  'FilterIcon',
  'Notification01Icon',
  'PlusIcon',
  'Cancel01Icon',
  'CopyIcon',
  'ArrowRight01Icon',
  'ArrowRight02Icon'
];

for (const name of exactNames) {
  console.log(`${name}: ${name in icons ? 'FOUND' : 'NOT FOUND'}`);
}
