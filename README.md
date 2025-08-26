# Selenium WebDriver Node.js Projesi

Bu proje Selenium WebDriver kullanarak web otomasyonu yapmak için oluşturulmuştur.

## Kurulum

1. Node.js bağımlılıklarını yükleyin:
```bash
npm install
```

2. Chrome tarayıcısının sistemde yüklü olduğundan emin olun.

## Kullanım

### Ana test dosyasını çalıştırmak için:
```bash
npm start
```
veya
```bash
node index.js
```

### Basit test dosyasını çalıştırmak için:
```bash
npm test
```
veya
```bash
node test.js
```

## Dosyalar

- `index.js` - Google arama testi yapan ana dosya
- `test.js` - Example.com'u test eden basit dosya
- `package.json` - Proje bağımlılıkları ve scriptleri

## Özellikler

- Google'da arama yapma
- Sayfa başlığı kontrol etme
- Element bulma ve tıklama
- Bekleme işlemleri

## Notlar

- Chrome tarayıcı otomatik olarak açılır
- Headless mod için `index.js` dosyasındaki ilgili satırın yorumunu kaldırın
- Testler otomatik olarak tarayıcıyı kapatır
