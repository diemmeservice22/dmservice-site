// Callback OAuth GitHub per Decap CMS: scambia il codice con il token
// e lo consegna alla finestra dell'editor (/admin) via postMessage.
// Richiede le variabili d'ambiente su Cloudflare Pages:
//   GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET
export async function onRequest(context) {
  const { env, request } = context;
  const url = new URL(request.url);
  const code = url.searchParams.get("code");

  const risposta = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
    }),
  });
  const dati = await risposta.json();

  const esito = dati.access_token
    ? `authorization:github:success:${JSON.stringify({
        token: dati.access_token,
        provider: "github",
      })}`
    : `authorization:github:error:${JSON.stringify(dati)}`;

  const html = `<!doctype html>
<html lang="it"><head><meta charset="utf-8"><title>Accesso editor</title></head>
<body>
<p>Accesso in corso… puoi chiudere questa finestra.</p>
<script>
  (function () {
    function invia(e) {
      window.opener.postMessage(${JSON.stringify(esito)}, e.origin);
      window.removeEventListener("message", invia, false);
    }
    window.addEventListener("message", invia, false);
    window.opener.postMessage("authorizing:github", "*");
  })();
</script>
</body></html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
