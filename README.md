# 🚌 Gezi Takip

Okul gezileri için küçük bir web uygulaması. Öğretmen **tek bir karekod** gösterir ya da **kısa bir bağlantı** söyler (örn. `gezi-takip.onrender.com/K7M3P`). Öğrenciler kodu okutur veya bağlantıyı tarayıcıya yazar, adını yazar, konum iznini verir. Öğretmen bundan sonra:

- tüm öğrencileri **haritada canlı** görür (son görülme, uzaklık, pil durumu),
- **herkese** ya da **tek bir öğrenciye** mesaj gönderir,
- öğrencilerin cevaplarını ve **🆘 YARDIM** çağrılarını sesli uyarıyla alır,
- öğrencinin konumuna **Google Haritalar ile yol tarifi** alır.

**Telefon numarası hiçbir yerde kullanılmaz ve görünmez.** Kimsenin uygulama indirmesi ya da hesap açması gerekmez; her şey tarayıcıda çalışır.

---

## 1) Kurulum (bir kerelik, ~10 dakika, ücretsiz)

Uygulamanın internette çalışması için ücretsiz [Render](https://render.com) hizmetini kullanıyoruz.

1. https://render.com adresinde **GitHub hesabınızla** ücretsiz kayıt olun.
2. Sağ üstten **New → Blueprint** seçin.
3. `canogr/denemeler` deposunu seçin (izin isterse GitHub'da bu depoya erişim verin).
   Dal (branch) sorulursa uygulamanın bulunduğu dalı seçin.
4. Render `render.yaml` dosyasını otomatik okur → **Apply / Deploy** deyin.
5. 1–2 dakika sonra size `https://gezi-takip-xxxx.onrender.com` gibi bir adres verir.
6. **Öğretmen şifreniz:** Render'da servise tıklayın → **Environment** sekmesi → `ADMIN_KEY` değeri.
   (İsterseniz burada daha kolay bir şifreyle değiştirebilirsiniz; kaydedince servis yeniden başlar.)

> Kendi bilgisayarınızda denemek için: `node server.js` → http://localhost:3000/ogretmen
> (şifre terminalde yazar). Telefondan erişim için gerçek bir sunucu (Render) gerekir.

## 2) Gezi günü

**Öğretmen:**
1. Telefonunuzdan `https://…onrender.com/ogretmen` adresini açın, şifreyi girin.
2. Konum ve bildirim izni sorulursa **izin verin** (öğrencilere olan uzaklığınızı görmek için).
3. **Karekod** sekmesini öğrencilere gösterin (ya da **Yazdır** ile kâğıda basın).
   Karekodun altında **kısa bağlantı** ve **5 harfli gezi kodu** yazar. Karekodu okutamayan öğrenci bağlantıyı tarayıcıya yazabilir
   (büyük/küçük harf fark etmez) ya da sadece site adresine girip gezi kodunu yazabilir.
4. Öğrenciler katıldıkça listede ve haritada belirir.

**Öğrenci:**
1. Kamerayla karekodu okutur **veya** kısa bağlantıyı tarayıcıya yazar.
2. Adını yazar, onay kutusunu işaretler, **Katıl ve konumu paylaş**'a basar.
3. Konum (ve varsa bildirim) iznine **İzin Ver** der.
4. **Sayfayı açık bırakır.** Mesajlar sesli/titreşimli gelir; cevap yazabilir; kaybolursa kırmızı **YARDIM** düğmesine basar.

**Gezi bitince:** Karekod sekmesi → **Geziyi bitir ve tüm verileri sil**.

## Renkler (öğretmen paneli)

| Renk | Anlamı |
|---|---|
| 🟢 Yeşil | Canlı: konum düzenli geliyor |
| 🟠 Turuncu | Konum bekleniyor / eski konum / sayfa arka planda |
| 🔴 Kırmızı | 3 dakikadır bağlantı yok, konum izni kapalı ya da **YARDIM** istedi |
| ⚪ Gri | Öğrenci paylaşımı kendisi durdurdu |

## ⚠️ Bilmeniz gerekenler

- **Tarayıcı arka plandayken konum durabilir.** Özellikle iPhone'larda öğrenci başka uygulamaya geçerse veya ekran uzun süre kilitli kalırsa konum gönderimi durur. Sayfayı tekrar açınca kendiliğinden devam eder. Panel bunu turuncu/kırmızı ile gösterir. Öğrencilere "sayfayı kapatmayın" diye hatırlatın.
- **Ücretsiz Render sunucusu** 15 dakika hiç kullanılmazsa uyur; ilk açılış ~1 dakika sürebilir. Geziden önce paneli bir kez açın. Öğrenciler bağlıyken sunucu uyumaz.
- Sunucu yeniden başlarsa öğrenciler **otomatik olarak geri bağlanır**. Ancak eski mesaj geçmişi silinebilir.
- Konum doğruluğu telefona göre değişir (açık havada ±5–20 m, kapalı alanda daha kötü).
- **Gizlilik:** Konum yalnızca öğrenci onay verince ve sayfa açıkken gönderilir. Öğrenci istediği zaman "Geziden ayrıl" ile durdurabilir. Veriler sadece sizin sunucunuzda tutulur ve "Geziyi bitir" ile tamamen silinir. Velilere önceden bilgi vermeniz iyi olur.

## Teknik

- Bağımlılık yok: Node.js 18+ (`server.js`), arayüz `public/` içinde. Harita: Leaflet + OpenStreetMap.
- Ayarlar (ortam değişkenleri): `ADMIN_KEY` (öğretmen şifresi), `TRIP_CODE` (isteğe bağlı; kendi gezi kodunuz, örn. `GEZI7`), `PORT`, `DATA_FILE`.
- `TRIP_CODE` verilmezse kod şifreden türetilir; bu yüzden sunucu yeniden başlasa da değişmez. "Geziyi bitir" yeni bir kod üretir.
- Yanlış kod denemeleri sınırlıdır (aynı adresten 10 dakikada 30 deneme).
- Anlık iletişim için Server-Sent Events kullanılır. Öğrenciler ~10 saniyede bir konum, 30 saniyede bir "buradayım" sinyali gönderir.
