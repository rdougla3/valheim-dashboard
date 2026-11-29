import {createHash} from 'node:crypto';
import {cp,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const out='dist';
await rm(out,{recursive:true,force:true});
await cp('static',join(out,'shogun'),{recursive:true});
let html=await readFile(join(out,'shogun/index.html'),'utf8');
for(const [name,attribute] of [['app.js','src'],['style.css','href'],['fonts.css','href']]) {
 const file=join(out,'shogun',name);
 const hash=createHash('sha256').update(await readFile(file)).digest('hex').slice(0,16);
 const dot=name.lastIndexOf('.');
 const versioned=name.slice(0,dot)+'-'+hash+name.slice(dot);
 await writeFile(join(out,'shogun',versioned),await readFile(file));
 await rm(file);
 html=html.replaceAll(`${attribute}="${name}"`,`${attribute}="${versioned}"`);
}
await writeFile(join(out,'shogun/index.html'),html);
await cp('cloudflare/headers',join(out,'_headers'));
async function validate(dir) {
 for(const entry of await readdir(dir,{withFileTypes:true})) {
  const path=join(dir,entry.name);
  if(entry.isDirectory()) await validate(path);
  else if((await readFile(path)).length>25*1024*1024) throw new Error(`Asset exceeds 25 MiB: ${path}`);
 }
}
await validate(out);
console.log('Built Shogun dashboard frontend in dist/shogun');
