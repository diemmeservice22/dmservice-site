// Avvio login GitHub per Decap CMS (pattern decap-cms-cloudflare-pages).
// Richiede le variabili d'ambiente su Cloudflare Pages:
//   GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET (il secret serve in callback.js)
export async function onRequest(context) {
  const { env, request } = context;
  const url = new URL(request.url);
  const redirectUri = `${url.origin}/api/callback`;
  const params = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    redirect_uri: redirectUri,
    scope: "repo,user",
  });
  return Response.redirect(
    `https://github.com/login/oauth/authorize?${params.toString()}`,
    302
  );
}
