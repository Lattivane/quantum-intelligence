// Wrap the site's existing fetch handler only when a dedicated D1 binding exists.
export const schema = 'CREATE TABLE IF NOT EXISTS pageviews(day TEXT, page TEXT, views INTEGER NOT NULL, PRIMARY KEY(day,page))';
export function classify(request, response) {
 const h=request.headers;
 if(request.method!=='GET'||response.status!==200||!/^text\/html\b/i.test(response.headers.get('content-type')||''))return null;
 if(h.get('DNT')==='1'||h.get('Sec-GPC')==='1'||h.get('Sec-Fetch-Dest')!=='document'||
 /prefetch|prerender/i.test([h.get('Purpose'),h.get('Sec-Purpose')].join(' '))||
 /bot|crawler|spider|headless|preview/i.test(h.get('user-agent')||''))return null;
 const {pathname,hostname}=new URL(request.url);
 if(!['lattivane.com','www.lattivane.com'].includes(hostname))return null;
 if(pathname==='/')return 'home';
 if(/^\/breakthrough\/(en|ru)(\.html)?\/?$/.test(pathname))return 'ranking';
 if(/^\/breakthrough\/reports\/(en|ru|de|es|tr)(\.html)?\/?$/.test(pathname))return 'report';
 if(/^\/authority\/(en|ru|de|es|tr)\/[a-z0-9-]+(\.html)?\/?$/.test(pathname))return 'authority';
 return null;
}
export function observe(request,response,db,ctx){
 if(!db||!ctx)return response;
 const page=classify(request,response);
 if(page)ctx.waitUntil((async()=>{
 const day=new Date().toISOString().slice(0,10);
 await db.batch([
 db.prepare('INSERT INTO pageviews(day,page,views) VALUES(?,?,1) ON CONFLICT(day,page) DO UPDATE SET views=views+1').bind(day,page),
 db.prepare("DELETE FROM pageviews WHERE day < date(?, '-29 days')").bind(day)
 ]);
 })().catch(()=>console.warn('Aggregate view count unavailable')));
 return response;
}