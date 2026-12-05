# 🏢 Blok360 — Akıllı Apartman & Site Yönetim Sistemi

**Blok360 (Güneş Sitesi)**, klasik apartman yönetim yazılımlarındaki karmaşık muhasebe tablolarını modern **Liquid Glass** (buzlu cam) arayüz estetiği ve canlı veritabanı mimarisiyle birleştiren tam kapsamlı bir site yönetim platformudur.

![React](https://img.shields.io/badge/React-18+-1c1b18?style=for-the-badge&logo=react&logoColor=e5a93b)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-1c1b18?style=for-the-badge&logo=typescript&logoColor=e5a93b)
![ASP.NET Core](https://img.shields.io/badge/ASP.NET_Core-Web_API-1c1b18?style=for-the-badge&logo=dotnet&logoColor=e5a93b)
![SQL Server](https://img.shields.io/badge/SQL_Server-2022-1c1b18?style=for-the-badge&logo=microsoftsqlserver&logoColor=e5a93b)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-1c1b18?style=for-the-badge&logo=tailwindcss&logoColor=e5a93b)

---

## ✨ Öne Çıkan Özellikler ve Modüller

### 🔐 Çift Rol Tabanlı Erişim ve Güvenlik
* **Yönetici Paneli:** Finansal kasa yönetimi, toplu aidat tanımlama, arıza süreç takibi, bina takvimi ve duyuru yayınlama yetkileri.
* **Daire Sakini Portalı:** Kişisel aidat borcu görüntüleme, ödeme bildirimi gönderme, arıza kaydı oluşturma ve bina duyurularını takip etme.
* **JWT Oturum Yönetimi:** Rol bazlı yetkilendirme ve kalıcı oturum kontrolü.

### 📊 Genel Bakış & Finansal Tahsilat Simülatörü
* **Canlı KPI Kartları:** Net kasa bakiyesi, aylık aidat tahsilat oranı, zamanında ödeme performansı ve açık arıza sayaçları.
* **6 Aylık Gelir & Gider Analizi:** Dönemsel tahsilat ve ortak alan giderlerinin karşılaştırmalı grafik görünümü.
* **What-If Tahsilat Simülatörü:** Gecikmiş alacakların yüzdelik tahsilat ihtimaline göre dönem sonu bütçe hedefini anlık hesaplayan etkileşimli projeksiyon çubuğu.

### 💰 Aidat, Kasa & Antetli Evrak Arşivi
* **Tek Tıkla Tahsilat & Toplu Borçlandırma:** Tüm dolu dairelere tek seferde yeni dönem aidatı tanımlama ve tahsil edilen ödemeleri otomatik olarak kasa gelirine işleme.
* **Evrak Tepsisi & Resmi Makbuz Önizlemesi:** Aidat tahsilat makbuzları ve yüklenici bakım teklifleri için antetli belge görünümü, onay damgası ve doğrudan yazdırma (`Ctrl + P`) desteği.

### 📂 Dosya Tabanlı Arıza & Talep Takibi
* Fiziksel dosya kulakçığı tasarımına sahip arıza kartları (`Açık`, `İşlemde`, `Çözüldü`).
* Tamamlanan taleplerin tek tıkla yeşil **Çözüldü** durumuna geçirilmesi ve yönetici müdahale notu eklenmesi.

### 📅 İki Kolonlu Bina Takvimi & Duyurular
* **Aylık / Haftalık / Ajanda Görünümü:** Genel kurul toplantıları, asansör bakımları, temizlik ve aidat son ödeme günleri için renk kodlu takvim ızgarası.
* **Masa Takvimi Gün Müfettişi:** Seçili günün saatli etkinlik programı ve işaretlenebilir yönetici yapılacaklar listesi.

### 🚗 Akıllı Site Ekosistemi & Yol Haritası
* **Otopark & Ziyaretçi Kontrolü:** Daire bazlı plaka eşleştirmesi, park yeri doluluk takibi ve misafir araç giriş-çıkış kayıtları.
* **Oylama & Karar Defteri:** Ortak alan tadilatları ve bütçe kararları için daire bazlı dijital anket sistemi.
* **Sayaç & Personel Yönetimi:** Merkezi ısı pay ölçer tüketim özeti ve site personeli vardiya çizelgesi.
* **Komşu Usta & Hizmet Öneri Sistemi *(Planlanan)*:** Daire sakinlerinin evlerine çağırdıkları tesisatçı, elektrikçi ve kombi servislerini hizmet sonrası puanlayıp komşularına önerebileceği site içi güven rehberi.

---

## 🛠️ Teknoloji Yığını

| Katman | Teknolojiler |
| :--- | :--- |
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, Lucide Icons |
| **Tasarım Dili** | Liquid Glass UI (Sıcak Krem-Kehribar `#e5a93b` & Koyu Kömür `#1c1b18`) |
| **Backend** | ASP.NET Core Web API (.NET 8/9), Entity Framework Core, Swagger |
| **Kimlik Doğrulama** | JWT (JSON Web Token) Bearer Authentication |
| **Veritabanı** | Microsoft SQL Server (`.\SQLEXPRESS` — `Blok360DB`) |

### 🗄️ Veritabanı Mimarisi (`Blok360DB`)
Sistem ilişkisel 6 temel tablo üzerinde çalışır:
* `Daireler` — Blok, daire no, kat, m², ikamet durumu, sakin bilgileri, araç plakası ve güncel borç.
* `Kullanicilar` — Rol bazlı (`Yönetici` / `Daire Sakini`) giriş hesapları ve daire eşleştirmeleri.
* `AidatHareketleri` — Dönem bazlı borçlandırma, ödeme durumu ve tahsilat tarihleri.
* `KasaIslemleri` — Onaylı gelir ve ortak alan gider hareketleri.
* `ArizaTalepleri` — Kategori, öncelik seviyesi, durum akışı ve yönetici çözüm notları.
* `Duyurular` — Site geneli duyurular ve takvim etkinlikleri.

---

## 📁 Proje Yapısı

```text
Blok360/
├── Blok360.API/                 # ASP.NET Core Web API Backend
│   ├── Controllers/             # Auth, Dashboard, Apartments, Dues, Ledger, Tickets, Announcements
│   ├── Data/                    # Blok360DbContext & otomatik EnsureCreated Seed (DbInitializer)
│   ├── Models/                  # Veritabanı Entity sınıfları
│   ├── appsettings.json         # SQL Server bağlantı ve JWT ayarları
│   └── Program.cs               # CORS, JWT, Swagger ve API yapılandırması
├── src/                         # React + TypeScript Frontend
│   ├── components/              # Liquid Glass UI bileşenleri, Takvim, Arıza Dosyaları, Simülatör
│   ├── services/                # Merkezi REST API istemcisi (api.ts)
│   └── styles/                  # Özel cam efektleri ve yazdırma (@media print) stilleri
└── .env                         # VITE_API_URL yapılandırması
