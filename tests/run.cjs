const path=require('node:path'),{execFileSync}=require('node:child_process')
const cwd=path.resolve(__dirname,'../extension')
function run(test,...args){execFileSync(process.execPath,[path.join(__dirname,test+'.cjs'),...args],{cwd,stdio:'inherit'})}
run('context');run('test');run('extra');run('translation34');run('check32')
for(const mode of ['modern','legacy','fallback','sample'])run('hover321',mode)
