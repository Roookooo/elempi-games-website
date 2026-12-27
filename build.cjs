const fs = require('node:fs');
fs.mkdirSync('dist', {recursive:true});
for (const path of ['index.html','404.html','styles.css','games.js','main.js','robots.txt','sitemap.xml','_headers','assets','kingdoms','peasant']) {
  fs.cpSync(path, 'dist/' + path, {recursive:true});
}
