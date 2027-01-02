// La maqueta té dues versions, fetes des del mateix codi (proves/codi/index.html), preparades per a mòbils antics:
//   node build.js         -> proves/index.html, la versió de treball de la Laura
//   node build.js nuria   -> maqueta/index.html, la versió de la Núria. Només quan la Laura ho demani.
//   node build.js arregla -> refà maqueta/index.html des de maqueta/codi, sense portar-hi res de proves
// Abans: npm i @babel/core@7 @babel/preset-env@7 core-js@3 esbuild
const fs=require('fs'),path=require('path'),os=require('os');
const from=process.env.DEPS?require('module').createRequire(process.env.DEPS+'/'):require;
const babel=from('@babel/core'),esbuild=from('esbuild');
const arregla=process.argv[2]==='arregla',nuria=arregla||process.argv[2]==='nuria',src=fs.readFileSync(arregla?path.join(__dirname,'..','..','maqueta','codi','index.html'):path.join(__dirname,'index.html'),'utf8');
let h=src;
if(!nuria)for(const [a,b] of [["KEY='punt-de-llibre-1'","KEY='punt-de-llibre-proves'"],['<span class="tag">Prototip</span>','<span class="tag">Proves</span>'],['<title>Punt de llibre</title>','<title>Punt de llibre (proves)</title>']]){
 if(h.split(a).length!==2)throw Error('No trobo: '+a);
 h=h.replace(a,()=>b); // dades a part, perquè una versió no toqui les de l'altra
}

// CSS: davant de cada valor amb var() n'hi posa un de fix, amb els colors clars
const css=h.match(/<style>([\s\S]*?)<\/style>/)[1],vars={};
css.replace(/--([a-z]+):(?:light-dark\((#\w+),#\w+\)|(#\w+))/g,(m,n,a,b)=>{vars[n]=vars[n]||a||b});
const fixed=css.replace(/([{;])([a-z-]+):([^;{}]*var\(--[^;{}]*)/g,(m,p,k,v)=>v.includes('color-mix')?m:`${p}${k}:${v.replace(/var\(--([a-z]+)\)/g,(x,n)=>vars[n])};${k}:${v}`);
h=h.replace(css,()=>fixed);

// JavaScript: ES5 més només les funcions que faltin
const js=h.match(/<script>\n(\{\n[\s\S]*?)<\/script>/)[1];
const out=babel.transformSync(js,{configFile:false,sourceType:'module',presets:[[from.resolve('@babel/preset-env'),{targets:'ios 9, chrome 38, android 4.4',modules:false,useBuiltIns:'usage',corejs:'3.40'}]]}).code;
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'maqueta-')),f=path.join(tmp,'a.js');
fs.writeFileSync(f,out);
const b=esbuild.buildSync({entryPoints:[f],bundle:true,format:'iife',target:'es5',minify:true,charset:'utf8',write:false,nodePaths:[path.join(process.env.DEPS||__dirname,'node_modules')]}).outputFiles[0].text;
h=h.replace(js,()=>b.replace(/<\/script/gi,'<\\/script'));
h=h.replace('<html','<!-- Fitxer generat. Edita proves/codi/index.html i executa proves/codi/build.js -->\n<html');
const out2=path.join(__dirname,'..','..',nuria?'maqueta':'proves');
const ara=new Date().toISOString().replace(/[-:]/g,'').replace('T','-').slice(0,13); // versió: AAAAMMDD-HHMM
if(h.includes('__VERSIO__')){h=h.replace('__VERSIO__',ara);fs.writeFileSync(path.join(out2,'versio.txt'),ara+'\n')}
fs.writeFileSync(path.join(out2,'index.html'),h);
if(nuria&&!arregla)['cataleg.js','llocs.js'].forEach(f=>fs.copyFileSync(path.join(__dirname,'..',f),path.join(out2,f))); // llistes de llibres i de llocs
if(nuria)fs.writeFileSync(path.join(out2,'codi','index.html'),src); // còpia del codi que té la Núria
console.log(path.basename(out2)+'/index.html',h.length);
