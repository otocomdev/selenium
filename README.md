# Selenium WebDriver Telefon Çekme Sistemi + Express API

Bu proje Selenium WebDriver kullanarak Sahibinden.com galerilerinden telefon numaralarını çeken ve Express.js web arayüzü ile yönetilen kapsamlı bir sistemdir.

## 🚀 Özellikler

- **Web Arayüzü**: Modern, kullanıcı dostu web paneli
- **Selenium Otomasyonu**: Galeri telefon numaralarını otomatik çekme
- **API Endpoints**: RESTful API ile sistem kontrolü
- **Gerçek Zamanlı Monitoring**: Çalışma durumu ve log takibi
- **Dosya İndirme**: Çekilen numaraları TXT formatında indirme
- **Railway Deploy**: Bulut deployment desteği

## 📦 Kurulum

### Yerel Kurulum

1. **Bağımlılıkları yükleyin:**
```bash
npm install
```

2. **Chrome tarayıcısının yüklü olduğundan emin olun**

3. **URL listesi dosyasını oluşturun:**
   - `tum-galeri-url.txt` dosyası oluşturun
   - Her satıra bir galeri URL'si ekleyin

### Railway Deployment

1. **Railway hesabı oluşturun:** [railway.app](https://railway.app)

2. **GitHub repoyu bağlayın**

3. **Environment variables ayarlayın:**
   - `PORT`: 3000 (otomatik ayarlanır)

4. **Deploy edin** - Otomatik olarak build edilir

## 🎯 Kullanım

### Web Arayüzü ile Kullanım

1. **Sunucuyu başlatın:**
```bash
npm start
```

2. **Web arayüzüne gidin:**
   - Yerel: http://localhost:3000
   - Railway: https://your-app.railway.app

3. **Web panelinden:**
   - 🚀 "Selenium Scripti Başlat" ile tarama başlatın
   - 📊 "Durum Kontrol Et" ile anlık durumu görün
   - 📱 "Telefon Listesini İndir" ile sonuçları indirin
   - 📋 "Logları Görüntüle" ile işlem detaylarını takip edin

### Komut Satırı Kullanımı

```bash
# Sadece Express sunucusu
npm start

# Sadece Selenium scripti
npm run selenium

# Test dosyası
npm test

# Demo (Google arama)
npm run demo

# Development (nodemon ile)
npm run dev
```

## 🌐 API Endpoints

### Web Arayüzü
- `GET /` - Ana sayfa (web arayüzü)
- `GET /health` - Sistem sağlık kontrolü

### Selenium Kontrolü
- `POST /api/start-selenium` - Selenium scriptini başlat
- `GET /api/status` - Sistem durumu
- `GET /api/logs` - Sistem logları

### Dosya İndirme
- `GET /download/tum-turkiye-numaralar.txt` - Sonuç dosyasını indir
- `GET /result` - Eski endpoint (yönlendirme)

## 📱 Telefon Çekme Süreci

1. **URL Listesi Okuma**: `tum-galeri-url.txt` dosyasından galeri URL'leri
2. **Galeri Ziyareti**: Her galerinin `/ekibimiz` sayfasına gitme
3. **Buton Arama**: "Telefonu Göster" butonlarını bulma
4. **Telefon Çekme**: Butonlara tıklayarak numaraları alma
5. **Kaydetme**: Tüm numaraları `tum-turkiye-numaralar.txt` dosyasına kaydetme

## 📊 Çıktı Formatı

Sonuç dosyası şu bilgileri içerir:
- Galeri bazında gruplandırılmış telefon numaraları
- Telefon sahibi bilgileri
- Pozisyon/Rol bilgileri
- Çekim tarihi ve zamanı
- JSON formatında ham veri

## 🛠️ Sistem Gereksinimleri

- **Node.js**: v16 veya üzeri
- **Chrome Browser**: Selenium için gerekli
- **RAM**: En az 2GB (çoklu galeri işlemi için)
- **Disk**: En az 500MB boş alan

## 🐳 Docker Kullanımı

```bash
# Docker image build et
docker build -t selenium-project .

# Container çalıştır
docker run -p 3000:3000 selenium-project
```

## 📝 Log Sistemi

- **Web Arayüzü**: Gerçek zamanlı log görüntüleme
- **Konsol**: Terminal çıktıları
- **Dosya**: `tum-turkiye-galeri-final-log.txt`

## ⚡ Railway Deployment Linki

Deployment sonrası erişim:
```
https://your-app-name.railway.app/download/tum-turkiye-numaralar.txt
```

## 🔒 Güvenlik

- İnsan benzeri davranış simülasyonu
- Rastgele bekleme süreleri
- Bot koruması tespit ve atlama
- User-Agent rotasyonu

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add some amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 🆘 Destek

- GitHub Issues kullanarak sorun bildirin
- Web arayüzündeki logları kontrol edin
- `/health` endpoint ile sistem durumunu kontrol edin

---

**Not**: Bu sistem eğitim amaçlıdır. Kullanım sırasında web sitelerinin kullanım şartlarına uygun davranın.
