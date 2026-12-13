# Matematik Ustası — Gökçe'nin Matematik Dünyası

> **"Eğlenerek öğren, öğrenerek güçlen!"**

İlkokul çağındaki çocukların başta çarpım tablosu olmak üzere temel matematik becerilerini eğlenerek, güvenle ve tamamen çevrimdışı geliştirmeleri için tasarlanmış Türkçe Progressive Web App (PWA) eğitim uygulamasıdır.

---

## Özellikler

- **Çarpım Tablosu Odaklı Yapı:**
  - **Tabloları Öğren:** 1'den 10'a kadar çarpım tablolarını büyük kartlar halinde inceleme ve dokununca tarayıcı sesiyle (`SpeechSynthesis`) dinleme.
  - **Alıştırma Yap:** Tüm tablolar, seçilen tablo veya karışık soru modları; **4 seçenekli** veya **cevap yazma** modu; ardışık soru tekrarı engelleme.
  - **Süreli Yarış:** 60 saniyelik hız yarışında her doğru cevap +10 puan, en yüksek puan rekoru kaydı.
  - **Eksiklerimi Çalış:** Yanlış cevaplanan işlemleri otomatik kaydetme ve akıllı tekrar mantığıyla arka arkaya 3 kez doğru çözülene kadar daha sık sorma.
  - **Başarılarım:** Toplam soru, doğru/yanlış sayısı, başarı yüzdesi, tablo bazında durum çubukları, zorlanılan işlemler, yıldızlar ve kazanılan rozetler.
- **Yardımcı Matematik Etkinlikleri:**
  - **Toplama, Çıkarma, Bölme (kalansız)** ve benzersiz tek doğru çözümlü **Mantık** etkinlikleri.
- **Kişiselleştirme ve Çocuk Dostu Tasarım:**
  - Varsayılan isim **Gökçe** olup Ayarlar ve ilk karşılama ekranından anında değiştirilebilir.
  - **5 Seçilebilir Tema:** Lavanta Dünyası, Okyanus Macerası, Uzay Kaşifi, Doğa Kaşifi ve Gökkuşağı.
  - Tablet yatay kullanımına öncelik veren, telefon ve masaüstü klavyede de sorunsuz çalışan arayüz.
  - Kişisel veri toplamaz; tüm ilerleme yalnızca cihazdaki `LocalStorage` içinde saklanır.

---

## Kullanılan Teknolojiler

- HTML5
- CSS3 (CSS Değişkenleri, Responsive Grid/Flexbox, `touch-action: manipulation`)
- Vanilla JavaScript (ES6+)
- Progressive Web App (Web App Manifest + Service Worker)
- LocalStorage & Web `SpeechSynthesis` API

Harici kütüphane, CDN, derleme aracı (build tool), backend veya internet bağlantısına bağımlı kaynak kullanılmaz.

---

## Dosya Yapısı

```text
matematik-ustasi/
├── index.html          # Uygulama ekranları ve modallar
├── style.css           # 5 tema ve tablet/telefon/masaüstü responsive stiller
├── app.js              # Oyun mantığı, soru üreticiler, LocalStorage ve yapılandırma
├── manifest.json       # PWA uygulama bilgileri ve göreceli yollar
├── sw.js               # Çevrimdışı önbellekleme ve eski önbellek temizliği
├── icons/
│   ├── icon-192.png    # 192x192 PWA simgesi
│   └── icon-512.png    # 512x512 PWA simgesi
└── README.md           # Proje dokümantasyonu
```

---

## GitHub Pages Üzerinden Yayınlama Adımları

Uygulama tüm yolları göreceli (`./`) kullandığı için hem kök dizinde hem de GitHub Pages depo alt dizininde (`/depo-adi/`) doğrudan çalışır.

1. GitHub üzerinde yeni bir repository oluştur.
2. Proje dosyalarını (`index.html`, `style.css`, `app.js`, `manifest.json`, `sw.js`, `icons/`, `README.md`) depoya yükle.
3. Depo sayfasında **Settings** bölümüne gir.
4. Sol menüden **Pages** bölümünü aç.
5. Source alanında **Deploy from a branch** seçeneğini seç.
6. **main** dalını ve **/ (root)** klasörünü seç.
7. **Save** (Kaydet) butonuna bas ve yayınlama bağlantısının oluşmasını bekle.

---

## PWA Olarak Cihaza Yükleme

- **Android Tablet / Telefon (Chrome):** Sayfayı açtıktan sonra adres çubuğundaki veya menüdeki **"Ana ekrana ekle" / "Uygulamayı yükle"** seçeneğine dokunun.
- **iPad / iPhone (Safari):** Paylaş simgesine dokunun ve **"Ana Ekrana Ekle"** seçeneğini seçin.
- **Bilgisayar (Chrome / Edge):** Adres çubuğunun sağındaki **"Yükle"** simgesine tıklayın.

---

## Çevrimdışı Çalışma

Uygulama ilk kez HTTPS (örneğin GitHub Pages) veya `localhost` üzerinden açıldığında `sw.js` Service Worker dosyası gerekli tüm dosyaları tarayıcı önbelleğine alır. İlk ziyaretin ardından internet bağlantısı kesilse bile uygulamanın tüm temel özellikleri ve ilerleme kaydı çalışmaya devam eder.

---

## Çocuk Adı ve Tema Değiştirme

- **İlk Açılışta:** Karşılama ekranından isim seçilebilir veya yazılabilir (varsayılan: `Gökçe`).
- **İstediğiniz Zaman:** Sağ üstteki **Ayarlar (⚙️)** simgesine dokunarak çocuğun adını ve renk temasını anında değiştirebilirsiniz. Tercihler cihazda kalıcı olarak saklanır.

---

## Geliştirici Bilgileri

- **Proje Adı:** Matematik Ustası — Gökçe'nin Matematik Dünyası
- **Geliştirici:** Fatih PATIR — Bilişim Teknolojileri Öğretmeni
- **Sürüm:** v1.0.0
- **Yapılandırma:** GitHub kullanıcı adı, depo adresi ve proje web adresi bilgileri `app.js` dosyasının başındaki `APP_CONFIG` nesnesinden kolayca güncellenebilir.

© 2026 Matematik Ustası
