# @puzzle — Kapsamlı Yol Haritası ve Araştırma Planı

*Sürüm 2.1 · 10 Aralık 2026 · Durum: onaylandı, araştırma başladı*

---

## Alınan kararlar (10 Aralık 2026)

| Konu | Karar |
|---|---|
| Repo | `puzzles-claude/puzzle`. Araştırma çıktıları `research/` altında, platform testleri `probes/` altında. |
| Ağ | Araştırma için ortam "Unrestricted" yapıldı. |
| Oyun dili | İngilizce. Bilgi tabanı da İngilizce yazılıyor çünkü doğrudan skill'e dönüşecek. Özet raporlar Türkçe. |
| Explore | Rakip/örnek kıyaslaması yapılmıyor. Hedef, artifact platformunun ve bulmaca tasarımının **maksimum sınırlarını** bulmak. Explore yalnızca mekanik olarak ("Make your own", profil, keşfedilme) incelenir. |
| Çalıştırma | Çok ajanlı Workflow. İki paralel hat var: (1) web araştırması, (2) platform laboratuvarı. Ardından sentez ve skill damıtma gelir. |
| Template katmanları | Üçü birden (Oyna / Uyarla / Üret), ağırlık "Uyarla"da. Kullanıcı itiraz etmedi, varsayılan bu. |

Not: Aşağıdaki klasör adları (`bilgi/...`) uygulamada İngilizce `research/...` olarak kullanılıyor.

---

## 0. Bu sürümde ne değişti?

İlk plan varsayımlara dayanıyordu. Bu sürüm, planı yazmadan önce yapılan kısa bir keşfe dayanıyor. O keşfin bulguları planın yönünü değiştirdi.

### 0.1 Claude Explore: doğrulanan ve doğrulanamayan şeyler
Kaynak: Web aramasının özetleri. Haber sitelerinin kendisi bu ortamın ağ ayarları yüzünden açılamadı (bkz. 0.4).

| Bulgu | Güven | Plana etkisi |
|---|---|---|
| Claude Explore 9 Aralık 2026'da beta olarak açıldı (web + masaüstü). | Yüksek (birden çok haber) | Zamanlama: erken giren avantajlı olur. |
| İki yüzü var: şirket içi Explore (Team/Enterprise) ve herkese açık galeri (`claude.ai/explore`). | Yüksek | İki ayrı pazar var: tüketici ve iş yeri. |
| Açık galeri başlangıçta Anthropic'in seçtiği içeriklerle dolu. Bunlar Anthropic çalışanlarından ve **davet edilen içerik üreticilerinden** geliyor. | Orta-yüksek | Açık galeriye girmek davete bağlı olabilir. Strateji "davet edilecek kalitede portföy" üzerine kurulmalı. |
| "Make your own" butonu, eserin özel bir kopyasını oluşturuyor. Kullanıcı sonra Claude'a neyi değiştireceğini söylüyor. **Açık galeriden alınan kopyalar kaydedilmiş veriyi içermiyor.** | Yüksek | **"Template"ın platformdaki karşılığı bu.** Şablonlar, başka birinin Claude'u tarafından kolayca değiştirilecek şekilde tasarlanmalı. |
| Kullanıcı adı alma ve profil yayınlama var. Hangi planda olduğu belirsiz. | Düşük | Faz 0'da `@puzzle` hesabının durumu netleşmeli. |
| Anthropic, paylaşılan eserlerin ne yaptığını doğrulamadığını belirtiyor. | Yüksek | Güven sinyali bir farklılaştırıcı olabilir: şeffaf "bu oyun neye erişir" notu. |

### 0.2 Platformun teknik yetenekleri (araçlarla bizzat doğrulandı)
Runtime contract sürümü **0.2.109**. Bir sayfanın kullanabileceği yetenekler (capabilities):

| Yetenek | Puzzle'da kullanımı |
|---|---|
| `artifact` | Sayfanın kendi kalıcı durumu: kayıtlı oyun, ilerleme. |
| `db` | Sayfa dışında saklanan veri: ortak satırlar, kişiye özel durum, Claude'un okuyabildiği veri. **Skor tablosu, günlük seri, bulmaca arşivi** buradan yapılır. |
| `user` | Bakan kişinin kimliği: skor tablosunda isim gösterme. |
| `room` | **O anda sayfayı açık tutan herkes.** Gerçek zamanlı **çok oyunculu / ortak çözme** bulmacaları mümkün. |
| `sample` | **Sayfanın içinden Claude'a soru sormak** (görsel dahil). AI ipucu, AI üretimli bulmaca, AI rakip, açıklamalı çözüm. |
| `tts` | Metni Claude sesiyle okutmak: sesli bulmaca, erişilebilirlik, çocuk oyunları. |
| `dictation` | Konuşmayı metne çevirmek: sesle cevap verilen kelime oyunları. |
| `downloads` | Dosya indirme: yazdırılabilir bulmaca PDF'i, sonuç kartı. |
| `assets` | Görsel, font, ses yüklemek. |
| `comments` | Sayfanın kendi yorum arayüzü. |
| `ui: {claims:"all"}` | Platformun Share/Comment satırını kaldırıyor. **Oyunlar için önerilen ayar.** |
| `desktop` | Eseri masaüstü uygulaması olarak kurmak. |
| `mcp`, `files` | Kullanıcının bağlayıcıları ve proje dosyaları. Puzzle için düşük öncelik. |

**Sayfa kuralları (pages guide):**
- Sayfa tek bir HTML dosyası, en fazla 16 MiB. Çok dosyalı yayın da mümkün.
- Script yalnızca belirli CDN'lerden yüklenebiliyor: cdnjs, jsdelivr, unpkg, tailwind, jquery, plotly.
- **Uzaktan görsel yüklenmiyor.** Görseller `data:`/`blob:` ya da eserin kendi dosyaları olmalı.
- **Başka sunuculara `fetch` yasak.**
- `alert`, `confirm`, `prompt` çalışmıyor. **Ses yalnızca bir tıklamadan sonra başlayabiliyor.** Panoya kopyalama yalnızca tıklamadan.
- `localStorage` güvenilir değil. Kalıcı olması gereken durum için yetenek kullanılmalı.
- URL'de yalnızca düz `#isim` hash'i çalışıyor. Bu, "günlük bulmaca #2026-12-10" gibi linkleri etkiler.
- **`<meta name="claude:search">` etiketi:** 2-4 cümlelik arama açıklaması. **Explore'da bulunabilirlik için kritik olabilir.**
- **Küçük resim (thumbnail):** dosyadan yayınlanan sayfa kendi 1200×630 kapağını belirleyebilir. Belirlemezse ekran görüntüsü kullanılır. **db kullanan sayfaların otomatik resmi olmuyor**, bu yüzden kendi kapağımızı vermek şart.
- Org dışı paylaşım için dosyalar inceleniyor. AVIF/HEIC/M4A gibi formatlar ve yüzlerce `data:` URI bu incelemeyi bozar.
- Tasarım rehberi oyunlar için şunu söylüyor: *"Oyunlar resimli posterler gibi olmalı: atmosfer, ışık, detay; karakterli sprite'lar, tasarlanmış bir kasa içinde."* Kod bütçesi yaklaşık 450 satır.

### 0.3 "Type" mekanizması: en büyük stratejik soru
Platformdaki çekirdek tipler (Slides, Docs, Sheets, Design, Whiteboard, Data, Design System) aynı yapıda:
- Tipin kendisi: `index.html` (motor), `SKILL.md` (Claude'a talimat) ve `reference/*.md` dosyaları.
- Her eserin içeriği ayrı dosyalarda duruyor (ör. `project/deck.json`).
- Araç açıklamaları tiplerin "**publisher**"larının yazdığını söylüyor. Yani üçüncü tarafların tip yayınlaması mümkün görünüyor. **Doğrulanmadı.**

**Hipotez:** Bir "Puzzle Engine" tipi. Motor ve Claude talimatları bizim olur, kullanıcı ya da onun Claude'u yalnızca bulmaca verisini yazar. Bu, "template" fikrinin en güçlü hali olabilir. Faz 0'da ilk iş bunu doğrulamak.

### 0.4 Altyapı engelleri
- **Ağ kısıtlı.** Bu ortam "Limited" ağda çalışıyor ve izinli ek alan adı yok. TechCrunch gibi haber sitelerini okuma denemesi DNS hatasıyla başarısız oldu. **8-10 saatlik araştırmada ajanlar yalnızca arama özetlerini görür, sayfaları okuyamaz.** Bu kabul edilemez. Çözümü Bölüm 10'da.
- **Dosyalar kalıcı değil.** Konteyner geçici ve henüz bağlı bir repo yok. Araştırmanın çıktıları bir GitHub reposuna gitmeli.
- **Explore'u göremiyorum.** `claude.ai/explore` giriş gerektiriyor ve bu oturumda tarayıcı yok. Rakip analizi için senin ekran görüntülerine ya da linklerine ihtiyacım olacak.

---

## 1. Vizyon ve başarı ölçütleri

**Kuzey yıldızı:** Explore'da "puzzle" denince ilk akla gelen üretici olmak. İnsanların hem oynadığı hem de "Make your own" ile kendine uyarladığı şablonları yayınlamak.

**Neden kazanabiliriz?**
1. Puzzle, Explore'un iki pazarına da uyuyor. Tüketiciler günlük bulmaca oynar. İş yerleri ekip oyunu, onboarding ve eğitim için remix eder.
2. Platforma özgü yetenekler (`sample`, `room`, `db`) web'deki sıradan bulmaca sitelerinde olmayan deneyimleri mümkün kılıyor: AI ipucu, canlı ortak çözme, ekip skor tablosu.
3. "Make your own" mekaniği bir şablonun yayılmasını doğrudan ödüllendiriyor.

**Ölçütler (platform gösterdiği ölçüde; hangilerini gösterdiği Faz 0'da netleşecek):**

| Seviye | Ölçüt |
|---|---|
| Kalite | Her şablon kalite listesinin %100'ünden geçer: mobil, erişilebilirlik, hatasızlık, çözülebilirlik. |
| Benimsenme | Görüntülenme, "Make your own" sayısı, yorumlar. |
| Remix başarısı | Sıradan bir kullanıcının Claude'a tek cümle yazarak şablonu kendine uyarlayabilmesi. Bunu test protokolüyle ölçeceğiz. |
| Görünürlük | Açık galeride yer almak / davet edilmek, öne çıkarılmak. |
| Üretim hızı | Yeni bir şablonun fikirden yayına süresi. Hedef: hat kurulduktan sonra 1 oturum. |

---

## 2. Çalışma alanları (workstreams)

Toplam 12 alan var. Her biri için araştırma soruları, yöntem, çıktı ve "bitti" ölçütü aşağıda.

### A. Platform ve Explore istihbaratı (her şeyin temeli)
**Sorular**
1. Üçüncü taraflar tip yayınlayabiliyor mu? Bir tipin anatomisi tam olarak ne? (Core tiplerin tüm dosyalarını `describe_type` ile okuyacağım.)
2. Her yetenek pratikte nasıl davranıyor?
   - `db`: kota, gecikme, yetkiler, açık galeriden gelen kopyada ne oluyor?
   - `room`: kaç kişi, gecikme, mesaj boyutu.
   - `sample`: gecikme, maliyet kimin, oran sınırları, oyuncu giriş yapmamışsa ne oluyor?
   - `tts`, `dictation`: dil desteği, Türkçe dahil.
3. Giriş yapmamış (public link) ziyaretçi neyi kullanabiliyor? Örneğin `db`, `sample`, `room` çalışıyor mu? **Bu, tüketici oyunları için hayati.**
4. Explore'da sıralama, kategori ve arama nasıl çalışıyor? `claude:search` meta etiketi ve thumbnail'ın etkisi ne?
5. "Make your own" kopyasında ne korunuyor, ne düşüyor? Remixleyen Claude neleri okuyor?
6. `@puzzle` handle'ı ve profil nasıl çalışıyor? Açık galeriye davet süreci ne?
7. Mobil (iOS/Android Claude uygulaması) ve masaüstü uygulamasında oyun davranışı: dokunma, güvenli alan, performans.

**Yöntem**
- Tüm rehberleri ve yetenek dokümanlarını okumak.
- Her yetenek için **özel (private) mini prob artifact'leri** yayınlamak, `artifact-emulator` skill'i ile görüntü ve konsol testi yapmak.
- Sen de bazı şeyleri telefonda ve giriş yapmamış tarayıcıda deneyeceksin. Bunlara "insan-test görevi" diyorum.

**Çıktı:** `bilgi/platform.md` (yetenek matrisi + sınırlar + kesin "yap/yapma" listesi) ve `prob/` klasöründe test artifact'leri.

**Bitti ölçütü:** Her yetenek için "çalışıyor / çalışmıyor / koşullu" kararı, kanıtıyla birlikte.

### B. Artifact mühendisliği
**Sorular**
- Tek dosya mı, çok dosya mı? Kütüphane mi, saf JS mi? Canvas, SVG, DOM ya da WebGL hangi bulmaca türüne uygun?
- CSP içinde hangi kütüphaneler değerli (cdnjs pinli sürümler)? Fizik (ör. matter.js), animasyon, ses?
- Durum makinesi, geri al/yinele, deterministik seed'li rastgelelik, kayıt sürümleme (eski kayıtlar yeni sürümde açılmalı).
- Dokunma ve sürükleme hareketleri, klavye kontrolü, 60fps, düşük güçlü telefonlar.
- Web Audio ile prosedürel ses (dosya yok, CSP sorunu yok).
- Karanlık/aydınlık tema (`data-theme`), `prefers-reduced-motion`, 360 px genişlik.

**Kaynaklar:** MDN, web.dev, HTML5 oyun geliştirme yazıları, açık kaynak bulmaca motorlarının kodu (ör. Simon Tatham's Portable Puzzle Collection: MIT lisanslı, algoritmalar için altın madeni), js13kGames gibi küçük oyun yarışmalarının teknikleri.

**Çıktı:** `bilgi/teknik-rehber.md` ve `core/` çekirdek kütüphane taslağı.

### C. Bulmaca üretme, çözme ve zorluk algoritmaları
Tür başına şu soruları cevaplayacağız:
- Üretici nasıl çalışır?
- **Tek çözüm** nasıl garanti edilir?
- Çözücü nasıl yazılır?
- **Zorluk nasıl puanlanır?** Gereken insan tekniklerine göre, kaba kuvvetle değil.
- Seed'li günlük bulmaca nasıl üretilir?

**Kapsanacak aileler:** Latin kare ailesi (sudoku ve varyantları, kakuro, KenKen tarzı aritmetik ızgaralar), nonogram, ada/duvar mantık bulmacaları (nurikabe, slitherlink, akari, hitori ve benzeri Japon mantık türleri), akış/bağlantı, kaydırmalı ve sıralı yapbozlar, tangram/poliomino, labirent, kelime ızgaraları, kelime tahmini, gruplama, mastermind tarzı çıkarım, mantık ızgarası (zebra), fizik/eğlence.

**Kaynaklar:** Tatham'ın kaynak kodu, akademik çalışmalar (NP-tamlık, zorluk ölçümü), Sudoku/nonogram çözücü literatürü, Nikoli'nin tür tarifleri.

**Çıktı:** Tür başına bir dosya, `bilgi/algoritmalar/<tür>.md`: algoritma, sözde kod, tuzaklar, karmaşıklık, JS uygulama notu.

### D. Oyun hissi: UX, görsel kimlik, ses, erişilebilirlik
- **Juice:** geri bildirim katmanları, mikro-animasyon, kazanma anı, hata hissi (cezalandırmayan).
- **Onboarding:** metinsiz öğretim, ilk 30 saniye, ilk seviyenin "öğreten" tasarımı.
- **Görsel dil:** @puzzle'ın tanınır kimliği. Palet, tipografi (Google Fonts), ikonografi, "tasarlanmış kasa" konsepti. Tasarım rehberinin yasak listesine uyum.
- **Ses:** prosedürel ses paleti, sessiz mod.
- **Erişilebilirlik:** renk körlüğü (renge ek olarak şekil ve desen), ekran okuyucu, klavye ile tam oynanabilirlik, büyük dokunma hedefleri (44 px).
- **Paylaşılabilir sonuç:** spoiler içermeyen sonuç metni, Copy butonu (Web Share yasak).

**Çıktı:** `bilgi/tasarim-sistemi.md`. İsteğe bağlı olarak platformdaki **Design System tipiyle @puzzle tasarım sistemi** artifact'i.

### E. Ürün ve pazar araştırması
**Sorular**
1. Hangi bulmaca türleri en çok oynanıyor ve hangileri büyüyor?
   - Mobil puzzle kategorisi (indirme ve gelir trendleri).
   - Web tabanlı günlük bulmacalar ve gazete bulmaca bölümleri.
   - Reddit toplulukları, itch.io, Steam puzzle etiketi.
2. **Oturum uzunluğu ve bağlılık:** günlük tek bulmaca mı, sonsuz mod mu, seviye haritası mı?
3. **Kitle segmentleri:** kısa mola oyuncusu, derin mantıkçı, kelime sever, çocuk/eğitim, ekip/iş yeri, yaşlılar/zihin sağlığı.
4. **İş yeri pazarı:** ekip oyunları, onboarding kaçış odaları, eğitim quiz'leri, "Cuma bulmacası". Explore'un iç sürümü Team/Enterprise odaklı olduğu için bu pazar büyük bir fırsat olabilir.
5. **Eğitim pazarı:** öğretmenlerin kendi içeriğiyle remix edeceği kelime ve matematik bulmacaları.
6. **Dil:** İngilizce dışı kelime oyunlarındaki boşluk (Türkçe dahil).

**Kaynaklar:** Mağaza listeleri ve kategori analizleri, sektör raporları (Newzoo, Sensor Tower, data.ai blogları), oyun tasarımı ve analitik yazıları, Reddit/HN tartışmaları, Google Trends.

**Çıktı:** `bilgi/pazar-raporu.md` ve **Fırsat Matrisi** (Bölüm 5).

### F. Bulmaca tasarım teorisi
- İyi bir bulmacayı iyi yapan ne? Adillik, "aha" anı, kırmızı ringa balığı, tek çözüm, ilerleyen kurallar.
- Zorluk eğrisi ve akış (flow) teorisi.
- Bulmaca tasarımcılarının yazıları ve konuşmaları (GDC arşivi, tasarımcı blogları, Nikoli felsefesi, puzzle hunt topluluğu).
- Seviye tasarımı: elle mi, prosedürel mi, hibrit mi?
- **AI ile bulmaca tasarımı:** Claude'un (`sample`) iyi ürettiği ve kötü ürettiği bulmaca türleri. LLM'ler kelime ve bilmece üretiminde güçlü, tek çözümlü mantık ızgaralarında zayıf. Bu, prob testleriyle ölçülecek.

**Çıktı:** `bilgi/tasarim-ilkeleri.md` ve bir **"bulmaca eleştirmeni" kontrol listesi**.

### G. Template ve remix stratejisi
Bu alan @puzzle'ı farklılaştıracak.

**Üç şablon katmanı:**
1. **Oyna:** bitmiş, cilalı bir oyun.
2. **Uyarla:** "Make your own" ile kopyalanır, remixleyenin Claude'u tek cümlelik bir istekle içeriği değiştirir. Örnekler: "kelimeleri şirketimizin ürünleriyle değiştir", "temayı Noel yap", "zorluğu çocuklara göre ayarla".
3. **Üret:** şablonun içinde bir "bulmaca editörü" var. Kullanıcı bulmacasını kendisi yapar ve arkadaşına gönderir. İsteğe bağlı olarak `sample` ile Claude üretir.

**Remix'e uygun mimari ("Claude-okunur" kod):**
- Dosyanın en üstünde bir **"REMIX REHBERİ" yorum bloğu**. Remixleyen Claude'un okuyacağı, değiştirilebilir noktaları sayan kısa bir talimat.
- Tüm içerik ve ayarlar tek bir `CONFIG` / `CONTENT` nesnesinde. Motor kodu ayrı ve "dokunma" diye işaretli.
- Tema değişkenleri tek yerde (CSS custom properties).
- Doğrulayıcı (validator): remix sonrası içerik bozuksa oyun anlaşılır bir hata gösterir, sessizce çökmez.
- Kaydedilmiş veri kopyaya geçmiyor. Bu yüzden şablon boş `db` ile de güzel açılmalı (empty state).

**Tip (type) yolu:** A'da doğrulanırsa en güçlü yol bu. "Puzzle Engine" tipleri yayınlarız, Claude içeriği tipin SKILL.md'sine göre yazar.

**Test protokolü:** Her şablon için 5 standart remix isteği, temiz bir Claude oturumunda (bizim skill'imiz olmadan) denenir. Başarı oranı ölçülür.

**Çıktı:** `bilgi/remix-stratejisi.md`, remix rehberi şablon metni ve remix test seti.

### H. Platforma özgü farklılaştırıcılar ("sadece Claude'da olur")
Araştırılacak ve prototiplenecek fikir havuzu:

| Fikir | Yetenek |
|---|---|
| AI ipucu ustası: çözümü söylemeden kademeli ipucu. Mantık türlerinde ipucu çözücüden gelir, Claude yalnızca açıklamayı yazar. | `sample` |
| AI ile kişiselleştirilmiş bulmaca: "bana kedi temalı, orta zorlukta bir kelime avı yap". | `sample` |
| Canlı ortak çözme: ekip aynı ızgarayı birlikte çözer ve imleçleri görür. | `room` |
| Ekip ligi: şirket içi günlük skor tablosu, seri. | `db` + `user` |
| Bulmaca arşivi + topluluk bulmacaları: kullanıcıların ürettiği bulmacalar ortak veritabanında. | `db` |
| Sesli bilmece ve dikte ile cevap. | `tts` + `dictation` |
| Kendi fotoğrafından yapboz: yüklenen görsel kalıcı olur. | `assets` |
| Yazdırılabilir bulmaca kitapçığı. | `downloads` |
| Kaçış odası / gizem çözme: Claude oyun yöneticisi (game master) olur. | `sample` |

Her fikir için şu sorulara cevap arayacağız: teknik olarak çalışıyor mu (A'nın probları), giriş yapmamış oyuncuda ne oluyor, maliyet ve gecikme, kötüye kullanım riski.

### I. Hukuk, fikri mülkiyet ve güvenlik
- **Klon yok:** belirli bir oyunun adı, karakterleri, görselleri, seviyeleri veya görünüşü kopyalanmaz. Tür ve mekanikler serbest.
- **Ticari markası olan bulmaca adları:** Hangi bulmaca adları marka olarak tescilli (ör. bazı Nikoli türleri, bilinen ticari oyunlar)? Hangi adlar jenerik? Türler için güvenli adlandırma rehberi.
- **Kelime listesi lisansları:** İngilizce ve Türkçe sözlük ya da kelime listelerinin lisansları. Kelime oyunları için kritik.
- **Font ve kütüphane lisansları:** Google Fonts ve CDN kütüphaneleri.
- **İçerik güvenliği:** `sample` ile üretilen içerik ve kullanıcıların ürettiği bulmacalar (`db`) için moderasyon. Skor tablosunda isim gösterme ve gizlilik.
- **Şeffaflık notu:** Her oyunda "bu oyun neye erişir" bilgisi.

**Çıktı:** `bilgi/hukuk-ve-guvenlik.md`. Bu bir hukuki danışmanlık değil, risk haritasıdır.

### J. Marka, keşfedilme ve büyüme
- **Marka:** @puzzle kimliği, seri isimlendirme (ör. "Daily", "Logic", "Words", "Team"), tutarlı kapak görseli dili.
- **Explore SEO'su:** başlık formülü, `claude:search` açıklama formülü, thumbnail tasarım şablonu (1200×630, açık ve koyu sürüm).
- **Explore dışında dağıtım:** public link'in X, Reddit, LinkedIn ve Discord'da paylaşılması, günlük bulmaca paylaşım döngüsü.
- **Açık galeriye davet:** Anthropic'in seçtiği eserlerin ortak özellikleri neler? Davet için hangi portföy gerekiyor?
- **Yayın takvimi ve topluluk:** yorumlara yanıt, haftalık yeni bulmaca, sezonluk temalar.

**Çıktı:** `bilgi/marka-ve-buyume.md`. Rakip analizi senin göndereceğin Explore ekran görüntüleriyle yapılacak.

### K. Üretim hattı ve kalite güvencesi
- **`puzzle-artifact` skill'i**, yapısı Bölüm 4'te.
- **Çekirdek kütüphane (`core/`):** grid motoru, girdi katmanı, undo/redo, kayıt adaptörü (artifact/db/localStorage geri dönüşlü), ses, konfeti, paylaşım kartı, tema, remix doğrulayıcı.
- **Otomatik testler (Playwright):**
  - 360/720/1240 px ekran görüntüleri, açık ve koyu tema.
  - Konsol hatası taraması.
  - Çözücüyle "her bulmaca çözülebilir ve tek çözümlü" testi.
  - Erişilebilirlik taraması (axe-core).
  - Performans ölçümü.
- **İnsan oyun testi protokolü:** Senin ve gerekirse arkadaşlarının oynayıp puanladığı kısa bir form.
- **Sürümleme:** eski kayıtların yeni sürümde açılması, değişiklik günlüğü.

### L. Bilgi yönetimi
Araştırma çıktısı tek seferlik bir rapor olmayacak, **yaşayan bir bilgi tabanı** olacak:

```
puzzle-lab/                 (GitHub reposu)
├── YOL-HARITASI.md
├── bilgi/                  araştırma bulguları (kaynaklı)
│   ├── platform.md
│   ├── teknik-rehber.md
│   ├── algoritmalar/<tür>.md
│   ├── tasarim-sistemi.md
│   ├── tasarim-ilkeleri.md
│   ├── pazar-raporu.md
│   ├── firsat-matrisi.md
│   ├── remix-stratejisi.md
│   ├── hukuk-ve-guvenlik.md
│   └── marka-ve-buyume.md
├── .claude/skills/puzzle-artifact/   repo açıldığında otomatik yüklenen skill
├── core/                   ortak oyun kütüphanesi
├── prob/                   platform test artifact'leri
├── sablonlar/<oyun>/       yayınlanan oyunlar
├── testler/                Playwright + çözücü testleri
└── kayit/KARARLAR.md       alınan kararlar ve gerekçeleri
```

**Kaynak kuralı:** Her iddianın yanında kaynak ve güven seviyesi (yüksek/orta/düşük) olacak. Ajanların arama özetinden çıkardığı ama sayfasını okumadığı bilgi "doğrulanmadı" diye işaretlenecek.

---

## 3. Araştırma operasyonu (8-10 saat)

### 3.1 Dalga planı

| Dalga | Süre | Ne olur | Paralellik |
|---|---|---|---|
| **0. Hazırlık** | ~30 dk | Repo, ağ ayarı, klasör yapısı, ajan brifleri, kaynak ve çıktı şablonları | Ben |
| **1. Platform probları** | ~1,5 sa | A alanı: rehberler, tip anatomisi, her yetenek için prob artifact'i ve emülatör testi | 2-3 ajan + ben |
| **2. Derin araştırma** | ~3-4 sa | B, C, D, E, F, I, J alanları paralel. C tür ailelerine bölünür. | 6-8 ajan |
| **3. Doğrulama ve sentez** | ~1,5 sa | Çelişen bulgular için karşıt doğrulama ajanları, fırsat matrisi puanlaması, G ve H stratejisi | 3-4 ajan + ben |
| **4. Damıtma** | ~2 sa | Bilgiyi `puzzle-artifact` skill'ine, `core/` taslağına ve kalite listesine dönüştürmek. Skill'i 2 kanıt prototipiyle test etmek (bir mantık, bir kelime bulmacası). | 2-3 ajan + ben |
| **5. Rapor** | ~30 dk | Yönetici özeti, ilk 10 şablon önerisi, açık sorular, senin kararın gereken noktalar | Ben |

**Kontrol noktaları:** Dalga 1'in ve Dalga 3'ün sonunda kısa ara raporlar. Uzaktaysan bildirim gönderebilirim. Sen istersen yön değiştirirsin, istemezsen devam ederim.

### 3.2 Ajan kalite kuralları
- Her ajan dar ve net bir brif alır: sorular, kaynak türleri, çıktı şablonu, "bitti" ölçütü.
- Çıktılar doğrudan repoya dosya olarak yazılır. Sohbette özet kalır, ayrıntı dosyada.
- **Karşıt doğrulama:** Kritik iddialar (pazar rakamları, platform davranışı, lisanslar) bulguyu bilmeyen ikinci bir ajan tarafından bağımsız kontrol edilir.
- Platform davranışına dair her iddia bir prob artifact'iyle kanıtlanır. "Dokümanda yazıyor" tek başına yetmez.
- Uydurma yok: bulunamayan bilgi "bulunamadı" diye yazılır.

### 3.3 Çalıştırma biçimi
Bu ölçekte en verimli yol **Workflow aracı**: belirleyici (deterministic) bir betikle yöneten çoklu ajan orkestrasyonu. Ama bu araç **senin açık onayını** gerektiriyor. Başlarken "workflow kullan" demen yeterli. Varsayılan boyut kuralı yaklaşık 10 ajan. 8-10 saatlik bir iş için bu sınırı yükseltmek istersen `/config` içindeki "Dynamic workflow size" ayarından yapabilirsin. Workflow istemezsen dalgaları tek tek Agent çağrılarıyla da yürütebilirim. O daha yavaş ama daha kontrollü.

**Maliyet notu:** 8-10 saatlik çok ajanlı bir araştırma ciddi kullanım harcar. Dalga planı, işi gerektiği kadar paralelleştirecek şekilde tasarlandı.

---

## 4. Kendimi donatma: skill mimarisi

Araştırmanın asıl ürünü bu. Bilgi raporlarda kalırsa işe yaramaz, her oyun üretiminde otomatik kullanılmalı.

```
.claude/skills/puzzle-artifact/
├── SKILL.md                 üretim akışı: fikir → tasarım → kod → test → yayın
├── reference/
│   ├── platform.md          yetenekler, CSP, yap/yapma
│   ├── genres/<tür>.md      tür başına: kurallar, algoritma, UX kalıpları, tuzaklar
│   ├── design-system.md     @puzzle görsel dili
│   ├── game-feel.md         juice, ses, onboarding
│   ├── remix.md             remix rehberi bloğu, CONFIG düzeni
│   ├── capabilities/        db, room, sample, tts kod kalıpları
│   └── qa-checklist.md      yayın öncesi kalite listesi
├── core/                    kopyalanacak çekirdek JS/CSS parçaları
└── scripts/                 üretici/çözücüler, test koşucusu, thumbnail üretici
```

- `skill-creator` skill'iyle oluşturulacak ve **eval**'lerle ölçülecek. Örnek eval: "bir nonogram şablonu yap" isteğinin kalite listesine göre puanlanması, skill'li ve skill'siz karşılaştırması.
- İkinci, küçük bir skill: **`puzzle-critic`**. Bitmiş bir oyunu tasarım ilkeleri ve kalite listesine göre acımasızca eleştiren gözden geçirme akışı.
- Skill'ler repoda durduğu için repo bağlı her oturumda otomatik yüklenir. İstersen claude.ai'ye de yüklenebilir.

---

## 5. Fırsat matrisi (puanlama modeli)

Her bulmaca türü ya da konsepti 1-5 arası puanlanır. Ağırlıklar araştırmadan sonra seninle birlikte netleşecek.

| Kriter | Ağırlık (öneri) | Soru |
|---|---|---|
| Talep | 20% | İnsanlar bunu ne kadar oynuyor, trend ne yönde? |
| Remix değeri | 20% | Biri bunu kendi içeriğiyle uyarlamak ister mi? (iş yeri, eğitim, hediye) |
| Platform avantajı | 15% | `sample`/`room`/`db` bunu belirgin şekilde daha iyi yapıyor mu? |
| Rekabet boşluğu | 15% | Explore'da ve web'de iyi bir örneği var mı? |
| Tekrar oynanabilirlik | 10% | Günlük veya prosedürel içerik üretilebiliyor mu? |
| Üretim maliyeti | 10% | Algoritma ve sanat zorluğu (ters puan) |
| Hukuki risk | 10% | Klon ve marka riski (ters puan) |

---

## 6. Araştırma öncesi hipotezler

Bunlar test edilecek tahminler, karar değil:
1. **İş yeri remix şablonları** (ekip bulmacası, onboarding kaçış odası, şirket içi kelime oyunu) Explore'un mevcut kitlesinde en yüksek "Make your own" oranını alır.
2. **Günlük mantık bulmacaları** (seed'li, `db` serisi ve skor tablosu ile) en yüksek tekrar ziyareti getirir.
3. **AI-yerli bulmacalar** (Claude'un oyun yöneticisi olduğu gizem/kaçış odaları, kişiselleştirilmiş bulmaca üretimi) en güçlü farklılaştırıcıdır ve davet şansını artırır.
4. **Canlı ortak çözme** (`room`) başka hiçbir galeride olmayan bir "vay" anı yaratır.
5. Mantık ızgaralarında Claude'a bulmaca **ürettirmek** güvenilmez. Üretim algoritmayla yapılmalı, Claude yalnızca tema, metin ve ipucu açıklaması yazmalı.

---

## 7. Şablon "bitti" tanımı (yayın kalite çıtası)

Bir şablon şu listenin tamamından geçmeden yayınlanmaz:
- [ ] 360 px'te taşma yok, 44 px dokunma hedefleri var, klavye ile tam oynanabiliyor.
- [ ] Açık, koyu ve tema belirtilmemiş durumların üçü de iyi görünüyor.
- [ ] Konsol hatası yok, kütüphaneler pinli sürümde.
- [ ] Her bulmaca çözücüyle doğrulanmış: çözülebilir ve (gereken türlerde) tek çözümlü.
- [ ] İlk 30 saniyede metinsiz öğrenilebiliyor.
- [ ] Undo, yeniden başlat, ipucu, kazanma anı ve paylaşılabilir sonuç var.
- [ ] Kayıt eski sürümlerden yükleniyor. `db` boşken de güzel açılıyor.
- [ ] REMIX REHBERİ bloğu ve tek CONFIG nesnesi var. 5 remix testinden en az 4'ü geçiyor.
- [ ] `claude:search` meta etiketi, açık ve koyu thumbnail, şeffaflık notu var.
- [ ] `ui: {claims:"all"}` ve `prefers-reduced-motion` uygulanmış.
- [ ] Klon/marka kontrolünden geçmiş.
- [ ] İnsan oyun testi ortalaması ≥ 4/5.

---

## 8. Araştırma sonrası takvim (öneri)

| Dönem | Hedef |
|---|---|
| Hafta 1 | Fırsat matrisinin ilk 3 konseptinden pilotlar → oyun testi → skill güncellemesi |
| Hafta 2-3 | İlk 10 şablon: 4 günlük/mantık, 3 kelime, 2 iş yeri/ekip, 1 AI-yerli amiral gemisi |
| Hafta 4 | Açık galeriye davet başvurusu ya da iletişimi için portföy sayfası (@puzzle vitrini) |
| Sonrası | Haftalık 1-2 şablon, aylık sezonluk tema, yorum ve ölçüt döngüsü |

---

## 9. Riskler

| Risk | Etki | Önlem |
|---|---|---|
| Açık galeri yalnızca davetle | Yüksek | Kalite odaklı portföy. Önce public link ile dış dağıtım ve şirket içi Explore. |
| Giriş yapmamış oyuncu `db`/`sample` kullanamıyor | Yüksek | A'da erkenden test edilir. Her özellik için yedek davranış (graceful degradation). |
| Platform beta, kurallar değişiyor (contract sürümleri) | Orta | Bilgi tabanında tarihli notlar ve contract sürümü takibi. |
| Remix sonrası Claude oyunu bozuyor | Orta | CONFIG ayrımı, doğrulayıcı, remix test seti. |
| Klon veya marka ihlali | Orta | I alanı ve yayın öncesi kontrol. |
| Araştırmanın ağ kısıtıyla yüzeysel kalması | Yüksek | Bölüm 10, madde 2. |
| Bilgi kaybı (geçici konteyner) | Yüksek | Her dalga sonunda repoya commit. |
| Maliyet ve süre taşması | Orta | Dalga kontrol noktaları, ajan sayısı sınırı. |

---

## 10. Başlamadan önce senin kararların

1. **GitHub reposu:** Bir repo (ör. `puzzle-lab`) açıp bu oturuma ekle ya da var olanı söyle. Her dalga sonunda oraya commit atacağım.
2. **Ağ erişimi:** Araştırma yüzlerce farklı siteyi okuyacak. Tek tek alan adı eklemek pratik değil. Önerim: bu ortamın ağ erişimini araştırma süresince "Unrestricted" yapmak. Ben önerdiğimde ekranda bir onay kartı çıkacak. Sonradan geri "Limited"a alabiliriz.
3. **@puzzle'ın durumu:** Kullanıcı adını nerede ve hangi planla aldın (Pro/Max/Team/Enterprise)? Açık galeriye yayın yapabiliyor musun, yoksa davet mi gerekiyor? Bu, hedef kitleyi (tüketici mi, iş yeri mi) doğrudan etkiliyor.
4. **Template tanımı:** Oyna / Uyarla / Üret katmanlarından hangileri? Önerim üçü birden, ağırlık "Uyarla"da.
5. **Dil:** Oyunlar İngilizce mi, Türkçe mi, çok dilli mi?
6. **Explore'dan örnekler:** Açık galeride gördüğün oyun ve şablonların linklerini veya ekran görüntülerini paylaşabilir misin? Ben Explore'u göremiyorum.
7. **Çalıştırma biçimi:** Workflow (hızlı, çok ajanlı, onayın gerekir) mi, tek tek ajanlar mı? Kontrol noktalarında bildirim ister misin?
8. **Bütçe ve öncelik:** Bir şeyi kesmek gerekirse önce ne gitsin? Önerim: önce J (marka) kısalır, A, C, G ve K asla kısalmaz.
