// Genera maqueta/index.html a partir de maqueta/codi/index.html perquè funcioni en mòbils antics.
// Ús: npm i @babel/core@7 @babel/preset-env@7 core-js@3 esbuild && node build.js
const fs=require('fs'),path=require('path'),os=require('os');
const from=process.env.DEPS?require('module').createRequire(process.env.DEPS+'/'):require;
const babel=from('@babel/core'),esbuild=from('esbuild');
let h=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');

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
h=h.replace('<html','<!-- Fitxer generat. Edita maqueta/codi/index.html i executa maqueta/codi/build.js -->\n<html');
fs.writeFileSync(path.join(__dirname,'..','index.html'),h);
console.log('index.html',h.length);
