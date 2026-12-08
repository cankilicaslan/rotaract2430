/**
 * Rotaract Bölge 2430 — "Aramıza katıl" formu
 * 2430rotaract.org'daki formdan gelen kulüp başvurusunu ya da bölgeye mesajı
 * bölge e-postasına iletir ve formu dolduran kişiye Türkçe bir alındı e-postası gönderir.
 *
 * İki form türü vardır (v.tur):
 *   "basvuru" — Rotaract başvurusu (ad, e-posta, telefon, doğum tarihi, şehir, ilgi alanları…);
 *               bölge ekibi başvuranı uygun kulübe kendisi yönlendirir
 *   "mesaj"   — bölgeye genel mesaj (konu, şehir/kulüp, mesaj)
 *
 * Kurulum: script.google.com'da (bölge Google hesabıyla) yeni proje açın,
 * bu kodu Code.gs'e yapıştırın, Dağıt > Yeni dağıtım > Web uygulaması
 * (Yürütme: Ben, Erişim: Herkes) ile yayınlayın ve verilen URL'yi
 * js/data.js içindeki SITE.iletisim.formUrl alanına yazın.
 * Kod değişince: Dağıt > Dağıtımları yönet > Düzenle > Yeni sürüm (URL aynı kalır).
 */

const BOLGE_EPOSTA = "2430brt@gmail.com";
const SITE_ADRESI = "https://2430rotaract.org";
const GUNLUK_SINIR = 40;          // Gmail kotasını korumak için günlük en fazla form
const AYNI_ADRES_BEKLEME = 600;   // Aynı e-postadan iki gönderim arası (saniye)
const KONULAR = ["Kulübe katılmak", "Yeni kulüp kurmak", "Gönüllülük / proje", "İş birliği / sponsorluk", "Diğer"];
// İngilizce sayfadan gelen konular Türkçeye çevrilir
const KONU_CEVIR = {
  "Join a club": "Kulübe katılmak", "Start a new club": "Yeni kulüp kurmak",
  "Volunteering / project": "Gönüllülük / proje", "Partnership / sponsorship": "İş birliği / sponsorluk", "Other": "Diğer",
};
// Başvuru formundaki seçenekler (site her iki dilde de Türkçe değer gönderir)
const DURUMLAR = ["Üniversite öğrencisiyim", "Çalışıyorum", "Mezun oldum, iş arıyorum", "Diğer"];
const ILGILER = ["Topluma faydalı projeler", "Liderlik ve kişisel gelişim", "Kariyer ve network",
  "Yeni arkadaşlar, sosyal etkinlikler", "Uluslararası bağlantılar", "Hobi ve kültür-sanat"];
const KAYNAKLAR = ["Instagram", "Bir arkadaşım", "Üniversite", "Rotary kulübü", "Diğer"];

function doGet() {
  return yanit({ ok: true, durum: "çalışıyor" });
}

function doPost(e) {
  try {
    const v = JSON.parse((e && e.postData && e.postData.contents) || "{}");

    // Bot önlemleri: gizli alan doluysa ya da form 3 saniyeden kısa sürede gönderildiyse sessizce geç
    if (v._honey) return yanit({ ok: true });
    if (v.t && Date.now() - Number(v.t) < 3000) return yanit({ ok: true });

    const ad = temizle(v.ad, 80);
    const eposta = temizle(v.email, 120).toLowerCase();
    const sayfa = temizle(v.sayfa, 200);
    const basvuru = v.tur === "basvuru";

    if (!ad) return yanit({ ok: false, hata: "eksik" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(eposta)) return yanit({ ok: false, hata: "eposta" });

    const icerik = basvuru ? basvuruIcerik(v, ad) : mesajIcerik(v);
    if (icerik.hata) return yanit({ ok: false, hata: icerik.hata });

    // Kötüye kullanım sınırları
    const onbellek = CacheService.getScriptCache();
    const adresAnahtari = "adres:" + eposta;
    if (onbellek.get(adresAnahtari)) return yanit({ ok: false, hata: "sik" });
    const gunAnahtari = "gun:" + Utilities.formatDate(new Date(), "Europe/Istanbul", "yyyyMMdd");
    const bugun = Number(onbellek.get(gunAnahtari) || 0);
    if (bugun >= GUNLUK_SINIR || MailApp.getRemainingDailyQuota() < 2) return yanit({ ok: false, hata: "kota" });

    const zaman = Utilities.formatDate(new Date(), "Europe/Istanbul", "d.MM.yyyy HH:mm");
    const tumu = [["Ad soyad", ad], ["E-posta", eposta]].concat(icerik.satirlar, [["Gönderim zamanı", zaman]]);

    // 1) Bölgeye: formdaki tüm bilgiler
    MailApp.sendEmail({
      to: BOLGE_EPOSTA,
      replyTo: eposta,
      name: "Rotaract Bölge 2430 Web Sitesi",
      subject: "[Site] " + icerik.konu + " · " + ad,
      body: [icerik.girisMetin, ""]
        .concat(tumu.map(function (r) { return r[0] + ": " + r[1]; }))
        .concat(icerik.mesaj ? ["", "Mesaj:", icerik.mesaj] : [])
        .concat(["", "Bu e-postayı yanıtladığınızda cevabınız doğrudan " + ad + " adlı kişiye gider."])
        .join("\n"),
      htmlBody: sablon(
        icerik.baslik,
        icerik.girisMetin + " Bu e-postayı <strong>Yanıtla</strong> ile cevaplarsanız yanıtınız doğrudan formu dolduran kişiye gider.",
        satirlar(tumu.map(function (r) {
          return r[0] === "E-posta" ? [r[0], '<a href="mailto:' + html(r[1]) + '">' + html(r[1]) + "</a>", true] : r;
        })) +
          (icerik.mesaj ? '<p style="margin:22px 0 6px;font-weight:700;color:#1D1A22">Mesaj</p>' +
            '<div style="white-space:pre-wrap;background:#FBF7F9;border-radius:12px;padding:14px 16px;color:#1D1A22;line-height:1.55">' + html(icerik.mesaj) + "</div>" : "") +
          (sayfa ? '<p style="margin:16px 0 0;font-size:12px;color:#6E6876">Gönderildiği sayfa: ' + html(sayfa) + "</p>" : "")
      ),
    });

    // 2) Formu dolduran kişiye: Türkçe alındı e-postası
    MailApp.sendEmail({
      to: eposta,
      replyTo: BOLGE_EPOSTA,
      name: "Rotaract Bölge 2430",
      subject: (basvuru ? "Başvurunuzu aldık" : "Mesajınızı aldık") + " · Rotaract Bölge 2430",
      body: [
        "Merhaba " + ad + ",",
        "",
        icerik.tesekkur,
        "",
      ].concat(icerik.ozet.map(function (r) { return r[0] + ": " + r[1]; }), ["Gönderim zamanı: " + zaman, "",
        "Bu arada kulüplerimizi ve yaklaşan organizasyonları " + SITE_ADRESI + " adresinde inceleyebilirsiniz.",
        "",
        "Sevgilerimizle,",
        "Rotaract Bölge 2430",
        "",
        "Bu formu siz doldurmadıysanız bu e-postayı dikkate almayın.",
      ]).join("\n"),
      htmlBody: sablon(
        basvuru ? "Başvurunuzu aldık" : "Mesajınızı aldık",
        "Merhaba <strong>" + html(ad) + "</strong>,<br><br>" + html(icerik.tesekkur),
        satirlar(icerik.ozet.concat([["Gönderim zamanı", zaman]])) +
          '<p style="margin:24px 0 0"><a href="' + SITE_ADRESI + '" style="display:inline-block;background:#D41367;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px">Kulüpleri ve organizasyonları incele</a></p>' +
          '<p style="margin:24px 0 0;color:#1D1A22">Sevgilerimizle,<br><strong>Rotaract Bölge 2430</strong></p>' +
          '<p style="margin:20px 0 0;font-size:12px;color:#6E6876">Bu formu siz doldurmadıysanız bu e-postayı dikkate almayın.</p>'
      ),
    });

    onbellek.put(adresAnahtari, "1", AYNI_ADRES_BEKLEME);
    onbellek.put(gunAnahtari, String(bugun + 1), 60 * 60 * 26);
    return yanit({ ok: true });
  } catch (hata) {
    console.error(hata);
    return yanit({ ok: false, hata: "sunucu" });
  }
}

/* ---------- form türleri ---------- */
function basvuruIcerik(v, ad) {
  const tel = temizle(v.tel, 30);
  const dogum = temizle(v.dogum, 10);
  const il = temizle(v.il, 60);
  const okul = temizle(v.okul, 120);
  const durum = DURUMLAR.indexOf(v.durum) >= 0 ? v.durum : "";
  const kaynak = KAYNAKLAR.indexOf(v.kaynak) >= 0 ? v.kaynak : "";
  const ilgi = (Array.isArray(v.ilgi) ? v.ilgi : []).filter(function (x) { return ILGILER.indexOf(x) >= 0; });

  if (!il) return { hata: "eksik" };
  if (tel.replace(/\D/g, "").length < 10) return { hata: "tel" };
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dogum);
  if (!d) return { hata: "dogum" };
  const simdi = new Date();
  let yas = simdi.getFullYear() - Number(d[1]);
  if (simdi.getMonth() + 1 < Number(d[2]) || (simdi.getMonth() + 1 === Number(d[2]) && simdi.getDate() < Number(d[3]))) yas--;
  if (yas < 14 || yas > 80) return { hata: "dogum" };

  return {
    konu: "Rotaract başvurusu · " + il,
    baslik: "Yeni Rotaract başvurusu",
    girisMetin: "Web sitesindeki başvuru formundan yeni bir başvuru geldi. Başvuranı uygun kulübe yönlendirebilirsiniz.",
    satirlar: [
      ["Telefon", tel],
      ["Doğum tarihi", d[3] + "." + d[2] + "." + d[1] + " (" + yas + " yaş)"],
      ["Şu an", durum || "-"],
      ["Okul / meslek", okul || "-"],
      ["Şehir", il],
      ["İlgi alanları", ilgi.length ? ilgi.join(", ") : "-"],
      ["Bizi nereden duydu", kaynak || "-"],
    ],
    tesekkur: "Rotaract'a gösterdiğiniz ilgi için teşekkür ederiz. Başvurunuz bölge ekibine ulaştı; sizi şehrinizdeki ve ilgi alanlarınıza en uygun kulübe yönlendirip toplantı bilgilerini bu e-posta adresine göndereceğiz. Toplantıya konuk olarak katılmanız herhangi bir üyelik taahhüdü doğurmaz.",
    ozet: [["Şehir", il]],
  };
}

function mesajIcerik(v) {
  let konu = temizle(v.konu, 60);
  konu = KONU_CEVIR[konu] || (KONULAR.indexOf(konu) >= 0 ? konu : "Diğer");
  const sehir = temizle(v.sehir, 80);
  const mesaj = temizle(v.mesaj, 3000, true);
  if (!mesaj) return { hata: "eksik" };
  return {
    konu: konu,
    baslik: "Web sitesinden yeni mesaj",
    girisMetin: "Web sitesindeki iletişim formundan yeni bir mesaj geldi.",
    satirlar: [["Konu", konu], ["Şehir / kulüp", sehir || "-"]],
    mesaj: mesaj,
    tesekkur: "Rotaract Bölge 2430'a yazdığınız için teşekkür ederiz. Mesajınız bölge ekibine ulaştı; en kısa sürede bu e-posta adresi üzerinden size dönüş yapacağız.",
    ozet: [["Konu", konu]],
  };
}

/* ---------- yardımcılar ---------- */
function yanit(nesne) {
  return ContentService.createTextOutput(JSON.stringify(nesne)).setMimeType(ContentService.MimeType.JSON);
}

function temizle(deger, enFazla, cokSatir) {
  let s = String(deger == null ? "" : deger).trim();
  s = cokSatir ? s.replace(/\r\n?/g, "\n").replace(/\n{4,}/g, "\n\n\n") : s.replace(/\s+/g, " ");
  return s.slice(0, enFazla);
}

function html(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function satirlar(liste) {
  return '<table role="presentation" style="width:100%;border-collapse:collapse;margin-top:18px">' +
    liste.map(function (r) {
      return '<tr><td style="padding:9px 0;border-bottom:1px solid #ECE6EC;color:#6E6876;width:38%;font-size:14px">' + html(r[0]) +
        '</td><td style="padding:9px 0;border-bottom:1px solid #ECE6EC;color:#1D1A22;font-weight:600;font-size:14px">' + (r[2] ? r[1] : html(r[1])) + "</td></tr>";
    }).join("") + "</table>";
}

function sablon(baslik, giris, icerik) {
  return '<div style="background:#F4EEF1;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">' +
    '<div style="max-width:560px;margin:0 auto;background:#fff;border-radius:18px;overflow:hidden">' +
    '<div style="background:linear-gradient(120deg,#D41367,#7E0A3D);background-color:#D41367;padding:22px 26px;color:#fff">' +
    '<div style="font-size:13px;font-weight:700;opacity:.9">Rotaract Bölge 2430</div>' +
    '<div style="font-size:22px;font-weight:800;margin-top:4px">' + html(baslik) + "</div></div>" +
    '<div style="padding:24px 26px 28px;font-size:15px;line-height:1.55;color:#4A4552">' + giris + icerik + "</div></div>" +
    '<p style="text-align:center;font-size:12px;color:#6E6876;margin:14px 0 0">' +
    '<a href="' + SITE_ADRESI + '" style="color:#D41367;text-decoration:none">2430rotaract.org</a></p></div>';
}
