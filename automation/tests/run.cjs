const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');const Module=require('node:module');
const testPath=path.join(__dirname,'business-logic.cjs');
const code=fs.readFileSync(path.join(__dirname,'../core.js'),'utf8')+'\n'+fs.readFileSync(testPath,'utf8');
const m=new Module(testPath,module);m.filename=testPath;m.paths=Module._nodeModulePaths(__dirname);m._compile(code,testPath);
