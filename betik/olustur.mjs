// Profildeki görselleri üretir. Veriler GitHub API'sinden gelir, dış servis yok.
// Çalıştırmak için: GITHUB_TOKEN=... node betik/olustur.mjs
import { writeFileSync, mkdirSync } from "node:fs";

const KULLANICI = "ademcabuk";
const GECE = "#04050A", KOBALT = "#0245CA", NEON = "#D3F51D", BEYAZ = "#EEF1FB";
const FONT = `font-family="'Segoe UI',Ubuntu,'Helvetica Neue',Arial,sans-serif"`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const sayi = (n) => n.toLocaleString("tr-TR");

const sorgu = `query($u:String!){user(login:$u){
  contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
  repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){totalCount nodes{name languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}
}}`;
const yanit = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "User-Agent": "profil-gorselleri" },
  body: JSON.stringify({ query: sorgu, variables: { u: KULLANICI } }),
});
const veri = await yanit.json();
// Hata olursa hiçbir dosyaya dokunma, eski görseller yerinde kalsın.
if (!yanit.ok || veri.errors || !veri.data?.user) throw new Error("GitHub verisi alınamadı: " + JSON.stringify(veri.errors ?? yanit.status));

const { contributionsCollection: { contributionCalendar: takvim }, repositories } = veri.data.user;
const gunler = takvim.weeks.flatMap((h) => h.contributionDays);

const dosyalar = {};
const svg = (w, h, baslik, ic) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" ${FONT}><title>${esc(baslik)}</title>${ic}</svg>\n`;
const panel = (w, h) => `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="10" fill="${GECE}" stroke="${KOBALT}" stroke-width="2"/>`;

// Üst banner: dalgalar ve sırayla yazılan satırlar
const dalga = (y, g) => {
  let d = `M-840 ${y}`;
  for (let x = -840; x < 1680; x += 420) d += `q105 ${-g} 210 0t210 0`;
  return d + "V260H-840Z";
};
const satirlar = ["C# ve SQL Server ile çalışıyorum", "Katmanlı mimari öğreniyorum, sırada Web API var", "Fusion 360 ile 3D tasarım dersi veriyorum", "Aybars su altı roket takımının kaptanıyım"];
const SURE = 4;
dosyalar["baslik"] = svg(840, 260, "Adem Çabuk, Yazılım Mühendisliği öğrencisi", `
<style>
@keyframes kay{to{transform:translateX(840px)}}
@keyframes yaz{0%{clip-path:inset(0 100% 0 0);opacity:1}9%,22%{clip-path:inset(0 0 0 0);opacity:1}25%,100%{clip-path:inset(0 0 0 0);opacity:0}}
.d1{animation:kay 22s linear infinite}.d2{animation:kay 15s linear infinite}
.s{opacity:0;animation:yaz ${SURE * satirlar.length}s steps(40) infinite both}
@media (prefers-reduced-motion:reduce){.d1,.d2,.s{animation:none}.s0{opacity:1}}
</style>
<defs><linearGradient id="g" x2="1" y2="1"><stop offset=".15" stop-color="${GECE}"/><stop offset="1" stop-color="${KOBALT}"/></linearGradient><clipPath id="k"><rect width="840" height="260" rx="10"/></clipPath></defs>
<g clip-path="url(#k)"><rect width="840" height="260" fill="url(#g)"/>
<path class="d1" d="${dalga(218, 34)}" fill="${NEON}"/>
<path class="d2" d="${dalga(232, 26)}" fill="${GECE}"/>
<g text-anchor="middle"><text x="420" y="88" font-size="58" font-weight="800" fill="${BEYAZ}">Adem Çabuk</text>
<text x="420" y="124" font-size="20" font-weight="600" fill="${NEON}">Yazılım Mühendisliği Öğrencisi | Backend</text>
${satirlar.map((s, i) => `<text class="s s${i}" style="animation-delay:${i * SURE}s" x="420" y="164" font-size="19" fill="${BEYAZ}">${esc(s)}</text>`).join("\n")}</g></g>`);

dosyalar["alt"] = svg(840, 90, "", `<style>@keyframes kay{to{transform:translateX(840px)}}.d1{animation:kay 22s linear infinite}.d2{animation:kay 15s linear infinite}@media (prefers-reduced-motion:reduce){.d1,.d2{animation:none}}</style>
<clipPath id="k"><rect width="840" height="90" rx="10"/></clipPath><g clip-path="url(#k)"><path class="d1" d="${dalga(34, 34)}" fill="${NEON}"/><path class="d2" d="${dalga(48, 30)}" fill="${KOBALT}"/></g>`);

// Proje kartları
const projeler = [
  ["kulturo", "KültüRo", "JavaScript", ["Reklamsız ve üyeliksiz bilgi yarışması.", "Tek başına ya da aynı telefonda düello."], ["Fikir ve oyun tasarımı benden,", "kod ve sorular yapay zekâ ile."]],
  ["hybs", "Ay Parçası HYBS", "C#, SQL Server", ["Hastane yönetim sistemi. Hasta, doktor", "ve sekreter için ayrı ekranlar."], ["Veritabanı ve kod benden, ekran tasarımı", "ve düzeltmelerde yapay zekâ yardımı."]],
  ["airdefense", "AirDefense", "C#, SQL Server", ["Hedefin mesafesine göre menzili yeten", "en ucuz füzeyi seçen program."], ["Seçimi SQL Server'daki bir", "stored procedure yapıyor."]],
  ["roommates", "RoomMates API", "Java, Spring Boot", ["Dört kişilik ders projesi. İzleme, çalışma", "ve mülakat odaları için REST API."], ["Hata yönetimi, çalışma oturumları, Postman", "bende. Kodun çoğu yapay zekâ yardımıyla."]],
  ["cosmofilter", "CosmoFilter", "Python", ["TUA Astro Hackathon'da Gümüşhane", "il birincisi olduk, finale kaldık."], ["Gereksinim dokümanını", "ben yazdım."]],
  ["tum-projeler", "Tüm projelerim", "GitHub", [`${repositories.totalCount} herkese açık repo.`, "C# alıştırmalarından Android uygulamalarına."], ["Hepsini görmek için tıkla.", ""]],
];
for (const [dosya, ad, dil, aciklama, pay] of projeler) {
  dosyalar[`proje-${dosya}`] = svg(400, 190, ad, `${panel(400, 190)}
<text x="22" y="40" font-size="21" font-weight="700" fill="${NEON}">${esc(ad)}</text>
<text x="378" y="39" font-size="13" font-weight="600" text-anchor="end" fill="${BEYAZ}">${esc(dil)}</text>
<g font-size="15.5" fill="${BEYAZ}">${aciklama.map((s, i) => `<text x="22" y="${74 + i * 22}">${esc(s)}</text>`).join("")}</g>
<path d="M22 118H378" stroke="${KOBALT}" stroke-width="2"/>
<g font-size="14.5" fill="${BEYAZ}" fill-opacity=".85">${pay.map((s, i) => `<text x="22" y="${143 + i * 21}">${esc(s)}</text>`).join("")}</g>`);
}

// Özet kartı
const ozet = [["Son bir yıldaki katkı", takvim.totalContributions], ["Katkı yapılan gün", gunler.filter((g) => g.contributionCount).length], ["Son 31 gündeki katkı", gunler.slice(-31).reduce((t, g) => t + g.contributionCount, 0)], ["Herkese açık repo", repositories.totalCount]];
dosyalar["ozet"] = svg(400, 200, "GitHub özeti", `${panel(400, 200)}<text x="22" y="38" font-size="18" font-weight="700" fill="${NEON}">Özet</text>
${ozet.map(([a, n], i) => `<text x="22" y="${76 + i * 32}" font-size="16" fill="${BEYAZ}">${a}</text><text x="378" y="${76 + i * 32}" font-size="19" font-weight="700" text-anchor="end" fill="${NEON}">${sayi(n)}</text>`).join("")}`);

// Diller: her repo eşit sayılır, büyük bir repo tabloyu ele geçirmesin
const diller = {};
for (const r of repositories.nodes) {
  const top = r.languages.edges.reduce((t, e) => t + e.size, 0);
  for (const e of r.languages.edges) diller[e.node.name] = (diller[e.node.name] ?? 0) + e.size / top;
}
const toplam = Object.values(diller).reduce((a, b) => a + b, 0) || 1;
const ilk = Object.entries(diller).sort((a, b) => b[1] - a[1]).slice(0, 5);
dosyalar["diller"] = svg(400, 200, "Repolarımdaki diller", `${panel(400, 200)}<text x="22" y="38" font-size="18" font-weight="700" fill="${NEON}">Repolarımdaki diller</text>
${ilk.map(([ad, p], i) => { const o = p / toplam, y = 72 + i * 26; return `<text x="22" y="${y}" font-size="15" fill="${BEYAZ}">${esc(ad)}</text><rect x="125" y="${y - 10}" width="195" height="9" rx="4.5" fill="${KOBALT}" fill-opacity=".55"/><rect x="125" y="${y - 10}" width="${Math.max(9, 195 * o).toFixed(1)}" height="9" rx="4.5" fill="${NEON}"/><text x="378" y="${y}" font-size="15" font-weight="600" text-anchor="end" fill="${BEYAZ}">%${Math.round(o * 100)}</text>`; }).join("")}`);

// Son 31 günün katkı grafiği
const son = gunler.slice(-31);
const enCok = Math.max(4, ...son.map((g) => g.contributionCount));
const adim = Math.ceil(enCok / 4), tavan = adim * 4;
const X = (i) => 58 + i * (752 / (son.length - 1)), Y = (n) => 232 - (n / tavan) * 160;
const nokta = son.map((g, i) => [X(i), Y(g.contributionCount)]);
const cizgi = nokta.map(([x, y], i) => { if (!i) return `M${x.toFixed(1)} ${y.toFixed(1)}`; const [px, py] = nokta[i - 1], m = ((px + x) / 2).toFixed(1); return `C${m} ${py.toFixed(1)} ${m} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`; }).join("");
const tarih = (t) => new Date(t + "T00:00:00Z").toLocaleDateString("tr-TR", { day: "numeric", month: "short", timeZone: "UTC" });
dosyalar["katki"] = svg(840, 280, "Son 31 gündeki GitHub katkılarım", `${panel(840, 280)}
<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="${KOBALT}" stop-opacity=".9"/><stop offset="1" stop-color="${KOBALT}" stop-opacity=".1"/></linearGradient></defs>
<text x="22" y="38" font-size="18" font-weight="700" fill="${NEON}">Son 31 gündeki katkılarım</text>
<g font-size="14" fill="${BEYAZ}">${[0, 1, 2, 3, 4].map((k) => `<path d="M58 ${Y(k * adim)}H810" stroke="${BEYAZ}" stroke-opacity=".15"/><text x="44" y="${Y(k * adim) + 5}" text-anchor="end">${k * adim}</text>`).join("")}
${son.map((g, i) => i % 5 === 0 ? `<text x="${X(i).toFixed(1)}" y="260" text-anchor="middle">${tarih(g.date)}</text>` : "").join("")}</g>
<path d="${cizgi}L${X(son.length - 1)} 232L58 232Z" fill="url(#a)"/><path d="${cizgi}" fill="none" stroke="${NEON}" stroke-width="3"/>
${nokta.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="${BEYAZ}"/>`).join("")}`);

mkdirSync("gorseller", { recursive: true });
for (const [ad, icerik] of Object.entries(dosyalar)) writeFileSync(`gorseller/${ad}.svg`, icerik);
console.log(`${Object.keys(dosyalar).length} görsel yazıldı`, ozet.map((o) => o.join(": ")).join(", "));
