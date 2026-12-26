import {readFileSync,writeFileSync} from 'node:fs';
const html=readFileSync('client/index.html','utf8'),app=readFileSync('client/app.js','utf8'),handler=readFileSync('worker/handler.js','utf8');
writeFileSync('worker/index.js','const HTML='+JSON.stringify(html)+';\nconst APP='+JSON.stringify(app)+';\n'+handler);
