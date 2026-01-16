
# MacFit KDS API

## Proje Açıklaması

MacFit Yeni Şube Lokasyon Karar Destek Sistemi (KDS) API'si, yeni şube açılış kararları için veri analizi ve risk değerlendirmesi yapan bir RESTful API servisidir.

## Senaryo

Bu sistem, MacFit'in yeni şube açılış kararlarını desteklemek için:
- Aday şube lokasyonlarının analizini yapar
- Nüfus, rakip sayısı, genç nüfus yüzdesi gibi kriterlere göre skorlama yapar
- ROI (Return on Investment) hesaplamaları yapar
- İş kurallarına göre risk değerlendirmesi yapar ve öneriler sunar

**Karar Destek Süreci:**
1. Aday şube lokasyonları veritabanına eklenir
2. Her lokasyon için KDS (Karar Destek Sistemi) skoru hesaplanır
3. İş kuralları (nüfus, rakip riski) kontrol edilir
4. ROI analizi yapılır
5. Yatırım kararı için öneriler sunulur

## Kurulum

### Gereksinimler
- Node.js (v16 veya üzeri)
- MySQL (v5.7 veya üzeri)
- npm veya yarn

### Adımlar

1. **Projeyi klonlayın veya indirin**
   ```bash
   cd macfit-sunucu
   ```

2. **Bağımlılıkları kurun**
   ```bash
   npm install
   ```

3. **Veritabanı ayarlarını yapın**
   - MySQL'de `macfit_kds` veritabanını oluşturun
   - `.env.example` dosyasını kopyalayıp `.env` olarak kaydedin
   - `.env` dosyasındaki veritabanı bilgilerini güncelleyin

4. **Veritabanı şemasını oluşturun**
   ```sql
   CREATE DATABASE macfit_kds;
   
   USE macfit_kds;
   
   CREATE TABLE aday_subeler (
       id INT PRIMARY KEY AUTO_INCREMENT,
       nufus INT,
       rakip_sayisi_1km INT,
       genc_nufus_yuzde DECIMAL(5,2),
       yatirim_maliyeti DECIMAL(12,2),
       adres VARCHAR(255),
       sehir VARCHAR(100),
       ilce VARCHAR(100),
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
       updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
   );
   
   CREATE TABLE sube_performans (
       id INT PRIMARY KEY AUTO_INCREMENT,
       sube_id INT,
       ortalama_aylik_ciro DECIMAL(12,2),
       uye_sayisi INT,
       aylik_gelir DECIMAL(12,2),
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
       updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
   );
   ```

5. **Sunucuyu başlatın**
   ```bash
   # Development mode (nodemon ile)
   npm run dev
   
   # Production mode
   npm start
   ```

## API Endpoints

### Base URL
```
http://localhost:3001/api
```

### Endpoints Listesi

#### 1. API Bilgisi
- **GET** `/api`
  - API bilgilerini döner

#### 2. Aday Şubeler (Gyms)

- **GET** `/api/gyms`
  - Tüm aday şubeleri listeler
  - **Response 200**: Başarılı
  
- **GET** `/api/gyms/:id`
  - ID'ye göre aday şube detaylarını getirir
  - **Response 200**: Başarılı
  - **Response 404**: Aday şube bulunamadı

- **POST** `/api/gyms`
  - Yeni aday şube oluşturur
  - **Body**: `{ nufus, rakip_sayisi_1km, genc_nufus_yuzde, yatirim_maliyeti, adres, sehir, ilce }`
  - **Response 201**: Başarılı oluşturma
  - **Response 400**: Validasyon hatası veya iş kuralı ihlali (nüfus yetersiz)

- **PUT** `/api/gyms/:id`
  - Aday şube bilgilerini günceller
  - **Body**: Güncellenecek alanlar (kısmi güncelleme desteklenir)
  - **Response 200**: Başarılı güncelleme
  - **Response 400**: İş kuralı ihlali (nüfus yetersiz)
  - **Response 404**: Aday şube bulunamadı

- **DELETE** `/api/gyms/:id`
  - Aday şubeyi siler
  - **Response 200**: Başarılı silme
  - **Response 404**: Aday şube bulunamadı

- **GET** `/api/gyms/:id/analyze`
  - Aday şube için KDS analizi yapar
  - Skorlama, ROI hesaplama ve risk değerlendirmesi yapar
  - **Response 200**: Analiz başarılı
  - **Response 400**: İş kuralı ihlali (nüfus yetersiz veya rakip riski yüksek)
  - **Response 404**: Aday şube bulunamadı

## İş Kuralları

Projede **2 ana iş kuralı senaryosu** uygulanmaktadır:

### Senaryo A: Nüfus Gereksinimi (Population Requirement)

**Kural Tanımı:**
- `nufus` değeri 10.000'den az olan bölgeler için şube açılış analizi engellenir.
- Bu kural, yetersiz müşteri potansiyeli olan bölgelerdeki yatırımları önler.

**Uygulama:**
- **Middleware:** `checkPopulationRequirement` (`middlewares/businessRules.js`)
- **Uygulandığı Endpoint'ler:**
  - `POST /api/gyms` (yeni aday şube oluşturma)
  - `PUT /api/gyms/:id` (aday şube güncelleme - nüfus değişirse)
  - `GET /api/gyms/:id/analyze` (analiz yapma)
- **Hata Durumu:** 400 Bad Request
- **Hata Detayı:**
  ```json
  {
    "success": false,
    "message": "Şube açılış analizi engellendi: Nüfus yetersiz",
    "details": {
      "business_rule": "Population Requirement (Scenario A)",
      "nufus": 5000,
      "minimum_gereksinim": 10000,
      "durum": "Yetersiz Nüfus"
    }
  }
  ```

### Senaryo B: Rakip Risk Değerlendirmesi (Competitor Risk Assessment)

**Kural Tanımı:**
- Eğer aday şubenin bulunduğu bölgede `rakip_sayisi_1km` 5'ten fazlaysa **VE** hesaplanan KDS puanı 50'nin altındaysa, yatırım "Çok Riskli" olarak reddedilir.
- Bu kural, yüksek rekabet yoğunluğu ve düşük potansiyel kombinasyonunda yatırımı engeller.

**Uygulama:**
- **Middleware:** `checkCompetitorRisk` (`middlewares/businessRules.js`)
- **Uygulandığı Endpoint:**
  - `GET /api/gyms/:id/analyze` (analiz yapma)
- **Hesaplama:**
  - KDS Skoru: `(nufus * genc_nufus_yuzde) / (rakip_sayisi_1km + 1)`
  - Eşik Değerler: `rakip_sayisi_1km > 5` **VE** `kds_score < 50`
- **Hata Durumu:** 400 Bad Request
- **Hata Detayı:**
  ```json
  {
    "success": false,
    "message": "Yatırım reddedildi: Çok Riskli (Competitor Risk Rule)",
    "details": {
      "business_rule": "Competitor Risk Assessment (Scenario B)",
      "rakip_sayisi_1km": 8,
      "kds_score": 42.5,
      "risk_seviyesi": "Çok Riskli",
      "rule_threshold": {
        "max_competitors": 5,
        "min_score": 50
      }
    }
  }
  ```

## Response Formatı

### Başarılı Response
```json
{
  "success": true,
  "message": "İşlem başarılı",
  "data": { ... }
}
```

### Hata Response
```json
{
  "success": false,
  "message": "Hata mesajı",
  "details": { ... }
}
```

## .env Yapılandırması

`.env` dosyanızı şu şekilde yapılandırın (`.env.example` dosyasını referans alarak):

```env
PORT=3001
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=your_password_here
DB_NAME=macfit_kds
```

## ER Diagram

Veritabanı şema diyagramı `docs/er-diagram.png` dosyasında bulunmaktadır.

**Not:** Bu dosya bir placeholder olarak oluşturulmuştur. Gerçek ER diyagramını oluşturmak için:
- MySQL Workbench kullanarak "Database > Reverse Engineer" özelliğini kullanabilirsiniz
- [dbdiagram.io](https://dbdiagram.io) gibi online araçlar kullanabilirsiniz
- Diğer ER diagram araçlarını kullanabilirsiniz

Oluşturduğunuz PNG dosyasını `docs/er-diagram.png` olarak kaydedin.

## Demo Frontend (public/)

Proje, REST API'nin test edilmesi için minimal bir demo arayüzü içermektedir. `public/` klasöründe bulunan bu arayüz sadece gösterim amaçlıdır.

**Önemli Notlar:**
- Bu arayüz sadece **demonstrasyon** amaçlıdır ve sistemin ana bileşeni değildir
- Sistemin çekirdeği **REST API** ve **KDS (Karar Destek Sistemi)** mantığıdır
- `public/` klasörü kasıtlı olarak **minimal** tutulmuştur (pure HTML/CSS/JS, framework yok)
- API mimarisini etkilemez; tüm iş mantığı backend'de çalışır

**Demo Arayüz Özellikleri:**
- `index.html` - Ana sayfa ve API endpoint bilgileri
- `analyze.html` - Lokasyon analizi yapma formu
- `style.css` - Minimal ve temiz CSS stilleri
- `app.js` - Form gönderimi ve API çağrılarını yöneten JavaScript

**Kullanım:**
Sunucu başlatıldıktan sonra tarayıcınızda `http://localhost:3001` adresine giderek demo arayüzüne erişebilirsiniz.

## Proje Yapısı

```
macfit-sunucu/
├── app.js                  # Ana uygulama dosyası (entry point)
├── package.json
├── .env.example            # Environment değişkenleri örneği
├── .gitignore
├── README.md
├── docs/
│   └── er-diagram.png      # ER diyagramı (placeholder)
├── public/                 # Demo frontend (minimal UI)
│   ├── index.html          # Ana sayfa
│   ├── analyze.html        # Analiz formu
│   ├── style.css           # CSS stilleri
│   └── app.js              # Frontend JavaScript
├── db/
│   └── mysql_connect.js    # Veritabanı bağlantısı
├── controllers/
│   └── gymController.js    # İş mantığı ve request/response yönetimi
├── models/
│   └── gymModel.js         # Veritabanı sorguları (sadece DB işlemleri)
├── routers/
│   ├── index.js            # Route aggregator
│   └── gym.js              # Gym entity routes
├── middlewares/
│   ├── businessRules.js    # İş kuralı middleware'leri (Scenario A & B)
│   └── errorHandler.js     # Global error handler (en sonda)
└── utils/
    ├── response.js         # Standard response helper (success, created, error)
    ├── errors.js           # APIError class
    └── kdsCalculator.js    # KDS skor ve ROI hesaplama fonksiyonları
```

## Teknolojiler

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL2** - MySQL database driver
- **dotenv** - Environment variables
- **cors** - Cross-Origin Resource Sharing

## Submission Note

**ÖNEMLİ:** Projeyi ZIP olarak gönderirken şu dosya/klasörleri **DİKKATE ALMAYIN / DAHİL ETMEYİN:**
- `node_modules/` - Bağımlılıklar ZIP'e dahil edilmemelidir
- `.git/` - Git versiyon kontrol klasörü
- `.env` - Hassas bilgiler içerdiği için dahil edilmemelidir

Sadece kaynak kod dosyaları, `.env.example`, `README.md`, `.gitignore`, ve `docs/` klasörü ZIP'e dahil edilmelidir.

## Lisans

ISC
>>>>>>> 4e0ef21 (Initial commit: MacFit KDS API)
