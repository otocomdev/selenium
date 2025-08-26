const express = require("express");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const app = express();

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Global değişkenler
let isSeleniumRunning = false;
let seleniumProcess = null;
let seleniumLogs = [];
let lastRunResult = null;

// Ana sayfa
app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Selenium Telefon Çekme Sistemi</title>
        <meta charset="UTF-8">
        <style>
            body { 
                font-family: Arial, sans-serif; 
                max-width: 800px; 
                margin: 0 auto; 
                padding: 20px;
                background: #f5f5f5;
            }
            .container {
                background: white;
                padding: 30px;
                border-radius: 10px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            h1 { color: #333; text-align: center; }
            .status { 
                padding: 15px; 
                margin: 15px 0; 
                border-radius: 5px; 
                font-weight: bold;
            }
            .running { background: #fff3cd; color: #856404; border: 1px solid #ffeaa7; }
            .success { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
            .error { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
            .info { background: #d1ecf1; color: #0c5460; border: 1px solid #bee5eb; }
            button {
                background: #007bff;
                color: white;
                padding: 12px 24px;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-size: 16px;
                margin: 10px 5px;
            }
            button:hover { background: #0056b3; }
            button:disabled { 
                background: #6c757d; 
                cursor: not-allowed; 
            }
            .download-btn {
                background: #28a745;
            }
            .download-btn:hover {
                background: #1e7e34;
            }
            .logs {
                background: #f8f9fa;
                border: 1px solid #dee2e6;
                border-radius: 5px;
                padding: 15px;
                max-height: 400px;
                overflow-y: auto;
                font-family: monospace;
                margin: 20px 0;
            }
            .stats {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 15px;
                margin: 20px 0;
            }
            .stat-card {
                background: #f8f9fa;
                padding: 15px;
                border-radius: 8px;
                text-align: center;
                border: 1px solid #dee2e6;
            }
            .stat-value {
                font-size: 24px;
                font-weight: bold;
                color: #007bff;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🤖 Selenium Telefon Çekme Sistemi</h1>
            
            <div class="status ${isSeleniumRunning ? 'running' : (lastRunResult ? 'success' : 'info')}">
                ${isSeleniumRunning ? 
                    '🔄 Selenium scripti çalışıyor...' : 
                    (lastRunResult ? 
                        '✅ Son çalıştırma başarılı!' : 
                        '⏸️ Sistem hazır - Selenium scripti henüz çalıştırılmadı'
                    )
                }
            </div>

            ${lastRunResult ? `
                <div class="stats">
                    <div class="stat-card">
                        <div class="stat-value">${lastRunResult.totalPhones || 0}</div>
                        <div>Toplam Telefon</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${lastRunResult.successfulGalleries || 0}</div>
                        <div>Başarılı Galeri</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${lastRunResult.totalGalleries || 0}</div>
                        <div>Toplam Galeri</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${lastRunResult.completedAt || 'Bilinmiyor'}</div>
                        <div>Tamamlanma</div>
                    </div>
                </div>
            ` : ''}

            <div>
                <button onclick="startSelenium()" ${isSeleniumRunning ? 'disabled' : ''}>
                    🚀 Selenium Scripti Başlat
                </button>
                
                <button onclick="checkStatus()">
                    📊 Durum Kontrol Et
                </button>
                
                <button onclick="downloadResult()" class="download-btn" ${!lastRunResult ? 'disabled' : ''}>
                    📱 Telefon Listesini İndir
                </button>
                
                <button onclick="viewLogs()">
                    📋 Logları Görüntüle
                </button>
            </div>

            <div id="logs" class="logs" style="display: none;">
                <h3>📋 Sistem Logları:</h3>
                <div id="logContent">Log yükleniyor...</div>
            </div>

            <div class="info">
                <h3>ℹ️ Kullanım Bilgileri:</h3>
                <ul>
                    <li><strong>Selenium Başlat:</strong> Telefon çekme scriptini başlatır</li>
                    <li><strong>Durum Kontrol:</strong> Anlık sistem durumunu gösterir</li>
                    <li><strong>Telefon Listesi İndir:</strong> Çekilen numaraları TXT dosyası olarak indirir</li>
                    <li><strong>Logları Görüntüle:</strong> Sistem loglarını görüntüler</li>
                </ul>
                <p><strong>Not:</strong> Selenium scripti çalışırken tarayıcı açılacak ve galerilerden telefon numaraları çekilecektir.</p>
            </div>
        </div>

        <script>
            async function startSelenium() {
                if(confirm('Selenium scripti başlatılsın mı? Bu işlem uzun sürebilir.')) {
                    try {
                        const response = await fetch('/api/start-selenium', {method: 'POST'});
                        const result = await response.json();
                        alert(result.message);
                        setTimeout(() => window.location.reload(), 1000);
                    } catch(error) {
                        alert('Hata: ' + error.message);
                    }
                }
            }

            async function checkStatus() {
                try {
                    const response = await fetch('/api/status');
                    const result = await response.json();
                    alert('Durum: ' + result.message);
                    setTimeout(() => window.location.reload(), 500);
                } catch(error) {
                    alert('Hata: ' + error.message);
                }
            }

            function downloadResult() {
                window.open('/download/tum-turkiye-numaralar.txt', '_blank');
            }

            async function viewLogs() {
                const logsDiv = document.getElementById('logs');
                const logContent = document.getElementById('logContent');
                
                if(logsDiv.style.display === 'none') {
                    try {
                        const response = await fetch('/api/logs');
                        const result = await response.json();
                        logContent.innerHTML = result.logs.map(log => '<div>' + log + '</div>').join('');
                        logsDiv.style.display = 'block';
                    } catch(error) {
                        logContent.innerHTML = 'Log yüklenemedi: ' + error.message;
                        logsDiv.style.display = 'block';
                    }
                } else {
                    logsDiv.style.display = 'none';
                }
            }

            // Otomatik durum güncelleme (30 saniyede bir)
            setInterval(async () => {
                try {
                    const response = await fetch('/api/status');
                    const result = await response.json();
                    if(result.statusChanged) {
                        window.location.reload();
                    }
                } catch(error) {
                    console.log('Durum kontrolü hatası:', error);
                }
            }, 30000);
        </script>
    </body>
    </html>
  `);
});

// Selenium scripti başlatma API
app.post("/api/start-selenium", (req, res) => {
  if (isSeleniumRunning) {
    return res.json({ 
      success: false, 
      message: "Selenium scripti zaten çalışıyor!" 
    });
  }

  try {
    // Log dizisini temizle
    seleniumLogs = [];
    seleniumLogs.push(`[${new Date().toISOString()}] Selenium scripti başlatılıyor...`);

    // Selenium scriptini başlat
    seleniumProcess = spawn('node', ['tum-turkiye-galeri-final-selenium.js'], {
      cwd: __dirname,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    isSeleniumRunning = true;

    // Stdout dinle
    seleniumProcess.stdout.on('data', (data) => {
      const logLine = `[${new Date().toISOString()}] ${data.toString().trim()}`;
      seleniumLogs.push(logLine);
      console.log('SELENIUM OUT:', data.toString());
    });

    // Stderr dinle
    seleniumProcess.stderr.on('data', (data) => {
      const logLine = `[${new Date().toISOString()}] ERROR: ${data.toString().trim()}`;
      seleniumLogs.push(logLine);
      console.error('SELENIUM ERR:', data.toString());
    });

    // Process bitişini dinle
    seleniumProcess.on('close', (code) => {
      isSeleniumRunning = false;
      const logLine = `[${new Date().toISOString()}] Selenium scripti tamamlandı. Exit code: ${code}`;
      seleniumLogs.push(logLine);
      
      // Sonuç dosyasını kontrol et
      checkResultFile();
      
      console.log('Selenium scripti tamamlandı:', code);
    });

    // Process hata durumu
    seleniumProcess.on('error', (error) => {
      isSeleniumRunning = false;
      const logLine = `[${new Date().toISOString()}] Selenium script hatası: ${error.message}`;
      seleniumLogs.push(logLine);
      console.error('Selenium script hatası:', error);
    });

    res.json({ 
      success: true, 
      message: "Selenium scripti başlatıldı! İşlem tamamlanana kadar bekleyiniz." 
    });

  } catch (error) {
    res.json({ 
      success: false, 
      message: "Selenium başlatma hatası: " + error.message 
    });
  }
});

// Sistem durumu API
app.get("/api/status", (req, res) => {
  const resultFileExists = fs.existsSync(path.join(__dirname, 'tum-turkiye-numaralar.txt'));
  
  let message = "";
  if (isSeleniumRunning) {
    message = "Selenium scripti çalışıyor...";
  } else if (resultFileExists) {
    message = "Selenium scripti tamamlandı. Sonuç dosyası hazır!";
  } else {
    message = "Selenium scripti henüz çalıştırılmadı.";
  }

  res.json({
    isRunning: isSeleniumRunning,
    resultFileExists: resultFileExists,
    resultFile: lastRunResult,
    message: message,
    logsCount: seleniumLogs.length,
    statusChanged: false
  });
});

// Logları getirme API
app.get("/api/logs", (req, res) => {
  res.json({
    logs: seleniumLogs.slice(-100), // Son 100 log satırı
    totalLogs: seleniumLogs.length,
    isRunning: isSeleniumRunning
  });
});

// Sonuç dosyasını indirme
app.get("/download/tum-turkiye-numaralar.txt", (req, res) => {
  const filePath = path.join(__dirname, 'tum-turkiye-numaralar.txt');
  
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ 
      error: "Sonuç dosyası bulunamadı. Önce Selenium scriptini çalıştırın." 
    });
  }

  res.download(filePath, 'tum-turkiye-numaralar.txt', (err) => {
    if (err) {
      console.error('Dosya indirme hatası:', err);
      res.status(500).json({ error: "Dosya indirilemedi." });
    }
  });
});

// Eski endpoint (geriye uyumluluk)
app.get("/result", (req, res) => {
  res.redirect('/download/tum-turkiye-numaralar.txt');
});

// Health check
app.get("/health", (req, res) => {
  res.json({ 
    status: "OK", 
    timestamp: new Date().toISOString(),
    isSeleniumRunning: isSeleniumRunning
  });
});

// Sonuç dosyasını kontrol etme fonksiyonu
function checkResultFile() {
  try {
    const filePath = path.join(__dirname, 'tum-turkiye-numaralar.txt');
    if (fs.existsSync(filePath)) {
      const fileContent = fs.readFileSync(filePath, 'utf8');
      
      // Dosyadan istatistikleri çıkar
      const phoneCount = (fileContent.match(/\d{1,2}\.\s*[\d\s\+\-\(\)]+/g) || []).length;
      const galleryCount = (fileContent.match(/###\s*.+\s*\(/g) || []).length;
      
      lastRunResult = {
        totalPhones: phoneCount,
        totalGalleries: galleryCount,
        successfulGalleries: galleryCount, // Başarılı olanları varsayalım
        completedAt: new Date().toLocaleString('tr-TR'),
        fileSize: (fs.statSync(filePath).size / 1024).toFixed(2) + ' KB'
      };
      
      seleniumLogs.push(`[${new Date().toISOString()}] Sonuç dosyası oluşturuldu: ${phoneCount} telefon, ${galleryCount} galeri`);
    }
  } catch (error) {
    seleniumLogs.push(`[${new Date().toISOString()}] Sonuç dosyası kontrol hatası: ${error.message}`);
  }
}

// Sunucu başlatma
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Express sunucusu ${PORT} portunda başlatıldı!`);
  console.log(`📱 Selenium Telefon Çekme Sistemi hazır!`);
  console.log(`🌐 Web arayüzü: http://localhost:${PORT}`);
  console.log(`📄 Sonuç indirme: http://localhost:${PORT}/download/tum-turkiye-numaralar.txt`);
  
  // Başlangıç logları
  seleniumLogs.push(`[${new Date().toISOString()}] Express sunucusu başlatıldı - Port: ${PORT}`);
  
  // Mevcut sonuç dosyasını kontrol et
  checkResultFile();
});