import fs from 'fs';
const file = 'src/pages/Analytics.tsx';
let data = fs.readFileSync(file, 'utf8');
data = data.replace(/\\`/g, '`');
data = data.replace(/\\\$/g, '$');
fs.writeFileSync(file, data);
console.log('Fixed');
