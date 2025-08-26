/**
 * TÜM TÜRKİYE Galeri Telefon Çekme - Final Sistem
 * 
 * Bu script:
 * 1. tum-galeri-url.txt dosyasından URL'leri okur
 * 2. Her galerinin EKİBİMİZ SAYFASINA gider (/ekibimiz ekleme)
 * 3. "Telefonu Göster" butonlarını bulur ve tıklar
 * 4. Telefon numaralarını çeker
 * 5. Tüm numaraları tum-turkiye-numaralar.txt dosyasına kaydeder
 */

const { Builder, By, until, Key } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const path = require('path');

// Dosya yolları
const proxyFilePath = path.join(__dirname, '../../proxy.txt');
const tumGaleriUrlsPath = path.join(__dirname, 'tum-galeri-url.txt');
const numaralarFilePath = path.join(__dirname, 'tum-turkiye-numaralar.txt');
const logFilePath = path.join(__dirname, 'tum-turkiye-galeri-final-log.txt');

// Log yazma fonksiyonu
function writeLog(message) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;
    console.log(logMessage.trim());
    fs.appendFileSync(logFilePath, logMessage);
}

// Tüm Türkiye galeri URL'lerini oku
function loadTumTurkiyeGalerileri() {
    try {
        if (fs.existsSync(tumGaleriUrlsPath)) {
            const urlContent = fs.readFileSync(tumGaleriUrlsPath, 'utf8');
            const urls = urlContent.split('\n')
                .map(line => line.trim())
                .filter(line => line && line.startsWith('https://') && line.includes('sahibinden.com'));
            
            // URL'leri galeri objelerine dönüştür
            const galerileri = urls.map((url, index) => {
                const galeriId = url.replace('https://', '').replace('.sahibinden.com/', '').replace('.sahibinden.com', '');
                return {
                    url: url,
                    galeriAdi: galeriId,
                    galeriId: galeriId,
                    index: index + 1
                };
            });
            
            writeLog(`📋 ${galerileri.length} Türkiye galerisi URL'si yüklendi (tum-galeri-url.txt)`);
            return galerileri;
        }
        
        throw new Error('tum-galeri-url.txt dosyası bulunamadı');
        
    } catch (error) {
        writeLog(`❌ Türkiye galeri listesi yükleme hatası: ${error.message}`);
        return [];
    }
}

// Rastgele bekleme
function randomSleep(min = 1000, max = 3000) {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    return new Promise(resolve => setTimeout(resolve, delay));
}

// İnsan benzeri mouse hareketi
async function humanLikeClick(driver, element) {
    try {
        // Element'e scroll
        await driver.executeScript("arguments[0].scrollIntoView({behavior: 'smooth', block: 'center'});", element);
        await randomSleep(500, 1000);
        
        // Element üzerinde hover
        await driver.actions().move({ origin: element }).perform();
        await randomSleep(200, 500);
        
        // Tıklama
        await driver.executeScript("arguments[0].click();", element);
        writeLog('✅ İnsan benzeri tıklama gerçekleştirildi');
        
        await randomSleep(200, 500);
        
    } catch (error) {
        writeLog(`❌ İnsan benzeri tıklama hatası: ${error.message}`);
        throw error;
    }
}

// Bot koruması test fonksiyonu
async function testBotProtection(driver) {
    try {
        const pageTitle = await driver.getTitle();
        const pageSource = await driver.getPageSource();
        
        if (pageTitle.includes('Just a moment') || 
            pageSource.includes('cloudflare') || 
            pageSource.includes('checking your browser')) {
            
            writeLog('⚠️ Cloudflare koruması tespit edildi, bekleniyor...');
            
            let attempts = 0;
            const maxAttempts = 30;
            
            while (attempts < maxAttempts) {
                await randomSleep(1000, 2000);
                
                const currentTitle = await driver.getTitle();
                const currentSource = await driver.getPageSource();
                
                if (!currentTitle.includes('Just a moment') && 
                    !currentSource.includes('checking your browser')) {
                    writeLog('✅ Cloudflare koruması geçildi!');
                    return true;
                }
                
                attempts++;
                if (attempts % 5 === 0) {
                    writeLog(`⏳ Cloudflare kontrolü devam ediyor... (${attempts}/${maxAttempts})`);
                }
            }
            
            writeLog('❌ Cloudflare koruması geçilemedi');
            return false;
        }
        
        return true;
        
    } catch (error) {
        writeLog(`❌ Bot koruması kontrolü hatası: ${error.message}`);
        return false;
    }
}

// Sayfa yüklenmesini bekle ve insan davranışı simüle et
async function waitAndSimulateHuman(driver) {
    await driver.wait(until.elementLocated(By.tagName('body')), 15000);
    
    const protectionPassed = await testBotProtection(driver);
    if (!protectionPassed) {
        throw new Error('Bot koruması geçilemedi');
    }
    
    await driver.executeScript(`
        return new Promise(resolve => {
            if (document.readyState === 'complete') {
                resolve();
            } else {
                window.addEventListener('load', resolve);
                setTimeout(resolve, 5000);
            }
        });
    `);
    
    await randomSleep(1000, 2000);
    
    // Basit scroll davranışı
    await driver.executeScript('window.scrollTo({top: 200, behavior: "smooth"})');
    await randomSleep(500, 1000);
    await driver.executeScript('window.scrollTo({top: 0, behavior: "smooth"})');
    await randomSleep(500, 1000);
    
    writeLog('✅ İnsan davranışı simüle edildi');
}

// Chrome driver oluştur (basit ve hızlı)
async function createDriver() {
    const options = new chrome.Options();
    
    options.addArguments('--no-sandbox');
    options.addArguments('--disable-dev-shm-usage');
    options.addArguments('--window-size=1366,768');
    options.addArguments('--disable-blink-features=AutomationControlled');
    options.excludeSwitches(['enable-automation']);
    
    const randomUserAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36';
    options.addArguments(`--user-agent=${randomUserAgent}`);
    
    try {
        const driver = await new Builder()
            .forBrowser('chrome')
            .setChromeOptions(options)
            .build();
        
        // Anti-detection
        await driver.executeScript(`
            Object.defineProperty(navigator, 'webdriver', {
                get: () => undefined,
            });
            
            window.chrome = {
                runtime: {}
            };
        `);
        
        writeLog(`✅ Chrome driver oluşturuldu`);
        return driver;
        
    } catch (error) {
        writeLog(`❌ Driver oluşturma hatası: ${error.message}`);
        throw error;
    }
}

// Tek galeri için telefon numaralarını çek (EKİBİMİZ SAYFASI)
async function extractPhoneFromGaleri(driver, galeri) {
    const phones = [];
    
    try {
        // Galeri ekibimiz sayfasına git (URL'ye /ekibimiz ekleme)
        const ekibimizURL = galeri.url.endsWith('/') 
            ? `${galeri.url}ekibimiz` 
            : `${galeri.url}/ekibimiz`;
            
        writeLog(`🏢 ${galeri.galeriAdi} ekibimiz sayfasına gidiliyor: ${ekibimizURL}`);
        
        await driver.get(ekibimizURL);
        await randomSleep(3000, 5000);
        
        // İnsan davranışı simüle et
        await waitAndSimulateHuman(driver);
        
        writeLog(`🔍 ${galeri.galeriAdi} - "Telefonu Göster" butonları aranıyor...`);
        
        // Önce sayfa kaynak kodunu kontrol et
        const pageSource = await driver.getPageSource();
        const telefonGosterMatches = pageSource.match(/Telefonu Göster/gi) || [];
        writeLog(`📱 Sayfada "${telefonGosterMatches.length}" adet "Telefonu Göster" metni bulundu`);
        
        // "Telefonu Göster" butonlarını bul - daha geniş arama
        const phoneSelectors = [
            "//button[contains(text(), 'Telefonu Göster')]",
            "//a[contains(text(), 'Telefonu Göster')]",
            "//span[contains(text(), 'Telefonu Göster')]",
            "//*[contains(text(), 'Telefonu Göster')]",
            "//button[contains(text(), 'Telefon')]",
            "//a[contains(text(), 'Telefon')]",
            "//button[contains(@class, 'phone')]",
            "//a[contains(@class, 'phone')]",
            "//button[contains(@onclick, 'phone')]",
            "//button[contains(@onclick, 'telefon')]"
        ];
        
        let phoneButtons = [];
        let usedSelector = '';
        
        for (const selector of phoneSelectors) {
            try {
                const buttons = await driver.findElements(By.xpath(selector));
                if (buttons.length > 0) {
                    phoneButtons = buttons;
                    usedSelector = selector;
                    writeLog(`✅ ${buttons.length} "Telefonu Göster" butonu bulundu: ${selector}`);
                    break;
                }
            } catch (e) {
                // Bu selector çalışmadı, devam et
            }
        }
        
        if (phoneButtons.length === 0) {
            writeLog(`❌ ${galeri.galeriAdi} - "Telefonu Göster" butonu bulunamadı`);
            return phones;
        }
        
        // Her butona tıkla ve telefon numarasını al
        for (let i = 0; i < phoneButtons.length; i++) {
            try {
                const button = phoneButtons[i];
                
                writeLog(`📞 ${galeri.galeriAdi} - ${i+1}/${phoneButtons.length} numaralı buton işleniyor...`);
                
                // Butonun mevcut durumunu kontrol et
                const isDisplayed = await button.isDisplayed();
                const isEnabled = await button.isEnabled();
                const buttonText = await button.getText();
                
                writeLog(`📱 Buton durumu - Görünür: ${isDisplayed}, Aktif: ${isEnabled}, Text: "${buttonText}"`);
                
                if (!isDisplayed || !isEnabled) {
                    writeLog(`⚠️ ${galeri.galeriAdi} - Buton ${i+1} tıklanamaz, atlanıyor...`);
                    continue;
                }
                
                // İnsan benzeri tıklama
                await humanLikeClick(driver, button);
                await randomSleep(2000, 4000); // Telefon numarasının yüklenmesi için bekle
                
                // Telefon numarasını bul
                let phoneNumber = null;
                let sahip = 'Galeri Personeli';
                let pozisyon = 'Satış Danışmanı';
                
                // Yöntem 1: Button'un kendisinden al
                try {
                    const newButtonText = await button.getText();
                    if (newButtonText !== buttonText && newButtonText.length > 5) {
                        phoneNumber = newButtonText;
                        writeLog(`📱 ${galeri.galeriAdi} - Button text'ten telefon: "${phoneNumber}"`);
                    }
                } catch (e) {}
                
                // Yöntem 2: Button'un parent elementlerinden ara
                if (!phoneNumber) {
                    try {
                        const parent = await button.findElement(By.xpath('./..'));
                        const parentText = await parent.getText();
                        const phonePattern = /(0\d{3}\s?\d{3}\s?\d{2}\s?\d{2}|5\d{2}\s?\d{3}\s?\d{2}\s?\d{2}|\+90\s?\d{3}\s?\d{3}\s?\d{2}\s?\d{2})/g;
                        const matches = parentText.match(phonePattern);
                        if (matches && matches.length > 0) {
                            phoneNumber = matches[0];
                            writeLog(`📱 ${galeri.galeriAdi} - Parent'ten telefon: "${phoneNumber}"`);
                        }
                    } catch (e) {}
                }
                
                // Yöntem 3: Sayfa kaynak kodunda telefon ara
                if (!phoneNumber) {
                    try {
                        const newPageSource = await driver.getPageSource();
                        const phonePattern = /(0\d{3}\s?\d{3}\s?\d{2}\s?\d{2}|5\d{2}\s?\d{3}\s?\d{2}\s?\d{2}|\+90\s?\d{3}\s?\d{3}\s?\d{2}\s?\d{2})/g;
                        const matches = newPageSource.match(phonePattern);
                        if (matches && matches.length > 0) {
                            // En uzun numarayı al (muhtemelen en doğru format)
                            phoneNumber = matches.reduce((longest, current) => 
                                current.length > longest.length ? current : longest
                            );
                            writeLog(`📱 ${galeri.galeriAdi} - Sayfa kaynak kodunda telefon: "${phoneNumber}"`);
                        }
                    } catch (e) {}
                }
                
                // Çevredeki isim bilgilerini al
                try {
                    const parent = await button.findElement(By.xpath('./..'));
                    const grandParent = await parent.findElement(By.xpath('./..'));
                    
                    // İsim arama stratejileri
                    const nameSelectors = [
                        '.name', '.person-name', '.staff-name',
                        'h3', 'h4', 'h5'
                    ];
                    
                    for (const nameSelector of nameSelectors) {
                        try {
                            const nameElements = await grandParent.findElements(By.css(nameSelector));
                            for (const nameElement of nameElements) {
                                const nameText = await nameElement.getText();
                                if (nameText && nameText.trim().length > 2 && nameText.length < 50) {
                                    sahip = nameText.trim();
                                    writeLog(`👤 İsim bulundu: "${sahip}"`);
                                    break;
                                }
                            }
                            if (sahip !== 'Galeri Personeli') break;
                        } catch (e) {}
                    }
                    
                } catch (e) {}
                
                // Telefon numarası geçerliliğini kontrol et ve kaydet
                if (phoneNumber && phoneNumber.trim()) {
                    const cleanPhone = phoneNumber.replace(/[^\d]/g, '');
                    
                    if (cleanPhone.length >= 10 && cleanPhone.length <= 13) {
                        const phoneEntry = {
                            galeri: galeri.galeriAdi,
                            galeriURL: galeri.url,
                            telefon: phoneNumber.trim(),
                            sahip: sahip,
                            pozisyon: pozisyon,
                            butonIndex: i + 1,
                            timestamp: new Date().toISOString()
                        };
                        
                        phones.push(phoneEntry);
                        writeLog(`✅ ${galeri.galeriAdi} - Telefon kaydedildi: ${phoneNumber} (${sahip})`);
                    } else {
                        writeLog(`❌ ${galeri.galeriAdi} - Geçersiz telefon formatı: "${phoneNumber}"`);
                    }
                } else {
                    writeLog(`❌ ${galeri.galeriAdi} - ${i+1}. buton için telefon bulunamadı`);
                }
                
                // Butonlar arası bekleme
                await randomSleep(1500, 3000);
                
            } catch (error) {
                writeLog(`❌ ${galeri.galeriAdi} - ${i+1}. buton işleme hatası: ${error.message}`);
            }
        }
        
    } catch (error) {
        writeLog(`❌ ${galeri.galeriAdi} - Galeri işleme hatası: ${error.message}`);
    }
    
    writeLog(`📊 ${galeri.galeriAdi} - ${phones.length} telefon numarası bulundu`);
    return phones;
}

// Tüm telefon numaralarını dosyaya kaydet
function saveAllNumbers(allPhones) {
    try {
        const timestamp = new Date().toISOString();
        let content = `# TÜM TÜRKİYE GALERİLERİNDEN ÇEKILEN TELEFON NUMARALARI - ${timestamp}\n\n`;
        content += `Toplam Telefon Sayısı: ${allPhones.length}\n`;
        content += `Çekim Tarihi: ${timestamp}\n`;
        content += `Kaynak: Tüm Türkiye Sahibinden.com Galerileri (Ekibimiz Sayfaları)\n\n`;
        
        // Galeri bazında grupla
        const galeriGroups = {};
        allPhones.forEach(phone => {
            if (!galeriGroups[phone.galeri]) {
                galeriGroups[phone.galeri] = [];
            }
            galeriGroups[phone.galeri].push(phone);
        });
        
        content += `## GALERİ BAZINDA TELEFON NUMARALARI\n\n`;
        
        Object.keys(galeriGroups).forEach(galeriAdi => {
            const galeriPhones = galeriGroups[galeriAdi];
            content += `### ${galeriAdi.toUpperCase()} (${galeriPhones.length} telefon)\n`;
            content += `- **Galeri URL**: ${galeriPhones[0].galeriURL}\n\n`;
            
            galeriPhones.forEach((phone, index) => {
                content += `${index + 1}. **${phone.telefon}**\n`;
                content += `   - Sahip: ${phone.sahip}\n`;
                content += `   - Pozisyon: ${phone.pozisyon}\n`;
                content += `   - Çekim Zamanı: ${phone.timestamp}\n\n`;
            });
            content += `\n`;
        });
        
        content += `## SADECE TELEFON NUMARALARI\n\n`;
        allPhones.forEach((phone, index) => {
            content += `${index + 1}. ${phone.telefon} (${phone.galeri})\n`;
        });
        
        content += `\n## JSON FORMAT\n\n`;
        content += JSON.stringify(allPhones, null, 2);
        
        fs.writeFileSync(numaralarFilePath, content);
        writeLog(`📁 ${allPhones.length} telefon numarası dosyaya kaydedildi: ${numaralarFilePath}`);
        
    } catch (error) {
        writeLog(`❌ Dosya kaydetme hatası: ${error.message}`);
        throw error;
    }
}

// Ana fonksiyon
async function main() {
    try {
        writeLog('🚀 === TÜM TÜRKİYE GALERİ EKİBİMİZ SAYFASI TELEFON ÇEKME SİSTEMİ ===');
        
        const tumTurkiyeGalerileri = loadTumTurkiyeGalerileri();
        if (tumTurkiyeGalerileri.length === 0) {
            throw new Error('Türkiye galeri listesi boş!');
        }
        
        writeLog(`📋 ${tumTurkiyeGalerileri.length} Türkiye galerisi işlenecek`);
        
        const allPhones = [];
        let successCount = 0;
        
        // Her galeri için işlem yap
        for (let i = 0; i < tumTurkiyeGalerileri.length; i++) {
            const galeri = tumTurkiyeGalerileri[i];
            let galeriDriver = null;
            
            try {
                writeLog(`\n🏢 === GALERİ ${i+1}/${tumTurkiyeGalerileri.length}: ${galeri.galeriAdi.toUpperCase()} ===`);
                
                galeriDriver = await createDriver();
                
                const galeriPhones = await extractPhoneFromGaleri(galeriDriver, galeri);
                
                if (galeriPhones.length > 0) {
                    allPhones.push(...galeriPhones);
                    successCount++;
                    writeLog(`✅ ${galeri.galeriAdi} - ${galeriPhones.length} telefon başarıyla alındı`);
                } else {
                    writeLog(`⚠️ ${galeri.galeriAdi} - Telefon bulunamadı`);
                }
                
            } catch (error) {
                writeLog(`❌ ${galeri.galeriAdi} - Galeri işleme hatası: ${error.message}`);
            } finally {
                if (galeriDriver) {
                    await galeriDriver.quit();
                    writeLog(`🔒 ${galeri.galeriAdi} - Driver temizlendi`);
                }
            }
            
            // Galerier arası bekleme
            if (i < tumTurkiyeGalerileri.length - 1) {
                const waitTime = Math.floor(Math.random() * 3000) + 2000; // 2-5 saniye
                writeLog(`⏳ Sonraki galeri için ${Math.floor(waitTime/1000)} saniye bekleniyor...`);
                await new Promise(resolve => setTimeout(resolve, waitTime));
            }
        }
        
        // Tüm numaraları kaydet
        if (allPhones.length > 0) {
            saveAllNumbers(allPhones);
            
            console.log('\n🎉 ================ TÜM TÜRKİYE İŞLEMİ BAŞARILI! ================');
            console.log(`🏢 İşlenen Galeri Sayısı: ${tumTurkiyeGalerileri.length}`);
            console.log(`✅ Başarılı Galeri Sayısı: ${successCount}`);
            console.log(`📞 Toplam Telefon Sayısı: ${allPhones.length}`);
            console.log(`📁 Kayıt Dosyası: ${numaralarFilePath}`);
            
            console.log('\n📱 ============ BULUNAN TELEFONLAR ==============');
            allPhones.forEach((phone, index) => {
                console.log(`  ${index + 1}. ${phone.telefon} (${phone.galeri} - ${phone.sahip})`);
            });
            console.log('===============================================\n');
            
        } else {
            console.log('\n❌ Hiç telefon numarası bulunamadı');
        }
        
        writeLog('🏁 Tüm Türkiye galeri EKİBİMİZ sayfası telefon çekme sistemi tamamlandı');
        
    } catch (error) {
        writeLog(`❌ Ana işlem fatal hatası: ${error.message}`);
        console.error('❌ Fatal hata:', error.message);
        throw error;
    }
}

// Export
module.exports = {
    extractPhoneFromGaleri,
    saveAllNumbers,
    main
};

// Doğrudan çalıştırma
if (require.main === module) {
    main().catch(error => {
        console.error('❌ Script çalıştırma hatası:', error.message);
        process.exit(1);
    });
}
