import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { marked } from 'marked';
const root=process.cwd();
createServer(async(req,res)=>{
  try {
    const path=new URL(req.url,'http://localhost').pathname;
    if (path==='/') {
      const markdown=await readFile(resolve(root,'README.md'),'utf8');
      res.setHeader('Content-Type','text/html; charset=utf-8');
      res.end(`<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rishav Singh — Profile preview</title><link rel="stylesheet" href="/markdown.css"><style>body{margin:0;background:#0d1117;color:#e6edf3}.markdown-body{box-sizing:border-box;min-width:200px;max-width:964px;margin:0 auto;padding:32px;background:#0d1117} .markdown-body table{width:100%}@media(max-width:600px){.markdown-body{padding:16px}}img{max-width:100%}</style></head><body><main class="markdown-body">${marked.parse(markdown)}</main></body></html>`);
      return;
    }
    const file=path==='/markdown.css'?resolve(root,'node_modules/github-markdown-css/github-markdown-dark.css'):resolve(root,'.'+decodeURIComponent(path));
    if (path!=='/markdown.css' && (!path.startsWith('/assets/') || !file.startsWith(resolve(root,'assets')+sep))) throw Error('Not found');
    res.setHeader('Content-Type',({'.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.json':'application/json'})[extname(file)]||'application/octet-stream');
    res.end(await readFile(file));
  } catch { res.writeHead(404);res.end('Not found'); }
}).listen(5188,'127.0.0.1',()=>console.log('Profile preview: http://127.0.0.1:5188'));
