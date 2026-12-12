// Produce an uploadable folder without dependencies, QA or local tooling.
import './build.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {root} from './build.mjs';
const dest=path.join(root,'release',new Date().toISOString().replace(/[:.]/g,'-'));
await fs.mkdir(dest,{recursive:true});
for(const file of ['.nojekyll','index.html','styles.css','art-direction.css','sketch.css','integration.css','writings.css','entrance.css','entrance.js','spotlight.css','spotlight.js','gallery.css','gallery.js','gallery-spring.js','transition.js','app.js','sketch.js','works.js','story.js','writings.js','hands.png','assets','content','writings','templates','scripts','package.json','package-lock.json','README.md','.gitignore']) {
  await fs.cp(path.join(root,file),path.join(dest,file),{recursive:true});
}
console.log(`Ready for review/upload (nothing published): ${dest}`);
