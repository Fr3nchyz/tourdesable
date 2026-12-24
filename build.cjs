// Builds the website into dist/: one page plus hashed script and images.
const fs=require('node:fs'),path=require('node:path'),es=require('esbuild')
const root=__dirname,out=path.join(root,'dist')
fs.rmSync(out,{recursive:true,force:true})
const {metafile}=es.buildSync({entryPoints:[path.join(root,'src/scene.js')],bundle:true,minify:true,outdir:out,
 entryNames:'game-[hash]',assetNames:'[name]-[hash]',loader:{'.jpg':'file'},metafile:true,absWorkingDir:root})
const files=Object.keys(metafile.outputs).map(f=>path.basename(f))
const script=files.find(f=>f.endsWith('.js'))
const preload=files.filter(f=>f.endsWith('.jpg')).map(f=>'<link rel="preload" as="image" href="'+f+'" crossorigin>').join('')
const page=fs.readFileSync(path.join(root,'src/template.html'),'utf8').replace('<style>',()=>preload+'\n<style>')
fs.writeFileSync(path.join(out,'index.html'),page+'<script src="'+script+'"></script>\n')
fs.copyFileSync(path.join(root,'THREE-LICENSE.txt'),path.join(out,'THREE-LICENSE.txt'))
