// Secure Cloudflare Worker proxy for private GitHub Gist sync.
// Configure GITHUB_TOKEN as a Worker secret and optionally SYNC_API_KEY.
// The browser must send Authorization: Bearer <short-lived app session token>.
// Replace the simple API-key check with a real authenticated session for production.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/sync" && request.method === "POST") {
      if (!env.GITHUB_TOKEN) return Response.json({error:"GITHUB_TOKEN secret is not configured"}, {status:503});
      if (env.SYNC_API_KEY && request.headers.get("Authorization") !== `Bearer ${env.SYNC_API_KEY}`) {
        return Response.json({error:"Unauthorized"}, {status:401});
      }
      let body;
      try { body = await request.json(); } catch { return Response.json({error:"Invalid JSON"}, {status:400}); }
      if (!body.gistId || !body.state || body.state.version !== 2) return Response.json({error:"Invalid sync payload"}, {status:400});
      const payload = {files: {"omos-state-v2.json": {content: JSON.stringify(body.state)}}};
      const upstream = await fetch(`https://api.github.com/gists/${encodeURIComponent(body.gistId)}`, {
        method:"PATCH",
        headers:{"Authorization":`Bearer ${env.GITHUB_TOKEN}`,"Accept":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","User-Agent":"OMOS-Command-OS"},
        body:JSON.stringify(payload)
      });
      const data = await upstream.json();
      if (!upstream.ok) return Response.json({error:"Gist update failed",detail:data.message||"GitHub API error"}, {status:upstream.status});
      return Response.json({ok:true,updatedAt:new Date().toISOString(),gistId:data.id});
    }
    if (url.pathname === "/health") return Response.json({ok:true,service:"OMOS sync worker"});
    return env.ASSETS.fetch(request);
  }
};
