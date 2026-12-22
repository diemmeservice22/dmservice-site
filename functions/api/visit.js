// Notifica Telegram a ogni visita al sito DM Service.
//
// Richiede le variabili d'ambiente su Cloudflare Pages (Production):
//   TELEGRAM_BOT_TOKEN  token del bot creato con BotFather (come secret)
//   TELEGRAM_CHAT_ID    id della chat di Mirko con il bot
// Se mancano, la funzione risponde 204 e non succede nulla: il sito
// continua a funzionare normalmente.
//
// Privacy: nel messaggio NON finiscono indirizzo IP né dati personali
// del visitatore, solo ora, pagina, provenienza, tipo di dispositivo
// e paese/città approssimativi forniti da Cloudflare (request.cf).

const BOT = /bot|crawler|spider|headless|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|discordbot|python-requests|curl|wget/i;
const MOBILE = /android|iphone|ipad|ipod|mobile|windows phone/i;

function paginaPulita(valore) {
  try {
    const percorso = new URL(valore, "https://example.invalid").pathname;
    return percorso.slice(0, 120) || "/";
  } catch {
    return "/";
  }
}

function provenienzaPulita(valore) {
  if (!valore) return "diretta";
  try {
    return new URL(valore).hostname.slice(0, 120) || "diretta";
  } catch {
    return "diretta";
  }
}

export async function onRequestPost(context) {
  const { env, request } = context;
  const vuota = new Response(null, { status: 204 });

  const token = env.TELEGRAM_BOT_TOKEN;
  const chatId = env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return vuota;

  const userAgent = request.headers.get("user-agent") || "";
  if (!userAgent || BOT.test(userAgent)) return vuota;

  let dati = {};
  try {
    dati = await request.json();
  } catch {
    dati = {};
  }

  const ora = new Intl.DateTimeFormat("it-IT", {
    timeZone: "Europe/Rome",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());

  const cf = request.cf || {};
  const luogo = [cf.city, cf.country].filter(Boolean).join(", ");

  const righe = [
    "👀 Nuova visita al sito DM Service",
    `🕐 ${ora}`,
    `📄 Pagina: ${paginaPulita(dati.page)}`,
    `🔗 Provenienza: ${provenienzaPulita(dati.referrer)}`,
    `📱 Dispositivo: ${MOBILE.test(userAgent) ? "cellulare" : "computer"}`,
  ];
  if (luogo) righe.push(`📍 Zona approssimativa: ${luogo}`);

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: righe.join("\n"),
        disable_web_page_preview: true,
      }),
    });
  } catch {
    // Se Telegram non risponde, il visitatore non deve accorgersi di nulla.
  }

  return vuota;
}
