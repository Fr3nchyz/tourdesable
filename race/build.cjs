const fs=require('fs'),es=require('esbuild')
const js=es.buildSync({entryPoints:['scene.js'],bundle:true,minify:true,write:false,loader:{'.png':'dataurl'}}).outputFiles[0].text
fs.writeFileSync('Trez-Hir-Family.html',fs.readFileSync('template.html','utf8')+'<script>'+js.replaceAll('</script','<\\/script')+'</script>')
