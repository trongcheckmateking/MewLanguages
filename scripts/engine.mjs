import {mkdir,copyFile,writeFile} from 'node:fs/promises';
const target='dist/client/engine/',pkg='node_modules/stockfish/';
await mkdir(target,{recursive:true});
for(const variant of ['lite-single','single'])for(const ext of ['js','wasm']){
 const name='stockfish-19-'+variant+'.'+ext;
 await copyFile(pkg+'bin/'+name,target+name);
}
await copyFile(pkg+'Copying.txt',target+'GPL.txt');
await writeFile(target+'SOURCE.txt',[
 'Stockfish.js 19 single and lite single, unmodified from npm stockfish@19.0.2',
 'Copyright 2026 Chess.com, LLC and the Stockfish authors. GPLv3, see GPL.txt.',
 'Corresponding source and compilation instructions',
 'https://github.com/nmrugg/stockfish.js/tree/v19.0.2',
 'https://github.com/nmrugg/stockfish.js/archive/refs/tags/v19.0.2.tar.gz',
 'Build with node build.js --single-threaded -f (add --lite for the light build)',''
].join('\n'));
