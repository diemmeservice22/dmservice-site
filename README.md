# Sito DM Service di Mirko D'Amico

Sito vetrina statico (gratuito) che sostituisce quello Wix, con editor semplice
per modificare testi e foto senza toccare il codice.

- **Hosting:** Cloudflare Pages (piano gratuito)
- **Codice e contenuti:** repository GitHub `diemmeservice22/dmservice-site`
- **Editor:** Decap CMS, raggiungibile su `https://<sito>/admin`

## Struttura

```
index.html              La pagina del sito (legge i contenuti da content/site.json)
content/site.json       Tutti i testi, i servizi e le foto: è questo che modifica l'editor
assets/                 Foto del sito (scaricate dall'originale Wix, ridimensionate)
admin/index.html        Pagina dell'editor Decap CMS
admin/config.yml        Configurazione dell'editor (campi modificabili)
functions/api/auth.js   Avvio login GitHub per l'editor
functions/api/callback.js  Completamento login GitHub per l'editor
```

## Pubblicazione su Cloudflare Pages (una volta sola)

1. Carica questa cartella nel repository GitHub `diemmeservice22/dmservice-site`
   (ramo `main`).
2. Su Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**,
   scegli il repository `dmservice-site`.
   - Build command: **vuoto** (nessuna build)
   - Build output directory: `/` (la radice)
3. Pubblica: il sito sarà su `https://dmservice.pages.dev`
   (se il nome è occupato, Cloudflare ne assegna uno simile: in quel caso
   aggiorna `base_url` in `admin/config.yml` con l'indirizzo vero).
4. Da quel momento, ogni modifica salvata nell'editor aggiorna il sito da sola
   in circa un minuto.

### Dominio proprio (facoltativo, circa €11–15/anno)

In Cloudflare Pages: progetto → **Custom domains → Set up a custom domain**
e segui le indicazioni. Se colleghi un dominio tuo (es. `dmservice.it`),
aggiorna anche `base_url` in `admin/config.yml` e l'URL di callback
dell'OAuth App GitHub (vedi sotto) con il nuovo indirizzo.

## Attivare l'editor (una volta sola)

L'editor accede con l'account GitHub di Mirko. Serve creare una
**OAuth App** su GitHub:

1. GitHub → foto profilo → **Settings → Developer settings → OAuth Apps →
   New OAuth App**.
2. Compila:
   - **Application name:** `Editor sito DM Service`
   - **Homepage URL:** `https://dmservice.pages.dev`
   - **Authorization callback URL:** `https://dmservice.pages.dev/api/callback`
3. Registra l'app e genera un **Client secret**. Copia **Client ID** e
   **Client secret** (non vanno scritti in nessun file del sito).
4. Su Cloudflare Pages: progetto → **Settings → Environment variables**,
   aggiungi per l'ambiente *Production*:
   - `GITHUB_CLIENT_ID` = il Client ID
   - `GITHUB_CLIENT_SECRET` = il Client secret (come *secret*)
5. Fai un nuovo deploy (Deployments → Retry deployment) perché le variabili
   abbiano effetto.

## Come modifica Mirko testi e foto

1. Apri `https://dmservice.pages.dev/admin`
2. Premi **Login with GitHub** e accedi con l'account `diemmeservice22`.
3. Apri **Contenuti del sito → Testi, servizi e foto**.
4. Cambia i campi che vuoi:
   - testi principali e contatti;
   - per ogni servizio: titolo, testi, foto e galleria foto;
   - foto e titoli della sezione **Ultimi lavori**
     (con **+** aggiungi una foto nuova, caricata dal telefono o dal computer).
5. Premi **Publish** in alto: dopo circa un minuto il sito online è aggiornato.

Note pratiche:

- Le foto caricate finiscono in `assets/` nel repository: meglio foto sotto
  i 2–3 MB, così il sito resta veloce.
- Ogni pubblicazione è una modifica registrata su GitHub: se qualcosa va
  storto, si può tornare alla versione precedente.
- L'aspetto della pagina (colori, impaginazione) non si cambia dall'editor:
  per quello serve modificare `index.html`.
