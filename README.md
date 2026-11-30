# Dışkapı Kampüs Haritası (Ankara Üniversitesi Ziraat Fakültesi)

Ankara Üniversitesi Ziraat Fakültesi Dışkapı Kampüsü için **3 boyutlu interaktif kampüs haritası**, **bina/amfi/bölüm arama rehberi** ve **güvenli topluluk fotoğraf paylaşım platformu**.

---

## 1. Mimari Özeti ve Servis Seçim Gerekçesi

Bu proje **kredi kartı gerektirmeyen %100 ücretsiz** servisler üzerine kurulmuştur:

- **Harita Motoru (MapLibre GL JS + MapTiler + OpenFreeMap Geri Dönüşü):** Açık kaynak MapLibre GL JS ile 3B binalar (`fill-extrusion`) ve `meteo tarafı.kml` dosyasından aktarılan kampüs sınırı çizilir. Ana harita katmanı olarak **MapTiler Ücretsiz Plan** kullanılır; kota dolması veya anahtar hatası durumunda site **otomatik olarak anahtar gerektirmeyen OpenFreeMap** katmanına geçer.
- **Ön Yüz Barındırma ve API Katmanı (Cloudflare Pages + Cloudflare Workers / Express):** Cloudflare Pages kredi kartı istemeden ücretsiz HTTPS ve hızlı yayın sunar. Yerel ve Node.js ortamlarında `server.ts`, Cloudflare Pages ortamında `functions/api/[[route]].ts` devreye girer.
- **Veritabanı ve Fotoğraf Depolama (Supabase Free Plan):** Cloudflare R2 ve Cloudflare Access ücretsiz planda kredi kartı tanımlanmasını zorunlu tuttuğu için, **kredi kartı istemeyen Supabase Free Plan** (PostgreSQL + Row Level Security + Storage) seçilmiştir.
  - *Önemli Not:* Supabase ücretsiz projeleri **7 gün boyunca hiç ziyaretçi/API isteği almazsa otomatik duraklatılır (pause)**. Verileriniz silinmez; tatil dönemleri sonrası Supabase panelinden tek tıkla "Restore/Unpause" yapmanız yeterlidir.
- **Bot Koruması (Cloudflare Turnstile):** Kredi kartı gerektirmeyen, görünmez/tek tıklı doğrulama sağlar.
- **Aşama 2 Hazırlığı (Yürüyüş Yolu Ağı):** `public/data/walkways.geojson` ve `src/routing/dijkstra.ts` modülleri, harici yönlendirme servisi kullanmadan kampüs içi yaya yol tarifi için hazır bırakılmıştır.

---

## 2. Klasör Yapısı

```text
├── public/
│   ├── _headers                 # Cloudflare Pages güvenlik başlıkları (CSP, HSTS, noindex)
│   └── data/
│       ├── buildings.json       # Tüm bina/amfi/bölüm verisi (kod değiştirmeden eklenir)
│       └── walkways.geojson     # Aşama 2 yürüyüş yolu ağı taslağı
├── src/
│   ├── components/              # Harita, arama, bina kartı, yükleme, bildirim, KVKK, yönetici
│   ├── map/
│   │   ├── campusData.ts        # KML'den aktarılan CAMPUS sınırı ve GeoJSON yardımcıları
│   │   └── campusStyle.ts       # MapLibre v8 3B stil JSON'u (yeşil zemin, krem binalar)
│   ├── routing/
│   │   └── dijkstra.ts          # Aşama 2 yerel Dijkstra yol tarifi motoru
│   └── utils/
│       └── imageProcessor.ts    # Tarayıcıda 1600px küçültme + EXIF/GPS silme
├── functions/api/[[route]].ts   # Cloudflare Pages Function (Workers) adaptörü
├── supabase/schema.sql          # Veritabanı tabloları, RLS politikaları ve Storage kovası
├── server.ts                    # Node.js / Express sunucusu (Magic bytes, Sharp, 2FA, API)
├── .env.example                 # Ortam değişkeni şablonu
└── wrangler.toml                # Cloudflare Pages yapılandırması
```

---

## 3. Sıfırdan Kurulum Rehberi (Adım Adım)

Bu adımları teknik bilginiz olmasa da sırasıyla uygulayarak siteyi yayına alabilirsiniz:

### Adım 1: Bina Listesini Güncelleme (Kod Değiştirmeden)
Yeni bina veya bölüm eklemek için yalnızca `public/data/buildings.json` dosyasını açın ve `binalar` listesine yeni bir blok ekleyin (`id`, `ad`, `tur`, `bolumler`, `koordinat`, `girisKoordinat`, `yukseklik`, `katSayisi`, `aciklama`, `footprint`).

### Adım 2: MapTiler Hesabı ve Alan Adı Kısıtlaması
1. [cloud.maptiler.com](https://cloud.maptiler.com) adresinden ücretsiz hesap açın (kredi kartı gerekmez).
2. **API Keys** bölümüne girip anahtarınızı kopyalayın.
3. Aynı sayfada **Allowed HTTP origins** alanına yalnızca kendi alan adınızı ekleyin (örneğin `https://diskapi-kampus.pages.dev`). Böylece anahtarınızı başka siteler kullanamaz.
4. Bu anahtarı `VITE_MAPTILER_KEY` değişkenine yazacaksınız. (Boş bırakırsanız harita doğrudan OpenFreeMap ile çalışır.)

### Adım 3: Supabase Veritabanı ve Fotoğraf Kovası Kurulumu
1. [supabase.com](https://supabase.com) üzerinden GitHub hesabınızla ücretsiz hesap açın ve yeni bir proje oluşturun (bölge olarak **Frankfurt** seçmeniz Türkiye için hız sağlar).
2. Sol menüden **SQL Editor** ekranını açın, bu depodaki `supabase/schema.sql` dosyasının içeriğini yapıştırıp **Run** butonuna basın. Bu işlem tabloları, **Row Level Security (RLS)** kurallarını ve `campus-photos` depolama alanını otomatik kurar.
3. **Project Settings → API** sayfasından şu iki bilgiyi kopyalayın:
   - **Project URL** → `SUPABASE_URL`
   - **service_role (secret)** anahtarı → `SUPABASE_SERVICE_ROLE_KEY` *(Bu anahtarı ASLA tarayıcı/istemci koduna koymayın!)*

### Adım 4: Cloudflare Turnstile (Bot Koruması) Kurulumu
1. [dash.cloudflare.com](https://dash.cloudflare.com) adresinden ücretsiz Cloudflare hesabı açın.
2. Sol menüden **Turnstile** → **Add widget** butonuna tıklayın.
3. Alan adınızı (`diskapi-kampus.pages.dev`) ekleyin ve **Managed** modunu seçin.
4. Verilen iki anahtarı kaydedin:
   - **Site Key** → `VITE_TURNSTILE_SITE_KEY` (herkese açık)
   - **Secret Key** → `TURNSTILE_SECRET_KEY` (gizli, sadece sunucu ortamına)

### Adım 5: Gizli Değerleri Oluşturma ve Yayınlama (Cloudflare Pages)
1. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** ile GitHub deponuzu seçin.
2. Build ayarları:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. **Settings → Environment variables** bölümüne `.env.example` dosyasındaki değişkenleri ekleyin:
   - `VITE_MAPTILER_KEY`, `VITE_TURNSTILE_SITE_KEY`, `VITE_CONTACT_EMAIL`
   - **Encrypt (Gizli)** olarak: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY`, `IP_HASH_SALT` (en az 32 karakter rastgele metin), `ADMIN_SESSION_SECRET` (en az 32 karakter rastgele metin), `REQUIRE_TURNSTILE=true`.
4. **Save and Deploy** butonuna basın. Site otomatik olarak ücretsiz HTTPS ile yayına alınır.

### Adım 6: Yönetici Hesabı ve 2 Adımlı Doğrulama (2FA)
1. Site açıldıktan sonra adres çubuğuna `/admin` ekleyin (ör. `https://siteniz.pages.dev/admin`).
2. İlk kez açılışta **İlk Yönetici Kurulumu** ekranı görünür. Güçlü bir şifre (en az 10 karakter) belirleyin.
3. Ekranda gösterilen gizli anahtarı telefonunuzdaki **Google Authenticator** veya **Authy** uygulamasına ekleyin. Artık her girişte şifre + 6 haneli tek kullanımlık kod istenecektir.
4. *Not:* Üretim ortamında `ADMIN_PASSCODE` ve `ADMIN_TOTP_SECRET` değerlerini doğrudan sunucu ortam değişkeni olarak tanımlamanız önerilir.

---

## 4. Ücretsiz Plan Limitleri ve Aşılırsa Ne Olur?

*(Resmi servis dokümantasyonlarından doğrulanmış güncel limitler)*

| Servis | Ücretsiz Plan Limiti | Limit Aşılırsa veya Hareketsizlikte Ne Olur? | Kredi Kartı? |
| :--- | :--- | :--- | :--- |
| **MapTiler Free** | Aylık **100.000 API isteği** ve **5.000 oturum** (ticari olmayan kullanım, MapTiler logosu görünür) | Ay sonuna kadar MapTiler hizmeti geçici olarak durur; ek ücret yazılmaz. Uygulamamız otomatik olarak **OpenFreeMap**'e geçer. | Hayır |
| **OpenFreeMap** | Kamu sunucusunda **görüntüleme/istek limiti yok**, anahtarsız (çevrimdışı indirme için 3.000 karo / 50 MB kuralı) | Yoğunlukta hız kısıtı olabilir; ticari ücret kesilmez. | Hayır |
| **Cloudflare Pages** | **500 derleme/ay**, **20.000 dosya**, maksimum dosya **25 MiB**, bant genişliği sınırsız (statik); Functions Workers limitini paylaşır | Derleme limiti dolarsa yeni yayın bekler; mevcut statik site çalışmaya devam eder. | Hayır |
| **Cloudflare Workers** | Günde **100.000 istek** (UTC gece yarısı sıfırlanır), çağrı başına **10 ms CPU**, **128 MB RAM** | Günlük limit aşılırsa `Error 1027` döner, gece yarısı UTC'de otomatik açılır; ücret kesilmez. | Hayır |
| **Cloudflare Turnstile** | **Sınırsız doğrulama isteği**, en fazla **20 widget** ve widget başına **10 alan adı** | Standart kullanımda istek limiti dolmaz. | Hayır |
| **Supabase Free** | **500 MB veritabanı**, **1 GB dosya depolama**, aylık **5 GB egress**, **50.000 MAU Auth**, en fazla **2 aktif proje** | **7 gün hareketsizlikte proje duraklatılır (pause)**; veriler silinmez, panelden açılır. Kota aşımında istekler reddedilir, ücret kesilmez. | Hayır |
| **GitHub Pages (Alternatif)** | **1 GB site boyutu** (katı), aylık **100 GB bant genişliği** (yumuşak), saatte **10 derleme** | 100 GB aşılırsa geçici `429` hız sınırı uygulanabilir; yalnızca statik dosya sunar (API/Workers için Cloudflare Pages önerilir). | Hayır |

---

## 5. Güvenlik Kontrol Listesi

### Uygulanan Önlemler
- **Ön Onay Mekanizması:** Yüklenen tüm fotoğraflar varsayılan olarak `pending` (beklemede) kaydedilir; yönetici onaylamadan halka açık API'de veya haritada görünmez.
- **Çok Katmanlı Dosya Doğrulama (İstemci + Sunucu):**
  - Tarayıcıda uzun kenar en fazla `1600 px` olarak yeniden boyutlandırılır ve Canvas üzerinden EXIF/GPS verileri temizlenir.
  - Sunucu tarafında dosya uzantısına değil gerçek **magic bytes** başlıklarına bakılır; yalnızca JPEG, PNG ve WebP kabul edilir. **SVG, GIF, PDF ve sahte uzantılı çalıştırılabilir dosyalar reddedilir.**
  - `busboy` akışında `5 MB` sınırı anında kesilir (`HTTP 413`).
  - `sharp` ile sunucu tarafında da yeniden kodlanarak kalan tüm meta veriler (EXIF/XMP/ICC) silinir.
  - Dosya adları kullanıcının girdiği isim yerine `crypto.randomUUID()` ile yeniden adlandırılır.
- **Çalıştırılabilir İçerik Engeli:** Yüklenen dosyalar sabit `Content-Type` (`image/webp`), `X-Content-Type-Options: nosniff` ve `Content-Disposition: inline` başlıklarıyla sunulur.
- **XSS ve Girdi Koruması:** Kullanıcıdan gelen hiçbir metin `innerHTML` ile basılmaz; React JSX güvenli metin bağlamı kullanılır, açıklama (`180` karakter) ve bildirim (`240` karakter) uzunlukları sunucuda sınırlandırılır.
- **Bot Koruması ve Tuzlanmış Hız Sınırı:** Turnstile doğrulaması + IP adreslerini düz metin yerine `HMAC-SHA256` tuzlanmış hash olarak tutarak saatte en fazla **5 yükleme** sınırı uygulanır.
- **Yönetici Güvenliği:** `/admin` ve `/api/admin/*` uç noktaları `X-Robots-Tag: noindex, nofollow` taşır; şifreler `scrypt` ile saklanır, **6 haneli TOTP (2FA)** zorunlu tutulur ve oturum anahtarı `localStorage` yerine yalnızca bellekte (`Authorization: Bearer`) tutulur.
- **HTTP Güvenlik Başlıkları:** HSTS, `Content-Security-Policy` (yalnızca kendi alan adı, MapTiler, OpenFreeMap, Turnstile ve Supabase), `frame-ancestors 'none'`, `Referrer-Policy`, `Permissions-Policy`.
- **Veritabanı En Az Yetki İlkesi (RLS):** `supabase/schema.sql` içinde `anon` rolüne yalnızca onaylı fotoğrafları okuma izni verilir.

### Bilinen Kalan Riskler ve Manuel Yapmanız Gereken Ayarlar
1. **MapTiler Alan Adı Kısıtı:** MapTiler panelinden `Allowed HTTP origins` ayarını mutlaka manuel ekleyin; aksi halde başka siteler kotanızı tüketebilir.
2. **İçerik Moderasyonu ve Yüz Bulanıklaştırma:** Otomatik yüz tanıma yerine KVKK kapsamında zorunlu kullanıcı onay kutusu + ön onay + "Bildir" düğmesi kullanılmaktadır; onay öncesi yüzlerin görünmediğini insan gözüyle kontrol edin.
3. **Dağıtım Ortamında Hız Sınırı Kalıcılığı:** Serverless Cloudflare Workers örnekleri bellek sıfırlandığında bellek içi sayacı sıfırlayabilir. Çok yoğun saldırı altında Cloudflare Dashboard → **Security → WAF Rate Limiting Rules** üzerinden `/api/photos` rotasına ücretsiz IP hız sınırı kuralı eklemeniz önerilir.
4. **Düzenli Yedekleme:** Yönetici panelindeki **"JSON Yedek İndir"** düğmesiyle bina verisi ve fotoğraf metaverisini düzenli olarak bilgisayarınıza yedekleyin.

---

## 6. Yayından Önce Uygulamanız Gereken Test Listesi

1. **6 MB Dosya Testi:** 5 MB sınırından büyük (ör. 6 MB) bir fotoğraf yüklemeyi deneyin → İstemci ve sunucu `413` / boyut uyarısı ile engellemeli.
2. **Sahte Uzantılı Dosya Testi (`.exe` veya `.txt` dosyasını `test.jpg` olarak adlandırma):** Sunucu magic bytes kontrolüyle `400 Geçersiz dosya` hatası vermeli, dosya kaydedilmemeli.
3. **SVG / GIF / PDF Yükleme Testi:** Bu formatları seçip göndermeyi deneyin → Reddedilmeli.
4. **EXIF/GPS Temizliği Testi:** Telefonla çekilmiş konum bilgili bir fotoğraf yükleyin; indirilen/yayınlanan `.webp` dosyasını bir EXIF görüntüleyiciyle kontrol ettiğinizde GPS ve kamera bilgisinin silinmiş olduğunu doğrulayın.
5. **Hız Sınırı Testi:** Aynı ağdan art arda 6 kez fotoğraf yüklemeye çalışın → 6. yükleme `429 Too Many Requests` ile engellenmeli.
6. **Yetkisiz Yönetici İşlemi Testi:** Giriş yapmadan `POST /api/admin/photos/<id>/approve` isteği gönderin → `401 Unauthorized` dönmeli.
7. **XSS Denemesi Testi:** Fotoğraf açıklamasına `<script>alert(1)</script>` veya `<img src=x onerror=alert(1)>` yazın → Düz metin olarak görünmeli, kod çalışmamalı.
8. **MapTiler Hata / Geri Dönüş Testi:** Geçici olarak hatalı bir `VITE_MAPTILER_KEY` girin → Kullanıcıya Türkçe uyarı gösterilmeli ve harita otomatik OpenFreeMap ile açılmalı.
9. **Erişilebilirlik ve Mobil Testi:** Mobilde (`375px`) dokunma hedeflerini, masaüstünde ise yalnızca `Tab` ve `Enter` tuşlarıyla arama, bina seçimi ve modal kapatmayı (`Esc`) test edin.
