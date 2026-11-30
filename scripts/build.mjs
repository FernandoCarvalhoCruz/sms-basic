import {mkdir,copyFile} from 'node:fs/promises';
await mkdir(new URL('../dist/',import.meta.url),{recursive:true});
for(const file of ['index.html','styles.css','app.js','model.mjs','_headers'])await copyFile(new URL('../web/'+file,import.meta.url),new URL('../dist/'+file,import.meta.url));
console.log('Built dist/ — static simulated demo.');
