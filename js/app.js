/* Rotaract Bölge 2430 — Etkileşim */
(() => {
  const { SITE, ILLER, KULUPLER, AKIS, GOREVLILER } = window;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s || "").toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");
  const initials = (name) => name.replace(/Rotaract|Kulübü/gi, "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toLocaleUpperCase("tr");
  const shortName = (ad) => {
    const s = ad.replace(/ Rotaract Kulübü$/, "");
    return document.documentElement.lang === "en" ? s.replace(/^Bakü /, "Baku ") : s;
  };
  const kulupById = Object.fromEntries(KULUPLER.map((k) => [k.id, k]));
  const GUNLER = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  // ---- Dil desteği: <html lang="en" data-base="../"> İngilizce sayfalar içindir ----
  const EN = document.documentElement.lang === "en";
  const BASE = document.documentElement.dataset.base || "";
  const L = (tr, en) => (EN ? en : tr);
  const LOC = EN ? "en-GB" : "tr-TR";
  const asset = (p) => (p && !/^(https?:|data:)/.test(p) ? BASE + p : p);
  // Kişi fotoğrafları: yüze yakınlaştırılmış 3:4 portre sürümü (assets/foto/portre/)
  const portre = (p) => asset(p ? p.replace("assets/foto/", "assets/foto/portre/") : p);
  const GUN_EN = { Pazartesi: "Monday", Salı: "Tuesday", Çarşamba: "Wednesday", Perşembe: "Thursday", Cuma: "Friday", Cumartesi: "Saturday", Pazar: "Sunday" };
  const dayName = (g) => (EN ? GUN_EN[g] || g : g);
  const ORD = { 1: "1st", 2: "2nd", 3: "3rd", 4: "4th" };
  const siklikText = (s) => {
    if (!s || !EN) return s || "";
    const m = s.match(/(\d)\.\s*ve\s*(\d)\.\s*(\S+)/);
    if (!m) return s;
    const tail = /hafta/i.test(m[3]) ? "week of the month" : (Object.entries(GUN_EN).sort((x, y) => y[0].length - x[0].length).find(([tr]) => m[3].startsWith(tr))?.[1] || "") + " of the month";
    return `${ORD[m[1]]} & ${ORD[m[2]]} ${tail}`.replace(/\s+/g, " ");
  };
  const TERIM_EN = { "Türkçe": "Turkish", "İngilizce": "English", "Yüz yüze ve çevrim içi (Zoom)": "In person and online (Zoom)", "Çevrim içi (Zoom)": "Online (Zoom)" };
  const term = (s) => (EN ? TERIM_EN[s] || s : s);
  const BOLGE_EN = { "İç Anadolu": "Central Anatolia", "Akdeniz": "Mediterranean", "Karadeniz": "Black Sea", "Güneydoğu Anadolu": "Southeastern Anatolia", "Azerbaycan": "Azerbaijan" };
  const regionText = (r) => (EN ? BOLGE_EN[r] || r : r);
  const ilText = (il) => (EN && il === "Bakü" ? "Baku" : il);
  const clubName = (ad) => (EN ? ad.replace(/ Rotaract Kulübü$/, " Rotaract Club").replace(/^Bakü /, "Baku ") : ad);
  const grupText = (g) => L(`${g}. grup`, `Group ${g}`);
  const plural = (n, tr, en1, enN) => (EN ? `${n} ${n === 1 ? en1 : enN}` : `${n} ${tr}`);
  const BEKLENIYOR = L("Bilgi bekleniyor", "Not provided yet");

  const REGION_COLORS = {
    "İç Anadolu": "#D41367",
    "Akdeniz": "#0067C8",
    "Karadeniz": "#00718A",
    "Güneydoğu Anadolu": "#B85400",
    "Azerbaycan": "#17458F"
  };
  const CATS = {
    "Toplum Hizmeti": "linear-gradient(135deg,#D41367,#7E0A3D)",
    "Mesleki Gelişim": "linear-gradient(135deg,#17458F,#0067C8)",
    "Uluslararası": "linear-gradient(135deg,#00A2E0,#0067C8)",
    "Kulüp Hizmeti": "linear-gradient(135deg,#F7A81B,#FF7600)",
    "Etkinlik": "linear-gradient(135deg,#7E0A3D,#D41367)"
  };

  // Grup -> sorumlu BRT yardımcısı
  const grupSorumlu = {};
  GOREVLILER.filter((g) => g.ekip === "grup").forEach((g) => (g.grupNo || []).forEach((n) => (grupSorumlu[n] = g.ad)));

  /* ---------- Genel ---------- */
  $$(".donem").forEach((el) => (el.textContent = SITE.donem));
  $("#year").textContent = new Date().getFullYear();
  $$("[data-link]").forEach((a) => {
    const url = SITE.linkler[a.dataset.link];
    if (url) a.href = url;
    else { a.removeAttribute("href"); a.removeAttribute("target"); a.classList.add("is-pending"); }
  });
  if (!SITE.linkler.interact2430) $$("[data-interact-label]").forEach((s) => (s.textContent = L("Bağlantı yakında eklenecek", "Link coming soon")));
  $$("[data-social]").forEach((a) => {
    const url = SITE.iletisim[a.dataset.social];
    if (url) a.href = url; else a.remove();
  });
  const mail = `mailto:${SITE.iletisim.eposta}`;
  // Formun olduğu sayfada düğme doğrudan e-posta açar; diğer sayfalarda ana sayfadaki forma gider
  if ($("#ctaMail")) $("#ctaMail").href = $("#iletisimForm") ? mail : "index.html#katil";
  if ($("#footerMail")) { $("#footerMail").href = mail; $("#footerMail").textContent = SITE.iletisim.eposta; }

  /* ---------- Katıl formu: "Kulübe başvur" ve "Bölgeye yaz" (Apps Script -> bölge e-postası) ---------- */
  const form = $("#iletisimForm");
  if (form) {
    const durum = $("#iletisimDurum"), dugme = $(".if-gonder", form);
    const acilis = Date.now(); // çok hızlı (bot) gönderimleri ayırt etmek için
    const yaz = (metin, tur) => { durum.textContent = metin; durum.className = `if-durum${tur ? " " + tur : ""}`; };
    const HATA = {
      sik: L("Bu e-posta adresinden kısa süre önce mesaj gönderildi. Lütfen biraz sonra tekrar deneyin.", "A message was sent from this address a moment ago. Please try again a little later."),
      eposta: L("Geçerli bir e-posta adresi yazın.", "Please enter a valid email address."),
      eksik: L("Lütfen zorunlu alanları doldurun.", "Please fill in the required fields."),
      tel: L("Geçerli bir telefon numarası yazın.", "Please enter a valid phone number."),
      dogum: L("Geçerli bir doğum tarihi seçin.", "Please choose a valid date of birth."),
    };
    const gonderYazi = () => form.dataset.tur === "mesaj" ? L("Mesajı gönder", "Send message") : L("Başvurumu gönder", "Send my application");
    // Sekmeler: görünmeyen paneldeki alanlar devre dışı, böylece doğrulamaya ve gönderime girmez
    const sekmeSec = (tur) => {
      form.dataset.tur = tur;
      $$(".if-sekme", form).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tur === tur)));
      $$(".if-panel", form).forEach((p) => { const acik = p.dataset.panel === tur; p.hidden = !acik; p.disabled = !acik; });
      dugme.textContent = gonderYazi(); yaz("");
    };
    $$(".if-sekme", form).forEach((b) => b.addEventListener("click", () => sekmeSec(b.dataset.tur)));
    // Şehir listesi: kulübü olan iller + "Başka bir şehir"
    const ilSec = $("#ifIl");
    if (ilSec) {
      [...new Set(KULUPLER.map((k) => k.il))].sort((a, b) => a.localeCompare(b, "tr"))
        .forEach((il) => ilSec.insertAdjacentHTML("beforeend", `<option value="${esc(il)}">${esc(ilText(il))}</option>`));
      ilSec.insertAdjacentHTML("beforeend", `<option value="Diğer">${esc(ilSec.dataset.diger)}</option>`);
    }
    const dogumAlan = form.elements.dogum;
    if (dogumAlan) dogumAlan.max = new Date().toISOString().slice(0, 10);
    form.addEventListener("input", (e) => e.target.removeAttribute?.("aria-invalid"));
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        const ilk = $(":invalid", form);
        $$("[aria-invalid]", form).forEach((x) => x.removeAttribute("aria-invalid"));
        if (ilk) {
          ilk.setAttribute("aria-invalid", "true"); ilk.setAttribute("aria-describedby", "iletisimDurum");
          ilk.focus({ preventScroll: true }); ilk.scrollIntoView({ block: "center", behavior: "smooth" });
        }
        yaz(ilk?.name === "onay" ? L("Göndermek için onay kutusunu işaretleyin.", "Please tick the consent box to send.")
          : HATA[ilk?.name === "email" ? "eposta" : ilk?.name] || HATA.eksik, "hata");
        return;
      }
      const fd = new FormData(form), v = Object.fromEntries(fd), basvuru = form.dataset.tur === "basvuru";
      const ortak = { tur: form.dataset.tur, ad: v.ad, email: v.email, _honey: v._honey, t: acilis, sayfa: location.href };
      const veri = basvuru
        ? { ...ortak, tel: v.tel, dogum: v.dogum, durum: v.durum, okul: v.okul, il: v.il, ilgi: fd.getAll("ilgi"), kaynak: v.kaynak }
        : { ...ortak, konu: v.konu, sehir: v.sehir, mesaj: v.mesaj };
      const yedek = L(`Mesaj şu an gönderilemedi. Lütfen ${SITE.iletisim.eposta} adresine doğrudan yazın.`, `The message could not be sent right now. Please write directly to ${SITE.iletisim.eposta}.`);
      if (!SITE.iletisim.formUrl) { yaz(yedek, "hata"); return; }
      dugme.disabled = true; dugme.textContent = L("Gönderiliyor…", "Sending…"); yaz("");
      try {
        // text/plain: tarayıcı ön kontrol (CORS preflight) yapmaz; Apps Script gövdeyi JSON olarak okur
        const res = await fetch(SITE.iletisim.formUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(veri),
        });
        const sonuc = await res.json();
        if (!sonuc.ok) { yaz(HATA[sonuc.hata] || yedek, "hata"); durum.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
        form.reset();
        durum.scrollIntoView({ block: "center", behavior: "smooth" });
        yaz(basvuru
          ? L("Teşekkürler! Başvurun bölge ekibine ulaştı. Onay e-postası adresine gönderildi; seni en kısa sürede uygun kulübe yönlendireceğiz.", "Thank you! Your application reached the district team. A confirmation email is on its way; we will refer you to a suitable club soon.")
          : L("Teşekkürler! Mesajın bölge ekibine ulaştı. Onay e-postası adresine gönderildi; en kısa sürede dönüş yapılacak.", "Thank you! Your message reached the district team. A confirmation email is on its way; they will reply soon."), "ok");
      } catch (err) {
        console.warn("Form gönderilemedi:", err);
        yaz(yedek, "hata");
      } finally {
        dugme.disabled = false; dugme.textContent = gonderYazi();
      }
    });
  }

  if ($("#instaBand")) { $("#instaBand").href = SITE.iletisim.instagram; $("#instaHandle").textContent = SITE.iletisim.instagramKullanici; }

  // Şehir adı <-> adres çubuğu etiketi (kulupler.html#eskisehir)
  const slug = (s) => String(s).replace(/[çÇ]/g, "c").replace(/[ğĞ]/g, "g").replace(/[ıİ]/g, "i").replace(/[öÖ]/g, "o")
    .replace(/[şŞ]/g, "s").replace(/[üÜ]/g, "u").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const ilBySlug = Object.fromEntries(KULUPLER.map((k) => [slug(k.il), k.il]));

  // Eksik logo dosyaları için metin yedeği
  $$(".fam-logo img").forEach((img) => {
    const fail = () => { const p = img.parentElement; if (!p) return; p.classList.add("fallback"); img.remove(); };
    img.addEventListener("error", fail);
    if (img.complete && img.naturalWidth === 0) fail();
  });

  /* ---------- Header ---------- */
  const header = $("#header");
  const onScroll = () => header.classList.toggle("scrolled", scrollY > 20);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const toggle = $("#navToggle"), nav = $("#mainNav");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", open);
    const mt = $("#tabMenu"); if (mt) { mt.setAttribute("aria-expanded", open); mt.setAttribute("aria-label", open ? L("Menüyü kapat", "Close menu") : L("Menü", "Menu")); }
    toggle.setAttribute("aria-label", open ? L("Menüyü kapat", "Close menu") : L("Menüyü aç", "Open menu"));
  };
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  document.addEventListener("click", (e) => {
    if (nav.classList.contains("open") && !e.target.closest("#header, .tabbar")) setMenu(false);
  });
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); toggle.focus(); } });

  /* ---------- Mobil alt sekme çubuğu ---------- */
  const anaSayfa = !!$("#yakinda");
  const IK = {
    ev: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    ara: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    takvim: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    saat: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  };
  const svgIk = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${IK[k]}</svg>`;
  const tabbar = document.createElement("nav");
  tabbar.className = "tabbar";
  tabbar.setAttribute("aria-label", L("Hızlı erişim", "Quick access"));
  const h = (id) => (anaSayfa ? `#${id}` : `index.html#${id}`);
  tabbar.innerHTML = `
    <a class="tab" href="${anaSayfa ? "#top" : "index.html"}" data-tab="top">${svgIk("ev")}<span>${L("Ana sayfa", "Home")}</span></a>
    <a class="tab" href="${h("yakinda")}" data-tab="yakinda">${svgIk("takvim")}<span>${L("Yakında", "Upcoming")}</span></a>
    <a class="tab tab-main" href="kulupler.html" data-tab="kulupler"><span class="ic">${svgIk("ara")}</span><b>${L("Kulüp bul", "Find club")}</b></a>
    <a class="tab" href="${h("akis")}" data-tab="akis">${svgIk("saat")}<span>${L("Bu hafta", "This week")}</span></a>
    <button class="tab" type="button" id="tabMenu" aria-controls="mainNav" aria-expanded="false">${svgIk("menu")}<span>${L("Menü", "Menu")}</span></button>`;
  document.body.appendChild(tabbar);
  const tabSec = (id) => $$(".tab[data-tab]", tabbar).forEach((t) => (t.dataset.tab === id ? t.setAttribute("aria-current", id === "kulupler" ? "page" : "location") : t.removeAttribute("aria-current")));
  tabSec(/kulupler/.test(location.pathname) ? "kulupler" : anaSayfa ? "top" : "");
  $("#tabMenu").addEventListener("click", () => {
    const ac = !nav.classList.contains("open");
    setMenu(ac);
    if (ac) $("a", nav)?.focus({ preventScroll: true });
  });
  $$("a.tab", tabbar).forEach((a) => a.addEventListener("click", () => setMenu(false)));

  const navLinks = $$('.main-nav a[href^="#"]:not(.btn)');
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${e.target.id}`));
      tabSec(["yakinda", "akis"].includes(e.target.id) ? e.target.id : "top");
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  navLinks.forEach((a) => { const s = $(a.getAttribute("href")); if (s) spy.observe(s); });

  /* ---------- Sayılar ---------- */
  const gruplar = new Set(KULUPLER.flatMap((k) => String(k.grup).split("-")));
  const counts = {
    kulup: KULUPLER.length,
    il: new Set(KULUPLER.map((k) => k.il)).size,
    ilTR: new Set(KULUPLER.filter((k) => k.il !== "Bakü").map((k) => k.il)).size,
    grup: gruplar.size,
    ulke: KULUPLER.some((k) => k.il === "Bakü") ? 2 : 1
  };
  $$("[data-count]").forEach((el) => {
    const target = counts[el.dataset.count] || 0;
    if (!el.closest(".stats")) { el.textContent = target; return; }
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { el.textContent = target; return; }
    const dur = 1400, t0 = performance.now() + 500;
    const step = (t) => {
      const p = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  /* ---------- Ticker ---------- */
  const tickerItems = KULUPLER.map((k) => shortName(k.ad));
  if ($("#tickerTrack")) $("#tickerTrack").innerHTML = [...tickerItems, ...tickerItems].map((t) => `<span>${esc(t)}</span>`).join("");

  /* ---------- Bölge / Şehirler ---------- */
  const byRegion = {};
  ILLER.forEach((p) => (byRegion[p.bolge] ||= []).push(p.il));
  if ($("#provinceBoard")) $("#provinceBoard").innerHTML = Object.entries(byRegion).map(([region, provs]) => `
    <div class="prov-group">
      <h4><i style="background:${REGION_COLORS[region] || "#D41367"}"></i>${esc(regionText(region))}</h4>
      <div class="prov-tiles">
        ${provs.map((il) => {
          const n = KULUPLER.filter((k) => k.il === il).length;
          return `<button class="prov" style="--c:${REGION_COLORS[region]}" data-il="${esc(il)}" aria-label="${esc(ilText(il))}: ${plural(n, "kulüp", "club", "clubs")}">
            ${esc(ilText(il))}<span class="n">${n}</span></button>`;
        }).join("")}
      </div>
    </div>`).join("");
  $$(".prov").forEach((b) => b.addEventListener("click", () => showClubsOf(b.dataset.il)));

  /* ---------- Türkiye haritası: Rotary bölgeleri ---------- */
  // Kulüp bulucu ayrı sayfada: bu sayfada yoksa oraya şehir seçili olarak git
  const showClubsOf = (il) => {
    if (!$("#clubGrid")) { location.href = `kulupler.html#${slug(il)}`; return; }
    search.value = ""; grupSelect.value = ""; gunSelect.value = "";
    ilSelect.value = il;
    renderClubs();
    ilSelect.focus({ preventScroll: true });
  };
  (() => {
    const M = window.TR_HARITA, RB = window.ROTARY_BOLGELER;
    const svg = $("#trMapSvg");
    if (!M || !RB || !svg) { $("#trMap")?.remove(); return; }
    const bolgeOf = (il) => RB["2420"].includes(il) ? "2420" : RB["2440"].includes(il) ? "2440" : RB.dogrulanacak.includes(il) ? "unk" : "2430";
    const B = L("Bölge", "District");
    const etiket = { "2420": `${B} 2420`, "2430": `${B} 2430`, "2440": `${B} 2440`, unk: L("Bölgesi doğrulanacak", "District to be confirmed") };
    const sayi = {};
    KULUPLER.forEach((k) => (sayi[k.il] = (sayi[k.il] || 0) + 1));
    // Sağda Bakü için yer bırak (Azerbaycan'daki kulüp)
    const BAKU = (window.TR_HARITA_EK || []).find((x) => x.ad === "Bakü");
    const bakuVar = !!BAKU && KULUPLER.some((k) => k.il === "Bakü");
    svg.setAttribute("viewBox", `0 0 ${bakuVar ? BAKU.genislik : M.w} ${M.h}`);
    const ns = "http://www.w3.org/2000/svg";
    svg.innerHTML = `<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="6" height="6" class="hatch-bg"/><line x1="0" y1="0" x2="0" y2="6" class="hatch-line"/></pattern></defs>`;
    const gIl = document.createElementNS(ns, "g"), gLbl = document.createElementNS(ns, "g");
    gLbl.setAttribute("class", "map-labels"); gLbl.setAttribute("aria-hidden", "true");
    M.iller.forEach((p) => {
      const b = bolgeOf(p.ad), n = sayi[p.ad] || 0;
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", p.d);
      path.setAttribute("class", `il b${b}${n ? " has-club" : ""}`);
      path.dataset.il = p.ad;
      path.dataset.info = `${etiket[b]}${n ? ` · ${plural(n, "Rotaract kulübü", "Rotaract club", "Rotaract clubs")}` : ""}`;
      if (n) {
        path.setAttribute("tabindex", "0");
        path.setAttribute("role", "button");
        path.setAttribute("aria-label", `${p.ad}, ${etiket[b]}, ${plural(n, "Rotaract kulübü", "Rotaract club", "Rotaract clubs")}. ${L("Kulüpleri listele", "List clubs")}`);
        const t = document.createElementNS(ns, "text");
        t.setAttribute("x", p.c[0]); t.setAttribute("y", p.c[1]);
        t.textContent = n;
        gLbl.appendChild(t);
      } else {
        path.setAttribute("aria-label", `${p.ad}, ${etiket[b]}`);
        path.setAttribute("role", "img");
      }
      gIl.appendChild(path);
    });
    svg.append(gIl, gLbl);

    // Etiket ilin dışına düşerse (girintili kıyılar), il içindeki en yakın noktaya taşı
    const labels = [...gLbl.children];
    M.iller.filter((p) => sayi[p.ad]).forEach((p, i) => {
      const path = svg.querySelector(`.il[data-il="${p.ad}"]`), t = labels[i];
      if (!path?.isPointInFill || !t) return;
      const inside = (x, y) => { try { return path.isPointInFill(new DOMPoint(x, y)); } catch { return true; } };
      const [cx, cy] = p.c;
      if (inside(cx, cy)) return;
      for (let r = 4; r < 120; r += 4) {
        for (let a = 0; a < 360; a += 20) {
          const x = cx + r * Math.cos(a * Math.PI / 180), y = cy + r * Math.sin(a * Math.PI / 180);
          if (inside(x, y) && inside(x + 8, y) && inside(x - 8, y) && inside(x, y + 8) && inside(x, y - 8)) {
            t.setAttribute("x", x.toFixed(1)); t.setAttribute("y", y.toFixed(1)); return;
          }
        }
      }
    });

    // Bakü: Türkiye illeriyle aynı ölçekte kendi sınırıyla, haritanın sağında (mesafe kısaltıldı)
    if (bakuVar) {
      const n = sayi["Bakü"], [x, y] = BAKU.c;
      const g = document.createElementNS(ns, "path");
      g.setAttribute("d", BAKU.d);
      g.setAttribute("class", "il b2430 has-club il-baku");
      g.dataset.il = ilText("Bakü");
      g.dataset.ilKey = "Bakü";
      g.dataset.info = `${etiket["2430"]} · ${L("Azerbaycan", "Azerbaijan")} · ${KULUPLER.filter((k) => k.il === "Bakü").map((k) => clubName(k.ad)).join(", ")}`;
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", `${ilText("Bakü")}, ${L("Azerbaycan", "Azerbaijan")}, ${etiket["2430"]}, ${plural(n, "Rotaract kulübü", "Rotaract club", "Rotaract clubs")}. ${L("Kulüpleri listele", "List clubs")}`);
      // Kesikli çizgi (uzakta olduğunu anlatır) + il gibi sayı etiketi + ad
      const ek = document.createElementNS(ns, "g");
      ek.setAttribute("class", "baku-ek");
      ek.setAttribute("aria-hidden", "true");
      ek.innerHTML = `<line class="baku-yol" x1="${M.w - 8}" y1="${y}" x2="${BAKU.sol - 6}" y2="${y}"/>
        <text class="baku-ad" x="${x}" y="${y + 52}">${esc(ilText("Bakü"))}</text>
        <text class="baku-ulke" x="${x}" y="${y + 70}">${esc(L("Azerbaycan", "Azerbaijan"))}</text>`;
      gIl.appendChild(g);
      svg.insertBefore(ek, gIl);
      const t = document.createElementNS(ns, "text");
      t.setAttribute("x", x); t.setAttribute("y", y);
      t.textContent = n;
      gLbl.appendChild(t);
    }

    const tip = $("#mapTip"), canvas = $(".tr-map-canvas");
    const showTip = (path, x, y) => {
      tip.innerHTML = `<strong>${esc(path.dataset.il)}</strong><span>${esc(path.dataset.info)}</span>`;
      tip.hidden = false;
      // Ekrana göre konumla: kaydırılan harita kabı ipucunu kırpmasın
      const w = tip.offsetWidth / 2 + 8;
      tip.style.left = `${Math.min(Math.max(x, w), innerWidth - w)}px`;
      tip.style.top = `${Math.max(y, tip.offsetHeight + 80)}px`;
    };
    svg.addEventListener("pointermove", (e) => {
      const p = e.target.closest(".il");
      if (p) showTip(p, e.clientX, e.clientY); else tip.hidden = true;
    });
    // Dokunmatikte parmak kalkınca pointerleave gelir; ipucu açık kalsın
    svg.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") tip.hidden = true; });
    const ipucuKapat = () => { if (!tip.hidden) { tip.hidden = true; secili = null; } };
    addEventListener("scroll", ipucuKapat, { passive: true });
    canvas.addEventListener("scroll", ipucuKapat, { passive: true });
    svg.addEventListener("focusin", (e) => {
      const p = e.target.closest(".il"); if (!p) return;
      const b = p.getBoundingClientRect();
      showTip(p, b.left + b.width / 2, b.top + b.height / 2);
    });
    svg.addEventListener("focusout", () => (tip.hidden = true));
    let secili = null;
    const dokunmatik = matchMedia("(pointer: coarse)");
    svg.addEventListener("click", (e) => {
      const p = e.target.closest(".il.has-club"); if (!p) return;
      if (dokunmatik.matches && secili !== p) {
        secili = p; const b = p.getBoundingClientRect();
        showTip(p, b.left + b.width / 2, b.top);
        tip.insertAdjacentHTML("beforeend", `<em>${L("Kulüpleri görmek için tekrar dokunun", "Tap again to see clubs")}</em>`);
        return;
      }
      showClubsOf(p.dataset.ilKey || p.dataset.il);
    });
    // Mobilde kaydırılabilir haritayı Bölge 2430'un ortasına getir
    canvas.insertAdjacentHTML("afterend", `<p class="map-hint"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/></svg>${L("Kulüpleri görmek için ile iki kez dokunun", "Tap a province twice to see its clubs")}</p>`);
    if (canvas.scrollWidth > canvas.clientWidth) canvas.scrollLeft = (canvas.scrollWidth - canvas.clientWidth) * 0.45;
    svg.addEventListener("keydown", (e) => {
      const p = e.target.closest(".il.has-club");
      if (p && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); showClubsOf(p.dataset.ilKey || p.dataset.il); }
    });
  })();

  /* ---------- Kulüp Bulucu (kulupler.html) ---------- */
  const ilSelect = $("#finderIl"), grupSelect = $("#finderGrup"), gunSelect = $("#finderGun"), search = $("#finderSearch");
  const hasFinder = !!$("#clubGrid");
  if (hasFinder) [...new Set(KULUPLER.map((k) => k.il))].sort((a, b) => a.localeCompare(b, "tr")).forEach((il) => {
    const n = KULUPLER.filter((k) => k.il === il).length;
    ilSelect.insertAdjacentHTML("beforeend", `<option value="${esc(il)}">${esc(ilText(il))} (${n})</option>`);
  });
  if (hasFinder) [...new Set(KULUPLER.map((k) => k.grup))].forEach((g) => {
    grupSelect.insertAdjacentHTML("beforeend", `<option value="${esc(g)}">${esc(grupText(g))}</option>`);
  });

  const meetLine = (t) => (t?.gun ? `${dayName(t.gun)} ${t.saat}` : L("Toplantı günü: bilgi bekleniyor", "Meeting day: not provided yet"));
  const igUrl = (h) => (h ? `https://www.instagram.com/${h.replace(/^@/, "")}/` : "");
  const IG_IKON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>';
  const clubCard = (k) => `<div class="club-cell">
    <button class="club-card" data-club="${esc(k.id)}" aria-label="${esc(clubName(k.ad))}, ${esc(ilText(k.il))}: ${L("ayrıntıları aç", "open details")}">
      <span class="club-top">
        ${k.baskanFoto
          ? `<img class="club-badge club-photo" src="${esc(portre(k.baskanFoto))}" alt="" loading="lazy" width="60" height="80">`
          : `<span class="club-badge" aria-hidden="true">${esc(initials(k.ad))}</span>`}
        <span><span class="club-name">${esc(shortName(k.ad))}</span><span class="club-loc">${esc(k.ilce ? `${k.ilce}, ${ilText(k.il)}` : ilText(k.il))}</span></span>
      </span>
      <span class="club-rows">
        <span><span class="k">${L("Başkan", "President")}</span><span class="v">${esc(k.baskan)}</span></span>
        <span><span class="k">${L("Toplantı", "Meeting")}</span><span class="v">${esc(meetLine(k.toplanti))}</span></span>
        <span><span class="k">${L("Yer", "Venue")}</span><span class="v">${esc(k.toplanti?.yer || L("Kulüple iletişime geçin", "Contact the club"))}</span></span>
      </span>
      <span class="club-group">${esc(grupText(k.grup))}</span>
    </button>${k.instagram ? `<a class="club-ig" href="${esc(igUrl(k.instagram))}" target="_blank" rel="noopener" aria-label="${esc(shortName(k.ad))} Instagram: @${esc(k.instagram)}" title="@${esc(k.instagram)}">${IG_IKON}</a>` : ""}</div>`;

  function renderClubs() {
    const q = norm(search.value.trim()), il = ilSelect.value, grup = grupSelect.value, gun = gunSelect.value;
    const list = KULUPLER.filter((k) =>
      (!il || k.il === il) &&
      (!grup || k.grup === grup) &&
      (!gun || k.toplanti?.gun === gun) &&
      (!q || norm([k.ad, k.il, k.ilce, k.baskan, k.eposta, k.toplanti?.yer].join(" ")).includes(q))
    ).sort((a, b) => a.il.localeCompare(b.il, "tr") || a.ad.localeCompare(b.ad, "tr"));

    $("#clubGrid").innerHTML = list.map(clubCard).join("");
    $("#clubEmpty").hidden = list.length > 0;
    clearTimeout(renderClubs.t);
    renderClubs.t = setTimeout(() => { $("#finderCount").textContent = plural(list.length, "kulüp", "club", "clubs"); }, 250);
    $("#finderReset").hidden = !(q || il || grup || gun);
    // Geri gelince ya da yenilenince filtreler kalsın
    const p = new URLSearchParams(Object.entries({ q: search.value.trim(), il, grup, gun }).filter(([, v]) => v));
    history.replaceState(history.state, "", location.pathname + (p.toString() ? "?" + p : "") + location.hash);
  }
  if (hasFinder) {
    // Adres çubuğundaki şehir (#eskisehir) seçili gelsin
    const applyHash = () => {
      const il = ilBySlug[decodeURIComponent(location.hash.slice(1))];
      if (il) { search.value = ""; grupSelect.value = ""; gunSelect.value = ""; ilSelect.value = il; }
      else {
        const p = new URLSearchParams(location.search);
        if (p.get("q")) search.value = p.get("q");
        if (p.get("il")) ilSelect.value = p.get("il");
        if (p.get("grup")) grupSelect.value = p.get("grup");
        if (p.get("gun")) gunSelect.value = p.get("gun");
      }
      renderClubs();
    };
    [search, ilSelect, grupSelect, gunSelect].forEach((el) => el.addEventListener("input", renderClubs));
    const sifirla = () => { search.value = ""; ilSelect.value = ""; grupSelect.value = ""; gunSelect.value = ""; renderClubs(); };
    $("#finderReset").addEventListener("click", sifirla);
    $("#clubEmpty").addEventListener("click", (e) => { if (e.target.closest("[data-reset]")) sifirla(); });
    search.setAttribute("enterkeyhint", "search");
    search.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault(); search.blur();
      $("#finderCount").scrollIntoView({ block: "start", behavior: "smooth" });
    });
    $("#clubGrid").addEventListener("click", (e) => { const c = e.target.closest("[data-club]"); if (c) openClub(c.dataset.club); });
    addEventListener("hashchange", applyHash);
    applyHash();
  }

  /* ---------- Modal ---------- */
  const modal = $("#clubModal");
  let lastFocus = null;
  function openClub(id) {
    const k = kulupById[id];
    if (!k) return;
    const t = k.toplanti || {};
    const mapsQuery = t.yer ? `${t.yer} ${t.adres || ""} ${k.ilce || ""} ${k.il}` : "";
    const maps = mapsQuery ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}` : "";
    const ig = igUrl(k.instagram);
    const subject = encodeURIComponent(L(`${k.ad} hakkında bilgi`, `About ${clubName(k.ad)}`));
    const sorumlu = grupSorumlu[k.grup];
    $("#modalBody").innerHTML = `
      <div class="m-head">
        ${k.baskanFoto
          ? `<img class="m-photo" src="${esc(portre(k.baskanFoto))}" alt="${esc(k.baskan)}, ${L("kulüp başkanı", "club president")}" width="108" height="144">`
          : `<div class="club-badge">${esc(initials(k.ad))}</div>`}
        <h3 id="modalTitle">${esc(clubName(k.ad))}</h3>
        <p>${esc(k.ilce ? `${k.ilce}, ${ilText(k.il)}` : ilText(k.il))} · ${esc(grupText(k.grup))}</p>
      </div>
      <div class="m-body">
        <div class="m-grid">
          <div class="m-item"><small>${L("Kulüp başkanı", "Club president")} (${esc(SITE.donem)})</small><strong>${esc(k.baskan)}</strong>${k.eposta ? `<a class="m-mail" href="mailto:${esc(k.eposta)}?subject=${subject}">${esc(k.eposta)}</a>` : ""}</div>
          <div class="m-item"><small>${L("Toplantı", "Meeting")}</small><strong>${t.gun ? `${esc(dayName(t.gun))}, ${esc(t.saat)}` : BEKLENIYOR}</strong>${t.siklik ? `<span>${esc(siklikText(t.siklik))}</span>` : ""}</div>
          <div class="m-item wide"><small>${L("Toplantı yeri", "Venue")}</small><strong>${esc(t.yer || BEKLENIYOR)}</strong>${t.adres ? `<span>${esc(t.adres)}</span>` : ""}</div>
          ${t.dil || t.format ? `<div class="m-item wide"><small>${L("Toplantı biçimi", "Format")}</small><strong>${esc([t.format, t.dil].filter(Boolean).map(term).join(" · "))}</strong></div>` : ""}
          ${sorumlu ? `<div class="m-item wide"><small>${L("Grup sorumlusu (BRT yardımcısı)", "Group coordinator (Assistant DRR)")}</small><strong>${esc(sorumlu)}</strong></div>` : ""}
        </div>
        <div class="m-actions">
          <a class="btn btn-primary btn-sm" href="mailto:${esc(k.eposta || SITE.iletisim.eposta)}?subject=${subject}">${k.eposta ? L("Başkana e-posta gönder", "Email the president") : L("Bölgeye e-posta gönder", "Email the district")}</a>
          ${ig ? `<a class="btn btn-outline btn-sm" href="${esc(ig)}" target="_blank" rel="noopener">${IG_IKON}@${esc(k.instagram)}</a>` : ""}
          ${maps ? `<a class="btn btn-outline btn-sm" href="${esc(maps)}" target="_blank" rel="noopener">${L("Haritada aç", "Open in Maps")}</a>` : ""}
        </div>
        <p class="m-note">${L("Toplantı bilgileri My Rotary kayıtlarından alınmıştır. Ziyaret etmeden önce kulüple iletişime geçmenizi öneririz.", "Meeting details come from My Rotary records. Please contact the club before visiting.")}</p>
      </div>`;
    showModal();
  }
  function showModal() {
    if (modal.hidden) { lastFocus = document.activeElement; history.pushState({ pencere: 1 }, ""); }
    modal.hidden = false;
    $(".modal-panel", modal).scrollTop = 0;
    document.body.style.overflow = "hidden";
    $$("body > .org-bar, body > header, body > main, body > footer, body > .tabbar").forEach((el) => (el.inert = true));
    $(".modal-close", modal).focus();
  }
  function closeModal(geriden) {
    if (modal.hidden) return;
    if (!geriden && history.state?.pencere) history.back();
    $(".modal-panel", modal).style.transform = "";
    modal.hidden = true;
    document.body.style.overflow = "";
    $$("body > .org-bar, body > header, body > main, body > footer, body > .tabbar").forEach((el) => (el.inert = false));
    lastFocus?.focus();
  }
  modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(); });
  addEventListener("popstate", () => { if (!modal.hidden) closeModal(true); });
  {
    const panel = $(".modal-panel", modal);
    let y0 = null, dy = 0;
    panel.addEventListener("touchstart", (e) => { y0 = panel.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    panel.addEventListener("touchmove", (e) => {
      if (y0 == null) return;
      dy = Math.max(0, e.touches[0].clientY - y0);
      if (dy > 0) panel.style.transform = `translateY(${dy}px)`;
    }, { passive: true });
    panel.addEventListener("touchend", () => {
      if (y0 == null) return;
      if (dy > 90) closeModal(); else panel.style.transform = "";
      y0 = null;
    });
  }
  addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "Tab") { // odak tuzağı
      const f = $$("a[href],button", modal);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Bu hafta: toplantı takvimi ---------- */
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(today); d.setDate(today.getDate() + i); return d; });
  // "Ayın 2. ve 4. Perşembesi" / "Ayın 1. ve 3. haftası" → [2,4] / [1,3]; sıklık yoksa her hafta
  const haftalar = (siklik) => {
    const m = String(siklik || "").match(/(\d)\.\s*ve\s*(\d)\./);
    return m ? [+m[1], +m[2]] : null;
  };
  const meetsOn = (k, d) => {
    if (k.toplanti?.gun !== GUNLER[d.getDay()]) return false;
    const w = haftalar(k.toplanti.siklik);
    return !w || w.includes(Math.ceil(d.getDate() / 7));
  };
  const meetingsOn = (d) => KULUPLER.filter((k) => meetsOn(k, d));

  let activeDay = 0;
  const tabs = $("#weekTabs");
  if (tabs) tabs.innerHTML = days.map((d, i) => {
    const gun = GUNLER[d.getDay()];
    const n = meetingsOn(d).length;
    const label = i === 0 ? L("Bugün", "Today") : i === 1 ? L("Yarın", "Tomorrow") : dayName(gun);
    return `<button role="tab" class="day" id="day-${i}" data-i="${i}" aria-selected="${i === 0}" aria-controls="agendaPanel" tabindex="${i === 0 ? 0 : -1}">
      <span class="day-name">${label}</span>
      <span class="day-date">${d.toLocaleDateString(LOC, { day: "numeric", month: "short" })}</span>
      <span class="day-n">${plural(n, "toplantı", "meeting", "meetings")}</span></button>`;
  }).join("");
  let tumunuGoster = false;
  const selectDay = (i, focus = false) => {
    activeDay = i; tumunuGoster = false;
    $$(".day", tabs).forEach((x, j) => { x.setAttribute("aria-selected", j === i); x.tabIndex = j === i ? 0 : -1; });
    $("#agendaPanel").setAttribute("aria-labelledby", `day-${i}`);
    if (focus) $(`#day-${i}`).focus();
    $(`#day-${i}`).scrollIntoView({ inline: "nearest", block: "nearest" });
    renderAgenda();
  };
  if (tabs) tabs.addEventListener("click", (e) => { const b = e.target.closest(".day"); if (b) selectDay(+b.dataset.i); });
  if (tabs) tabs.addEventListener("keydown", (e) => {
    const map = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (e.key in map) { e.preventDefault(); selectDay((activeDay + map[e.key] + 7) % 7, true); }
    else if (e.key === "Home") { e.preventDefault(); selectDay(0, true); }
    else if (e.key === "End") { e.preventDefault(); selectDay(6, true); }
  });
  function renderAgenda() {
    const gun = GUNLER[days[activeDay].getDay()];
    const list = meetingsOn(days[activeDay]).sort((a, b) => a.toplanti.saat.localeCompare(b.toplanti.saat) || a.il.localeCompare(b.il, "tr"));
    if (!list.length) {
      $("#agenda").innerHTML = `<li class="agenda-empty">${L(`Bu ${esc(gun.toLocaleLowerCase("tr"))} kayıtlı kulüp toplantısı yok. Başka bir güne bakın.`, `No club meetings on record for this ${esc(dayName(gun))}. Try another day.`)}</li>`;
      return;
    }
    const SINIR = matchMedia("(max-width: 720px)").matches ? 6 : 999;
    const gorunen = tumunuGoster ? list : list.slice(0, SINIR);
    $("#agenda").innerHTML = gorunen.map((k) => `
      <li>
        <time>${esc(k.toplanti.saat)}</time>
        <button class="agenda-club" data-club="${esc(k.id)}">
          <strong>${esc(shortName(k.ad))}</strong>
          <span><em class="agenda-il">${esc(ilText(k.il))} · </em>${esc(k.toplanti.yer || L("Yer bilgisi için kulüple iletişime geçin", "Contact the club for the venue"))}${k.toplanti.siklik ? ` — ${esc(EN ? siklikText(k.toplanti.siklik) : k.toplanti.siklik.toLocaleLowerCase("tr"))}` : ""}</span>
        </button>
        <span class="agenda-city">${esc(ilText(k.il))}</span>
      </li>`).join("") + (gorunen.length < list.length
      ? `<li class="agenda-more"><button type="button" class="btn btn-outline btn-sm" data-tumu>${L(`Tümünü göster (${list.length})`, `Show all (${list.length})`)}</button></li>` : "");
  }
  if (tabs) {
    $("#agenda").addEventListener("click", (e) => {
      if (e.target.closest("[data-tumu]")) { tumunuGoster = true; renderAgenda(); return; }
      const b = e.target.closest("[data-club]"); if (b) openClub(b.dataset.club);
    });
    renderAgenda();
  }

  /* ---------- Haberler (AKIS boş değilse) ---------- */
  if (AKIS.length && $("#newsWrap")) {
    $("#newsWrap").hidden = false;
    const fmtDate = (d) => new Date(d + "T12:00:00").toLocaleDateString(LOC, { day: "numeric", month: "long", year: "numeric" });
    $("#feed").innerHTML = [...AKIS].sort((a, b) => b.tarih.localeCompare(a.tarih)).map((p) => {
      const k = kulupById[p.kulupId] || { ad: "Bölge 2430", id: "" };
      const media = p.gorsel ? `<img src="${esc(p.gorsel)}" alt="">` : "";
      return `<article class="post">
        <div class="post-media" style="background:${CATS[p.kategori] || CATS["Etkinlik"]}">${media}<span class="cat">${esc(p.kategori)}</span></div>
        <div class="post-body">
          <p class="post-meta">${k.id ? `<button data-club="${esc(k.id)}">${esc(shortName(k.ad))}</button>` : esc(k.ad)}, ${fmtDate(p.tarih)}</p>
          <h3>${esc(p.baslik)}</h3>
          <p>${esc(p.ozet)}</p>
        </div>
      </article>`;
    }).join("");
    $("#feed").addEventListener("click", (e) => { const b = e.target.closest("[data-club]"); if (b) openClub(b.dataset.club); });
  }

  /* ---------- Yakında: bölge takviminden yaklaşan organizasyonlar ---------- */
  // Veri: data/etkinlikler.json (GitHub Actions günde birkaç kez Google Takvim'den üretir)
  // Solda "sıradaki" kart + canlı geri sayım, sağda ay ay gruplanmış zaman çizelgesi.
  (async () => {
    const list = $("#evList"), next = $("#evNext"), Ek = window.Etkinlik;
    if (!list || !Ek) return;
    const TUR = {
      parti: { ad: L("Parti", "Party"), ikon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 9 7l8 8z"/><path d="M13 3.5 14 2M19.5 9 22 8M17 5l2.5-2.5M15.5 10.5 21 5"/><circle cx="20" cy="13" r=".6" fill="currentColor"/><circle cx="11" cy="3" r=".6" fill="currentColor"/></svg>' },
      etkinlik: { ad: L("Etkinlik", "Event"), ikon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>' },
      proje: { ad: L("Proje", "Project"), ikon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.4A5 5 0 0 1 12 6.4a5 5 0 0 1 9.3 4.7c-1.8 4.8-9.3 9.4-9.3 9.4z"/></svg>' }
    };
    const TUM_IKON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
    const EKLE_IKON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/></svg>';
    const ADIM = 4;
    let tumu = [], filtre = "", gosterilen = ADIM, sayac = null;

    // Saatli etkinliklerde günü İstanbul saatine göre al (00:00–03:00 arası UTC'de önceki güne düşer)
    const trGun = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" });
    const ymd = (s) => (s.length > 10 ? trGun.format(new Date(s)) : s);
    let bugun = trGun.format(new Date());
    const gunFarki = (s) => Math.round((Date.parse(`${ymd(s)}T00:00:00Z`) - Date.parse(`${bugun}T00:00:00Z`)) / 864e5);
    const ne = (n) => n < 0 ? L("Devam ediyor", "Happening now") : n === 0 ? L("Bugün", "Today")
      : n === 1 ? L("Yarın", "Tomorrow") : L(`${n} gün sonra`, `In ${n} days`);
    const gun = (s, o) => new Date(`${ymd(s)}T12:00:00Z`).toLocaleDateString(LOC, { timeZone: "UTC", ...o });
    const saat = (s) => new Date(s).toLocaleTimeString(LOC, { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });
    const baslangicAni = (e) => Date.parse(e.tumGun ? `${e.baslangic}T00:00:00+03:00` : e.baslangic);
    const bitisAni = (e) => e.tumGun ? Date.parse(`${e.bitis}T23:59:59+03:00`) : Date.parse(e.bitis);

    // "Ankara X Rotaract Kulübü-Etkinlik adı" -> düzenleyen + etkinlik adı
    const parcala = (baslik) => {
      const b = Ek.baslikTemizle(baslik);
      const m = b.match(/^(.*Kul[uü]b[uü])\s*-\s*(.+)$/i);
      return m ? { duzenleyen: m[1].trim(), ad: m[2].trim() } : { duzenleyen: "", ad: b };
    };
    const tarihMetni = (e) => {
      const cokGun = ymd(e.bitis) !== ymd(e.baslangic);
      return cokGun
        ? `${gun(e.baslangic, { day: "numeric", month: "short" })} – ${gun(e.bitis, { day: "numeric", month: "short" })}`
        : gun(e.baslangic, { day: "numeric", month: "long", weekday: "long" }) + (e.tumGun ? "" : `, ${saat(e.baslangic)}`);
    };
    // Google Takvim'e ekleme bağlantısı
    const takvimLink = (e, ad) => {
      const d = (s) => s.replace(/-/g, "");
      const z = (s) => new Date(s).toISOString().replace(/[-:]|\.\d{3}/g, "");
      const ertesi = (s) => { const t = new Date(`${s}T00:00:00Z`); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10); };
      const tarih = e.tumGun ? `${d(e.baslangic)}/${d(ertesi(e.bitis))}` : `${z(e.baslangic)}/${z(e.bitis)}`;
      const q = new URLSearchParams({ action: "TEMPLATE", text: ad, dates: tarih, details: L("Rotaract Bölge 2430 takvimi", "Rotaract District 2430 calendar"), ctz: "Europe/Istanbul" });
      if (e.yer) q.set("location", e.yer);
      return `https://calendar.google.com/calendar/render?${q}`;
    };
    // Düzenleyen: kulüp düğmeleri, grup sorumlusu ya da düz metin
    const kimHtml = (e, duzenleyen) => {
      const kulupler = Ek.kulupBul(e.baslik, KULUPLER);
      if (kulupler.length) return kulupler.map((k) => `<button type="button" class="ev-club" data-club="${esc(k.id)}">${esc(shortName(k.ad))}</button>`).join("");
      const grup = Ek.grupBul(e.baslik, KULUPLER);
      const sorumlu = grup != null ? GOREVLILER.findIndex((g) => (g.grupNo || []).includes(grup)) : -1;
      if (sorumlu >= 0) return `<button type="button" class="ev-club" data-person="${sorumlu}">${esc(grupText(grup))}</button>`;
      return `<span class="ev-org">${esc(duzenleyen || L("Rotary Bölge 2430", "Rotary District 2430"))}</span>`;
    };

    // ---- Sıradaki organizasyon kartı + geri sayım ----
    const kutu = (id, etiket) => `<div class="cd-box" aria-hidden="true"><span class="cd-n" data-cd="${id}">00</span><span class="cd-l">${etiket}</span></div>`;
    const sayacGuncelle = (e) => {
      const kalan = baslangicAni(e) - Date.now();
      const alan = $(".ev-countdown", next);
      if (!alan) return;
      if (kalan <= 0) {
        alan.innerHTML = `<p class="cd-now">${L("Şu an devam ediyor!", "Happening right now!")}</p>`;
        clearInterval(sayac);
        // Bitince listeden düşür ve sıradakine geç
        sayac = setTimeout(() => { tumu = tumu.filter((x) => bitisAni(x) >= Date.now()); filtreCiz(); ciz(); },
          Math.min(Math.max(bitisAni(e) - Date.now(), 0) + 1000, 2 ** 31 - 1));
        return;
      }
      const s = Math.floor(kalan / 1000);
      const parca = { g: Math.floor(s / 86400), s: Math.floor((s % 86400) / 3600), d: Math.floor((s % 3600) / 60), sn: s % 60 };
      const sr = $(".cd-sr", alan);
      const cumle = L(`Başlamasına ${parca.g} gün ${parca.s} saat ${parca.d} dakika var`, `Starts in ${parca.g} days ${parca.s} hours ${parca.d} minutes`);
      if (sr && sr.textContent !== cumle) sr.textContent = cumle;
      for (const [k, v] of Object.entries(parca)) {
        const el = $(`[data-cd="${k}"]`, alan);
        const yeni = String(v).padStart(2, "0");
        if (el && el.textContent !== yeni) { el.textContent = yeni; el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); }
      }
    };
    const sirdakiCiz = (e) => {
      clearInterval(sayac); clearTimeout(sayac); sayac = null;
      next.setAttribute("aria-busy", "false");
      if (!e) { next.hidden = true; return; }
      next.hidden = false;
      const tur = Ek.turBul(e.baslik), { duzenleyen, ad } = parcala(e.baslik);
      next.className = `ev-next ev-${tur}`;
      next.innerHTML = `
        <p class="ev-next-label">${L("Sıradaki organizasyon", "Next up")}</p>
        <p class="ev-badge">${TUR[tur].ikon}${esc(TUR[tur].ad)}</p>
        <h3 class="ev-next-title">${esc(ad)}</h3>
        <p class="ev-next-date"><time datetime="${esc(e.baslangic)}">${esc(tarihMetni(e))}</time></p>
        ${e.yer ? `<p class="ev-place">${esc(e.yer)}</p>` : ""}
        <div class="ev-who">${kimHtml(e, duzenleyen)}</div>
        <div class="ev-countdown"><span class="sr-only cd-sr"></span>
          ${kutu("g", L("gün", "days"))}${kutu("s", L("saat", "hrs"))}${kutu("d", L("dakika", "min"))}${kutu("sn", L("saniye", "sec"))}
        </div>
        <a class="btn btn-light btn-sm ev-add" href="${esc(takvimLink(e, ad))}" target="_blank" rel="noopener">${EKLE_IKON}${L("Takvimime ekle", "Add to my calendar")}</a>`;
      sayacGuncelle(e);
      if (baslangicAni(e) > Date.now()) sayac = setInterval(() => sayacGuncelle(e), 1000);
    };

    // ---- Zaman çizelgesi (ay ay) ----
    const satir = (e, i, eski) => {
      const tur = Ek.turBul(e.baslik), { duzenleyen, ad } = parcala(e.baslik);
      const n = gunFarki(e.baslangic);
      return `<li class="ev ev-${tur}${n <= 7 ? " ev-soon" : ""}${i < eski ? " ev-eski" : ""}" style="--i:${Math.min(Math.max(i - eski, 0), 8)}">
        <div class="ev-date" aria-hidden="true">
          <span class="ev-day">${esc(gun(e.baslangic, { day: "numeric" }))}</span>
          <span class="ev-wd">${esc(gun(e.baslangic, { weekday: "short" }))}</span>
        </div>
        <span class="ev-dot" aria-hidden="true">${TUR[tur].ikon}</span>
        <div class="ev-body">
          <p class="ev-top"><span class="ev-type">${esc(TUR[tur].ad)}</span><span class="ev-rel">${esc(ne(n))}</span></p>
          <h4 class="ev-title">${esc(ad)}</h4>
          <p class="ev-when"><time datetime="${esc(e.baslangic)}">${esc(tarihMetni(e))}</time>${e.yer ? ` · ${esc(e.yer)}` : ""}</p>
          <div class="ev-who">${kimHtml(e, duzenleyen)}<a class="ev-add-sm" href="${esc(takvimLink(e, ad))}" target="_blank" rel="noopener" aria-label="${esc(ad)}: ${L("takvimime ekle", "add to my calendar")}">${EKLE_IKON}<span class="uzun">${L("Takvime ekle", "Add to calendar")}</span><span class="kisa">${L("Ekle", "Add")}</span></a></div>
        </div>
      </li>`;
    };

    const filtreCiz = () => {
      const say = (t) => tumu.filter((e) => !t || Ek.turBul(e.baslik) === t).length;
      $("#evFilters").innerHTML = [["", L("Tümü", "All"), TUM_IKON], ...Object.entries(TUR).map(([k, v]) => [k, v.ad, v.ikon])]
        .map(([k, ad, ikon]) => `<button type="button" class="ev-chip${k ? ` ev-chip-${k}` : ""}" data-tur="${k}" aria-pressed="${k === filtre}" aria-label="${ad} (${say(k)})">${ikon}<span>${ad}</span><span class="n">${say(k)}</span></button>`)
        .join("");
    };

    let onceki = 0;
    const ciz = (dahaFazla) => {
      bugun = trGun.format(new Date());
      const eski = dahaFazla ? onceki : 0;
      const liste = tumu.filter((e) => !filtre || Ek.turBul(e.baslik) === filtre);
      sirdakiCiz(liste[0]);
      const kalan = liste.slice(1), gorunen = kalan.slice(0, gosterilen);
      const aylar = [];
      gorunen.forEach((e) => {
        const anahtar = ymd(e.baslangic).slice(0, 7);
        let ay = aylar.find((a) => a.anahtar === anahtar);
        if (!ay) aylar.push(ay = { anahtar, liste: [] });
        ay.liste.push(e);
      });
      let i = 0;
      list.innerHTML = aylar.map((a) => {
        const toplam = kalan.filter((e) => ymd(e.baslangic).startsWith(a.anahtar)).length;
        const baslik = new Date(`${a.anahtar}-15T12:00:00Z`).toLocaleDateString(LOC, { month: "long", year: "numeric", timeZone: "UTC" });
        return `<section class="ev-month"><h3 class="ev-month-title">${esc(baslik)} <span>${plural(toplam, "organizasyon", "event", "events")}</span></h3>
          <ol class="ev-list">${a.liste.map((e) => satir(e, i++, eski)).join("")}</ol></section>`;
      }).join("");
      $("#evEmpty").hidden = liste.length > 0;
      $("#evEmpty").textContent = filtre
        ? L(`Yakında bu türde organizasyon yok. "Tümü"ne bakın.`, `Nothing of this type coming up. Try "All".`)
        : L("Takvimde yaklaşan organizasyon yok.", "No upcoming events in the calendar.");
      $("#evMore").hidden = kalan.length <= gosterilen;
      onceki = gorunen.length;
      const durum = $("#evStatus");
      if (durum) durum.textContent = L(`${liste.length} organizasyon gösteriliyor`, `Showing ${liste.length} events`);
      $$(".ev-chip").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tur === filtre));
    };

    $("#evFilters").addEventListener("click", (e) => {
      const b = e.target.closest(".ev-chip"); if (!b) return;
      filtre = b.dataset.tur; gosterilen = ADIM; ciz();
    });
    $("#evMore").addEventListener("click", () => { gosterilen += ADIM; ciz(true); });
    $("#yakinda").addEventListener("click", (e) => {
      const c = e.target.closest("[data-club]"); if (c) return openClub(c.dataset.club);
      const p = e.target.closest("[data-person]"); if (p) openPerson(+p.dataset.person);
    });

    next.innerHTML = '<div class="ev-skel"></div>';
    try {
      const res = await fetch(`${BASE}data/etkinlikler.json`, { cache: "no-cache" });
      if (!res.ok) throw new Error(res.status);
      const veri = await res.json();
      tumu = Ek.yaklasanlar(veri.etkinlikler || [], new Date());
      if (veri.guncelleme) {
        $("#evUpdated").textContent = L("Takvimdeki son değişiklik:", "Last calendar change:") + " " +
          new Date(veri.guncelleme).toLocaleString(LOC, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }) + ".";
      }
    } catch (err) {
      console.warn("Takvim verisi alınamadı:", err);
      tumu = [];
    }
    filtreCiz();
    ciz();
  })();

  /* ---------- Bölge organizasyonları: üst şerit + asamble/konferans sayfaları ---------- */
  // Veri: data/organizasyonlar.json (GitHub Actions organizasyon sitelerinden günde 4 kez üretir)
  (async () => {
    const serit = $("#orgBar"), sayfa = $("#orgPage");
    if (!serit && !sayfa) return;
    let veri = {};
    try {
      const res = await fetch(`${BASE}data/organizasyonlar.json`, { cache: "no-cache" });
      if (res.ok) veri = await res.json();
    } catch (err) { console.warn("Organizasyon verisi alınamadı:", err); }
    const orgs = veri.organizasyonlar || {};
    const ayar = Object.fromEntries((window.ORGANIZASYONLAR || []).map((o) => [o.id, o]));
    const tarihMetni = (t) => {
      if (!t?.baslangic) return "";
      if (!EN) return t.metin;
      const g = (s, o) => new Date(`${s}T12:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", ...o });
      return `${g(t.baslangic, { day: "numeric" })}–${g(t.bitis, { day: "numeric", month: "long", year: "numeric" })}`;
    };

    // Şerit: tarihleri veriden güncelle
    $$("[data-org-pill]").forEach((a) => {
      const o = orgs[a.dataset.orgPill];
      const yer = $("[data-org-tarih]", a);
      const t = o?.durum === "aktif" && o.tarih ? o.tarih : o?.durum === "yakinda" ? ayar[a.dataset.orgPill]?.tarih : null;
      if (t) {
        yer.textContent = tarihMetni(t);
        const g = (s, op) => new Date(`${s}T12:00:00Z`).toLocaleDateString(LOC, { timeZone: "UTC", ...op });
        yer.dataset.kisa = `${g(t.baslangic, { day: "numeric" })}–${g(t.bitis, { day: "numeric" })} ${g(t.bitis, { month: "short" }).replace(".", "")}`;
      } else if (o?.durum === "yakinda") { yer.textContent = L("Yakında", "Coming soon"); yer.dataset.kisa = yer.textContent; }
    });

    // Ana sayfa: Asamble ve Konferans kartları (site içi sayfalara gider)
    const kartlar = $("#orgCards");
    if (kartlar) {
      const okIkon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
      const metaIkon = {
        tarih: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
        yer: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
      };
      kartlar.innerHTML = ["asamble", "konferans"].map((k) => {
        const o = orgs[k] || {}, a = ayar[k] || {};
        const tur = EN ? a.turEn || o.tur || k : a.tur || o.tur || k;
        const aktif = o.durum === "aktif";
        const tanitim = !aktif && a.ad;
        const ad = aktif ? o.ad || tur : tanitim ? (EN ? a.adEn || a.ad : a.ad) : L(`${tur} henüz duyurulmadı`, `${tur} not announced yet`);
        const alt = aktif ? (EN ? "" : o.slogan || o.altBaslik || "")
          : tanitim ? (a.tarih
            ? L(`Ev sahibi ${a.duzenleyen}. Tarih belli; mekân ve konsept şimdilik bir sır…`, `Hosted by the ${a.duzenleyenEn || a.duzenleyen}. The date is set; venue and concept are still a secret…`)
            : L(`Ev sahibi ${a.duzenleyen}. Tarih, mekân ve konsept şimdilik bir sır…`, `Hosted by the ${a.duzenleyenEn || a.duzenleyen}. Date, venue and concept are still a secret…`))
          : L("Tarih, yer ve tema açıklandığında burada yer alacak.", "Date, venue and theme will appear here once announced.");
        const meta = aktif ? [o.tarih && ["tarih", tarihMetni(o.tarih)], o.yer && ["yer", o.yer]].filter(Boolean) : [];
        return `<a class="oc oc-${k}${aktif ? "" : " oc-bos"}" href="${k}.html">
          <span class="oc-tur">${esc(tur)}</span>
          <h3 class="oc-ad">${esc(ad)}</h3>
          ${aktif && o.altBaslik && !EN ? `<p class="oc-alt">${esc(o.altBaslik)}</p>` : ""}
          ${alt ? `<p class="oc-slogan">${esc(alt)}</p>` : ""}
          ${meta.length ? `<ul class="oc-meta">${meta.map(([t, v]) => `<li>${metaIkon[t]}${esc(v)}</li>`).join("")}</ul>` : ""}
          ${tanitim ? `<ul class="oc-meta oc-sir">${[["tarih", L("Tarih", "Date"), a.tarih && tarihMetni(a.tarih)], ["yer", L("Mekân", "Venue"), a.yer]].map(([t, v, deger]) => deger ? `<li>${metaIkon[t]}${esc(deger)}</li>` : `<li>${metaIkon[t]}${v}: <b aria-label="${L("henüz açıklanmadı", "not announced yet")}">???</b></li>`).join("")}</ul>` : ""}
          <span class="oc-cta">${L("Detayları gör", "See details")}${okIkon}</span>
        </a>`;
      }).join("");
    }
    if (!sayfa) return;

    const id = document.body.dataset.org, o = orgs[id] || {}, a = ayar[id] || {};
    const tur = EN ? a.turEn || o.tur : a.tur || o.tur;
    const instagram = a.instagram || o.instagram || "";
    const ikon = {
      site: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>',
      ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>'
    };
    const butonlar = (koyu) => `
      <div class="org-actions">
        ${o.site ? `<a class="btn ${koyu ? "btn-light" : "btn-primary"}" href="${esc(o.site)}" target="_blank" rel="noopener">${ikon.site}${L("Organizasyon sitesine git", "Visit the event website")}</a>` : ""}
        ${instagram ? `<a class="btn ${koyu ? "btn-ghost-light" : "btn-outline"}" href="${esc(instagram)}" target="_blank" rel="noopener">${ikon.ig}Instagram</a>` : ""}
        ${o.kayit ? `<a class="btn ${koyu ? "btn-ghost-light" : "btn-outline"}" href="${esc(o.kayit)}" target="_blank" rel="noopener">${L("Kayıt ol", "Register")}</a>` : ""}
      </div>`;

    const takvimeEkle = (baslik, t) => {
      const ertesi = new Date(`${t.bitis}T00:00:00Z`); ertesi.setUTCDate(ertesi.getUTCDate() + 1);
      const q = new URLSearchParams({ action: "TEMPLATE", text: baslik, dates: `${t.baslangic.replace(/-/g, "")}/${ertesi.toISOString().slice(0, 10).replace(/-/g, "")}`, details: L("Rotaract Bölge 2430", "Rotaract District 2430") });
      return `https://calendar.google.com/calendar/render?${q}`;
    };
    if (o.durum !== "aktif" && a.ad) {
      const ad = EN ? a.adEn || a.ad : a.ad;
      const duz = EN ? a.duzenleyenEn || a.duzenleyen : a.duzenleyen;
      document.title = `${ad} · ${L("Rotaract Bölge 2430", "Rotaract District 2430")}`;
      const kilit = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.3"/></svg>';
      const sirIkon = {
        tarih: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
        mekan: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
        konsept: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.9V16h5v-.2c0-.8.4-1.5 1-1.9A6 6 0 0 0 12 3z"/></svg>',
      };
      const nedenIkon = [
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5M4 19h16M8 15l3-4 3 2 5-6"/></svg>',
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="5"/><path d="M8.5 13 7 21l5-3 5 3-1.5-8"/></svg>',
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H20v14H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5V6.5"/></svg>',
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><circle cx="16.5" cy="9.5" r="2.6"/><path d="M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5M14.5 14.6c2.6-.4 5.6.9 6.5 4.4"/></svg>',
      ];
      const ig = instagram ? `<a class="btn btn-light" href="${esc(instagram)}" target="_blank" rel="noopener">${ikon.ig}${L("İpuçları için takip et", "Follow for clues")}</a>` : "";
      sayfa.innerHTML = `
        <section class="org-hero org-hero-bos kf-hero">
          <div class="kf-q" aria-hidden="true"><span>?</span><span>?</span><span>?</span></div>
          <div class="container">
            <p class="org-tur">${esc(tur)}</p>
            <h1>${esc(ad)}</h1>
            <p class="org-slogan">${a.tarih
              ? L(`Ev sahibi <strong>${esc(duz)}</strong>. Takvimler işaretlendi; mekân ve konsept şimdilik bir sır.`, `Hosted by the <strong>${esc(duz)}</strong>. The date is set; venue and concept are still a secret.`)
              : L(`Ev sahibi <strong>${esc(duz)}</strong>. Bir sonraki büyük buluşmamız hazırlanıyor; tarih, mekân ve konsept şimdilik bir sır.`, `Hosted by the <strong>${esc(duz)}</strong>. Our next big gathering is in the making; date, venue and concept are still a secret.`)}</p>
            ${a.tarih ? `<p class="kf-tarih">${sirIkon.tarih}<span>${esc(tarihMetni(a.tarih))}</span></p>` : ""}
            <div class="org-actions">${a.tarih ? `<a class="btn btn-light" href="${esc(takvimeEkle(ad, a.tarih))}" target="_blank" rel="noopener">${sirIkon.tarih}${L("Takvimime ekle", "Add to my calendar")}</a>` : ""}${ig.replace("btn-light", a.tarih ? "btn-ghost-light" : "btn-light")}<a class="btn btn-ghost-light" href="index.html#yakinda">${L("Yaklaşan organizasyonlar", "Upcoming events")}</a></div>
          </div>
        </section>
        <section class="kf-sir"><div class="container">
          <p class="eyebrow">${a.tarih ? L("İlk mühür kırıldı", "The first seal is broken") : L("Henüz açıklanmadı", "Not announced yet")}</p>
          <h2>${L("Zarfın içinde ne var?", "What's inside the envelope?")}</h2>
          <div class="kf-kartlar">
            ${(EN ? a.sirlarEn || a.sirlar : a.sirlar).map(([k, baslik, ipucu, acikMetin], i) => {
              const deger = k === "tarih" && a.tarih ? tarihMetni(a.tarih) : k === "mekan" && a.yer ? a.yer : k === "konsept" && a.konsept ? a.konsept : "";
              return deger ? `
              <article class="kf-kart kf-acik" style="--i:${i}">
                <div class="kf-ust"><span class="kf-ikon">${sirIkon[k] || ""}</span><span class="kf-rozet">${L("Açıklandı", "Revealed")}</span></div>
                <h3>${esc(baslik)}</h3>
                <p class="kf-deger">${esc(deger)}</p>
                <p class="kf-ipucu">${esc(acikMetin || "")}</p>
              </article>` : `
              <article class="kf-kart" style="--i:${i}">
                <div class="kf-ust"><span class="kf-ikon">${sirIkon[k] || ""}</span><span class="kf-kilit" title="${L("Mühürlü", "Sealed")}">${kilit}</span></div>
                <h3>${esc(baslik)}</h3>
                <p class="kf-gizli" aria-label="${L("henüz açıklanmadı", "not announced yet")}"><span aria-hidden="true">${"█".repeat(6 + i * 2)}</span></p>
                <p class="kf-ipucu">${esc(ipucu)}</p>
              </article>`;
            }).join("")}
          </div>
        </div></section>
        <section class="section"><div class="container kf-tanim">
          <div class="kf-tanim-metin">
            <p class="eyebrow">${L("Konferans nedir?", "What is the Conference?")}</p>
            <h2>${L("Dönemin hikâyesini birlikte anlatırız", "We tell the story of the year together")}</h2>
            ${(EN ? a.tanimEn || a.tanim : a.tanim).map((p) => `<p>${esc(p)}</p>`).join("")}
            <p class="kf-ev">${L("Bu yılın ev sahibi:", "This year's host:")} <a href="kulupler.html#${esc(a.kulupId || "")}">${esc(duz)}</a></p>
          </div>
          <div>
            <h3 class="kf-neden-baslik">${L("Neden yapılır?", "Why do we hold it?")}</h3>
            <ul class="kf-nedenler">
              ${(EN ? a.nedenlerEn || a.nedenler : a.nedenler).map(([b, m], i) => `<li><span class="kf-n-ikon">${nedenIkon[i % 4]}</span><div><strong>${esc(b)}</strong><span>${esc(m)}</span></div></li>`).join("")}
            </ul>
          </div>
        </div></section>
        <section class="org-cta"><div class="container org-cta-inner">
          <h2>${L("İlk ipucunu kaçırma", "Don't miss the first clue")}</h2>
          <div class="org-actions">${ig}</div>
        </div></section>`;
      return;
    }

    if (o.durum !== "aktif") {
      document.title = `${tur} · ${L("Rotaract Bölge 2430", "Rotaract District 2430")}`;
      sayfa.innerHTML = `
        <section class="org-hero org-hero-bos"><div class="container">
          <p class="org-tur">${esc(tur)}</p>
          <h1>${L(`${esc(tur)} henüz duyurulmadı`, `The ${esc(tur.toLowerCase())} has not been announced yet`)}</h1>
          <p class="org-slogan">${L("Tarih, yer ve web sitesi açıklandığında bu sayfa kendiliğinden güncellenecek. O zamana kadar bölgenin yaklaşan organizasyonlarına göz atın.",
            "This page will update automatically once the date, venue and website are announced. Meanwhile, see what's coming up in the district.")}</p>
          <div class="org-actions"><a class="btn btn-light" href="index.html#yakinda">${L("Yaklaşan organizasyonlar", "Upcoming events")}</a>
          ${instagram ? `<a class="btn btn-ghost-light" href="${esc(instagram)}" target="_blank" rel="noopener">${ikon.ig}Instagram</a>` : ""}</div>
        </div></section>`;
      return;
    }

    document.title = `${o.ad} · ${L("Rotaract Bölge 2430", "Rotaract District 2430")}`;
    const p = (dizi) => (dizi || []).map((s) => `<p>${esc(s)}</p>`).join("");
    const kalan = o.tarih ? Math.ceil((Date.parse(`${o.tarih.baslangic}T00:00:00+03:00`) - Date.now()) / 864e5) : null;
    const harita = o.yer ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.yer)}` : "";
    const kaynak = new URL(o.site).hostname;
    sayfa.innerHTML = `
      <section class="org-hero"${o.gorsel ? ` style="--org-img:url('${esc(o.gorsel)}')"` : ""}>
        <div class="container org-hero-inner">
          <p class="org-tur">${esc(tur)}${o.altBaslik ? ` · ${esc(o.altBaslik)}` : ""}</p>
          <h1>${esc(o.ad)}</h1>
          ${o.slogan ? `<p class="org-slogan">${esc(o.slogan)}</p>` : ""}
          <p class="org-when">
            ${o.tarih ? `<span><strong>${esc(tarihMetni(o.tarih))}</strong>${kalan > 0 ? ` · ${L(`${kalan} gün kaldı`, `${kalan} days to go`)}` : ""}</span>` : ""}
            ${o.yer ? `<span>${esc(o.yer)}</span>` : ""}
          </p>
          ${butonlar(true)}
        </div>
      </section>

      <div class="container org-grid">
        ${o.amac?.aciklama?.length ? `<section class="org-card org-card-wide">
          <h2>${L("Ne amaçla yapılıyor?", "What is it for?")}</h2>
          ${o.amac.alt ? `<p class="org-lead">${esc(o.amac.alt)}</p>` : ""}
          ${p(o.amac.aciklama)}
          ${o.odaklar?.length ? `<ul class="org-tags">${o.odaklar.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
        </section>` : ""}

        ${o.tema?.alt || o.slogan ? `<section class="org-card">
          <h2>${L("Tema", "Theme")}</h2>
          <p class="org-lead">${esc(o.ad)}${o.slogan ? `: ${esc(o.slogan)}` : ""}</p>
          ${o.tema?.alt ? `<p><em>${esc(o.tema.alt)}</em></p>` : ""}
          ${p(o.tema?.aciklama)}
          ${o.tema?.degerler?.length ? `<ul class="org-tags">${o.tema.degerler.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
        </section>` : ""}

        ${o.duzenleyen || o.kisiler?.length ? `<section class="org-card">
          <h2>${L("Kim düzenliyor?", "Who organises it?")}</h2>
          ${o.duzenleyen ? `<p class="org-lead">${esc(o.duzenleyen)}</p>` : ""}
          ${o.hakkinda?.[0] ? `<p>${esc(o.hakkinda[0])}</p>` : ""}
          ${o.kisiler?.length ? `<ul class="org-people">${o.kisiler.map((k) => `<li><strong>${esc(k.ad)}</strong><span>${esc(k.gorev)}</span></li>`).join("")}</ul>` : ""}
          ${o.ekipSayisi ? `<p class="org-note">${L(`Organizasyon ekibinde ${o.ekipSayisi} kişi var.`, `The organising team has ${o.ekipSayisi} members.`)}</p>` : ""}
        </section>` : ""}

        <section class="org-card">
          <h2>${L("Tarih ve yer", "Date and venue")}</h2>
          <dl class="org-facts">
            ${o.tarih ? `<div><dt>${L("Tarih", "Date")}</dt><dd>${esc(tarihMetni(o.tarih))}</dd></div>` : ""}
            ${o.yer ? `<div><dt>${L("Yer", "Venue")}</dt><dd>${esc(o.yer)}</dd></div>` : ""}
            ${o.eposta ? `<div><dt>${L("E-posta", "Email")}</dt><dd><a href="mailto:${esc(o.eposta)}">${esc(o.eposta)}</a></dd></div>` : ""}
          </dl>
          ${harita ? `<a class="btn btn-outline btn-sm" href="${esc(harita)}" target="_blank" rel="noopener">${L("Haritada aç", "Open in Maps")}</a>` : ""}
        </section>
      </div>

      <section class="org-cta"><div class="container org-cta-inner">
        <h2>${esc(o.ad)}</h2>
        ${butonlar(true)}
      </div></section>

      <p class="container org-source">${L(
        `Bu sayfadaki bilgiler ${esc(kaynak)} adresinden otomatik alınır ve günde 4 kez kontrol edilir.${EN ? "" : ""}`,
        `Details on this page are taken automatically from ${esc(kaynak)} (in Turkish) and checked 4 times a day.`)}
        ${veri.guncelleme ? L(" Son değişiklik: ", " Last change: ") + esc(new Date(veri.guncelleme).toLocaleString(LOC, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" })) + "." : ""}</p>`;
  })();

  /* ---------- Görevliler ---------- */
  const lead = GOREVLILER.find((g) => g.vurgu);
  // İngilizce unvan/açıklama js/data-en.js içinden gelir (unvanEn, aciklamaEn)
  const unvanOf = (g) => (EN && g.unvanEn) || (EN && g.ekip === "grup" ? g.unvan.replace(/(\d+(?:-\d+)?)\. ve (\d+)\. Grup/, "Groups $1 & $2").replace(/^(\d+)\. Grup$/, "Group $1") : g.unvan);
  const person = (g, extra = "") => `
    <li class="member ${extra}">
      <button class="member-btn" data-person="${GOREVLILER.indexOf(g)}" aria-haspopup="dialog" aria-label="${esc(g.ad)}, ${esc(unvanOf(g))}: ${L("ayrıntıları aç", "open details")}">
        <span class="avatar">${g.foto ? `<img src="${esc(portre(g.foto))}" alt="" loading="lazy" width="60" height="80">` : `<span>${esc(initials(g.ad))}</span>`}</span>
        <span class="member-text"><span class="member-name">${esc(g.ad)}</span><span class="role">${esc(unvanOf(g))}</span></span>
      </button>
    </li>`;

  // Görevli kartı: e-posta, kulüp, komite ve görevin ne işe yaradığı
  const gorevAdi = (g) =>
    EN ? (g.ekip === "komite" ? `Assistant DRR for ${unvanOf(g).split(" · ").join(" and ")}`
        : g.ekip === "grup" ? `Assistant DRR for ${unvanOf(g)} clubs` : unvanOf(g))
    : g.ekip === "komite" ? `${g.unvan.split(" · ").join(" ve ")} ${g.unvan.includes(" · ") ? "komitelerinden" : "komitesinden"} sorumlu BRT yardımcısı`
    : g.ekip === "grup" ? `${g.unvan} kulüplerinden sorumlu BRT yardımcısı`
    : g.unvan;
  function openPerson(i) {
    const g = GOREVLILER[i];
    if (!g) return;
    const subject = encodeURIComponent(L("Rotaract Bölge 2430", "Rotaract District 2430"));
    const grupKulupleri = g.ekip === "grup"
      ? KULUPLER.filter((k) => (g.grupNo || []).includes(k.grup)).sort((a, b) => a.ad.localeCompare(b.ad, "tr"))
      : [];
    const aciklama = (EN ? g.aciklamaEn : g.aciklama) || (g.ekip === "grup"
      ? L(`Grubundaki ${grupKulupleri.length} kulübün bölgeyle ilk iletişim noktasıdır. Kulüpleri ziyaret eder, toplantılarına katılır; kulüplerin ihtiyaçlarını ve sorularını bölge ekibine taşır, bölge duyurularını kulüplere ulaştırır.`,
          `The first point of contact between the district and the ${grupKulupleri.length} clubs in this group. Visits the clubs and joins their meetings, brings their needs and questions to the district team, and passes district announcements on to them.`)
      : "");
    const komite = g.ekip === "komite" ? unvanOf(g).split(" · ") : [];
    $("#modalBody").innerHTML = `
      <div class="m-head">
        ${g.foto
          ? `<img class="m-photo" src="${esc(portre(g.foto))}" alt="${esc(g.ad)}" width="108" height="144">`
          : `<div class="club-badge">${esc(initials(g.ad))}</div>`}
        <h3 id="modalTitle">${esc(g.ad)}</h3>
        <p>${esc(gorevAdi(g))} · ${esc(SITE.donem)}</p>
      </div>
      <div class="m-body">
        <div class="m-grid">
          ${g.eposta ? `<div class="m-item wide"><small>${L("E-posta", "Email")}</small><a class="m-mail m-mail-lg" href="mailto:${esc(g.eposta)}?subject=${subject}">${esc(g.eposta)}</a></div>` : ""}
          ${g.kulup ? `<div class="m-item wide"><small>${L("Kulübü", "Club")}</small><strong>${esc(g.kulup)}</strong></div>` : ""}
          ${komite.length ? `<div class="m-item wide"><small>${komite.length > 1 ? L("Komiteleri", "Committees") : L("Komitesi", "Committee")}</small><strong>${komite.map(esc).join(", ")}</strong></div>` : ""}
          ${g.ekip === "grup" ? `<div class="m-item wide"><small>${L("Sorumlu olduğu grup", "Responsible for")}</small><strong>${esc(unvanOf(g))}</strong></div>` : ""}
        </div>
        ${aciklama ? `<h4 class="m-subtitle">${g.ekip === "komite" ? L("Komite ne yapar?", "What does the committee do?") : L("Bu görev ne yapar?", "What does this role do?")}</h4><p class="m-desc">${esc(aciklama)}</p>` : ""}
        ${grupKulupleri.length ? `<h4 class="m-subtitle">${L("Gruptaki kulüpler", "Clubs in this group")}</h4>
          <div class="m-clubs">${grupKulupleri.map((k) => `<button class="m-club" data-club="${esc(k.id)}">${esc(shortName(k.ad))}<span>${esc(ilText(k.il))}</span></button>`).join("")}</div>` : ""}
        ${g.eposta ? `<div class="m-actions"><a class="btn btn-primary btn-sm" href="mailto:${esc(g.eposta)}?subject=${subject}">${L("E-posta gönder", "Send email")}</a></div>` : ""}
      </div>`;
    showModal();
  }
  modal.addEventListener("click", (e) => { const c = e.target.closest(".m-club"); if (c) openClub(c.dataset.club); });
  if ($("#team")) $("#team").addEventListener("click", (e) => { const b = e.target.closest("[data-person]"); if (b) openPerson(+b.dataset.person); });
  const block = (title, sub, items) => `
    <div class="team-block">
      <div class="team-block-head"><h3>${title}</h3><p>${sub}</p></div>
      <ul class="team-list">${items.map((g) => person(g)).join("")}</ul>
    </div>`;
  if ($("#team")) $("#team").innerHTML = `
    ${lead ? `<ul class="team-lead">${person(lead, "lead")}</ul>` : ""}
    ${block(L("Bölge yönetimi", "District leadership"), L("Sekreterya ve saymanlık", "Secretariat and treasury"), GOREVLILER.filter((g) => g.ekip === "yonetim" && !g.vurgu))}
    ${block(L("Komite sorumluları", "Committee chairs"), L("BRT yardımcıları, komite bazında", "Assistant DRRs, by committee"), GOREVLILER.filter((g) => g.ekip === "komite"))}
    ${block(L("Grup sorumluları", "Group coordinators"), L("Kulüplerin ilk iletişim noktası olan BRT yardımcıları", "Assistant DRRs who are each club's first point of contact"), GOREVLILER.filter((g) => g.ekip === "grup"))}`;
})();
