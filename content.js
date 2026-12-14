// Fecthing the current page's URL to parse it and analyze it
// const currentURL = document.location.href;
const MARQUES = { paypal: "paypal.com", google: "google.com", microsoft: "microsoft.com" };

function analyser(adresse) {
  let url;
  try {
    url = new URL(adresse);
  } catch {
    return { score: 0, raisons: ["URL invalide"] };
  }

  const h = url.hostname.replace(/\.$/, "");
  const morceaux = h.split(/[.-]/);
  const raisons = [];
  let score = 0;
  const signaler = (points, raison) => { score += points; raisons.push(raison); };

  if (url.protocol === "http:") signaler(1, "connexion non chiffrée");
  if (url.username || url.password) signaler(3, "identifiants dans l'URL");
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.startsWith("[")) signaler(3, "adresse IP");
  if (h.split(".").some(p => p.startsWith("xn--"))) signaler(2, "punycode");
  if (h.split(".").length > 4) signaler(1, "beaucoup de sous-domaines");
  if (url.port) signaler(1, "port inhabituel");

  for (const [marque, officiel] of Object.entries(MARQUES)) {
    const estOfficiel = h === officiel || h.endsWith("." + officiel);
    if (morceaux.includes(marque) && !estOfficiel) signaler(3, `imite peut-être ${marque}`);
  }

  url.searchParams.forEach((valeur) => {
  if (/^https?:\/\//i.test(valeur) && URL.canParse(valeur) && new URL(valeur).hostname !== h) {
    signaler(2, "redirection vers un autre site");
  }});

  return { score, raisons };
}

const resultat = analyser(location.href);
console.log(resultat);

if (resultat.score >= 3) {
  const bandeau = document.createElement("div");
  bandeau.textContent = "Page suspecte : " + resultat.raisons.join(", ");
  bandeau.style.cssText =
    "position:fixed;top:0;left:0;right:0;z-index:2147483647;padding:12px;background:#c00;color:#fff;font:16px sans-serif;text-align:center";
  document.body.append(bandeau);
}