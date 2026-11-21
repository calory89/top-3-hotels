import fs from 'fs';
const code=fs.readFileSync('./src/home3.js','utf8');
const M=new Function(code+';globalThis.window=globalThis.window||{};return {h3Split,h3Html,H3V,H3SS_JS};')();
const [,, variant='a']=process.argv;
const src=fs.readFileSync('home.js','utf8');const hash='de10c40928';
const out=M.h3Split(src);if(!out){console.log('SPLIT FAIL');process.exit(1)}
fs.mkdirSync('site/_t3/h',{recursive:true});
const js=M.H3SS_JS+'window.__T3D=window.__T3D||'+JSON.stringify(Object.assign({src:'/_t3/h/'+hash+'.'+M.H3V+'.json'},out.seed))+';\n'+out.js;
fs.writeFileSync('site/_t3/h/'+hash+'.'+M.H3V+'.js',js);fs.writeFileSync('site/_t3/h/'+hash+'.'+M.H3V+'.json',JSON.stringify(out.full));
const opts={a:{},b:{fontOptional:true},c:{fontOptional:true,slim:false},f:{fontOptional:true,lateFonts:true}}[variant];
const html=M.h3Html(fs.readFileSync('home.html','utf8'),new URL('https://www.top3hotels.com/'),opts);
fs.writeFileSync('site/index.html',html);
console.log('js',js.length,'json',JSON.stringify(out.full).length,'html',html.length,'seed',out.seed.dest.length);
