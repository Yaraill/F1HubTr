# 🏎️ F1HubTr — Formula 1 Canlı İstatistik & Pist Rehberi

F1HubTr, Formula 1 severler için geliştirilmiş, canlı yarış takipleri, güncel sürücü ve takım puan durumları, pist detayları ve anlık F1 haberlerini barındıran çift dilli (TR/EN) interaktif bir web kontrol panelidir (dashboard).

**Canlı Demo:** [https://f1hubtr.netlify.app/](https://f1hubtr.netlify.app/)

---

## 🌟 Özellikler (Features)

*   **🌓 Dinamik Tema Desteği:** Tek bir tıkla karanlık (dark) ve aydınlık (light) mod arasında geçiş; tercih tarayıcı belleğinde (localStorage) saklanır.
*   **🇹🇷 / 🇬🇧 Çift Dil Desteği:** Türkçe ve İngilizce dil seçenekleri ile tüm dinamik içerikler dahil tam yerelleştirme.
*   **⏳ Sıradaki Yarış Geri Sayımı:** Bir sonraki yarış haftasonuna kalan gün, saat, dakika ve saniyeleri gösteren canlı sayaç.
*   **🏁 İnteraktif Pist Rehberi:** Sezonun tüm pistlerinin resmi haritaları, uzunlukları, viraj sayıları, ikonik viraj isimleri ve haftasonu seans programları.
*   **🏆 Detaylı Sürücü ve Takım Kartları:** Pilotların ve markaların üzerine tıklayarak kariyer galibiyetleri, podyumları, yaşları ve logoları gibi detaylı istatistiklere erişim.
*   **📻 Haftanın Telsizi (Team Radio):** Canlı telsiz dalgası animasyonu eşliğinde haftanın ikonik telsiz konuşmaları.
*   **📰 Anlık F1 Haberleri:** Motorsport RSS beslemesi üzerinden çekilen en güncel 4 haber ve görselleri.

---

## 🛠️ Kullanılan Teknolojiler (Tech Stack)

### **Frontend**
*   HTML5 (Semantik Yapı)
*   Vanilla CSS3 (Özel cam efekti/Glassmorphism & Değişkenli Tema Sistemi)
*   JavaScript (ES6+, Dinamik DOM Yönetimi)

### **Backend**
*   Node.js & Express (API ve RSS Servis Yönetimi)
*   Axios (Ergast F1 API Bağlantısı)
*   RSS Parser (Haber Kaynağı Ayrıştırıcısı)

---

## 🚀 Yerel Kurulum (Local Setup)

Projeyi kendi bilgisayarınızda çalıştırmak için aşağıdaki adımları takip edebilirsiniz:

1.  **Projeyi Klonlayın:**
    ```bash
    git clone https://github.com/KULLANICI_ADIN/F1HubTr.git
    cd F1HubTr
    ```

2.  **Bağımlılıkları Yükleyin:**
    ```bash
    npm install
    ```

3.  **Yerel Sunucuyu Başlatın:**
    ```bash
    npm start
    ```
    Sunucu varsayılan olarak `http://localhost:3000` adresinde çalışacaktır. Tarayıcınızdan bu adrese giderek projeyi görüntüleyebilirsiniz.

---

## 🌎 Canlı Yayın (Deployment)

*   **Frontend:** [Netlify](https://www.netlify.com/) platformu üzerinde statik olarak barındırılmaktadır.
*   **Backend:** [Render](https://render.com/) üzerinde serverless/web service olarak çalıştırılmaktadır.

---

## 📜 Yasal Uyarı (Disclaimer)

Bu proje tamamen Formula 1 hayranları için geliştirilmiş kar amacı gütmeyen kişisel bir çalışmadır. Formula 1 şirketler grubu, FIA veya bağlı kuruluşlarla hiçbir resmi bağı yoktur. Formula 1® markası, Formula One World Championship Limited'in tescilli markasıdır.

---

## 👨‍💻 Geliştirici
*   **Yaraill** — *Tasarım ve Yazılım*

---
© 2025 F1HubTr. Tüm Hakları Saklıdır.
