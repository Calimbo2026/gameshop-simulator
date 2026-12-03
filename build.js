// Arma dist/index.html: un único archivo autocontenido (CSS, Three.js, logo y juego adentro).
// Uso: node build.js
const fs = require('fs'), path = require('path');
const r = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'src/logo.png')).toString('base64');
const js = ['data.js', 'icons.js', 'audio.js', 'world.js', 'minigames.js', 'arcade.js', 'delivery-textos.js', 'delivery-krider.js', 'delivery-kedif.js', 'delivery3d.js', 'delivery.js', 'map3d.js', 'game.js'].map(f => r('src/' + f)).join('\n');
// Modelos 3D (.glb hechos con los scripts de tools/blender): van adentro del HTML, en base64
const mdir = path.join(__dirname, 'assets/models'), models = {};
if (fs.existsSync(mdir)) fs.readdirSync(mdir).filter(f => f.endsWith('.glb')).forEach(f => { models[f.replace('.glb', '')] = fs.readFileSync(path.join(mdir, f)).toString('base64'); });
const sub = (s, key, val) => { const i = s.indexOf(key); return s.slice(0, i) + val + s.slice(i + key.length); };
let html = r('src/index.template.html');
// Lanzamiento: con `launched: true` en src/data.js se quita el noindex. SITE = dirección pública (juga.gameshop.com.ar; el archivo CNAME de la raíz lo configura en GitHub Pages).
const SITE = 'https://juga.gameshop.com.ar/', launched = /^\s*launched:\s*true/m.test(r('src/data.js'));
html = html.split('/*__SITE__*/').join(SITE);            // todas las apariciones (og:url, og:image, twitter:image…)
if (launched) html = html.replace('<meta name="robots" content="noindex">\n', '<link rel="canonical" href="' + SITE + '">\n');
html = sub(html, '/*__CSS__*/', r('src/style.css'));
html = sub(html, '/*__THREE__*/', r('vendor/three.min.js'));
const thumbs = {}; if (fs.existsSync(path.join(__dirname, 'assets/thumbs'))) fs.readdirSync(path.join(__dirname, 'assets/thumbs')).filter(f => /\.jpg$/.test(f)).forEach(f => { thumbs[f.replace('.jpg', '')] = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, 'assets/thumbs', f)).toString('base64'); });
html = sub(html, '/*__JS__*/', '"use strict";\n' + js.replace('const GS = {};', 'const GS = {};\nGS.LOGO = "' + logo + '";\nGS.MODELS = ' + JSON.stringify(models) + ';\nGS.THUMBS = ' + JSON.stringify(thumbs) + ';'));
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist/index.html'), html);
fs.writeFileSync(path.join(__dirname, 'index.html'), html);   // copia en la raíz: es la que se publica
console.log('dist/index.html', (html.length / 1024).toFixed(0) + ' KB');
