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
4. Render sizden iki değer ister:
   - `ADMIN_KEY` → **öğretmen şifreniz** (sadece siz bileceksiniz).
   - `TRIP_CODE` → **sabit gezi kodu**, örn. `GEZI7`. 5 harf/rakam önerilir, Türkçe harf yazsanız da olur (Ş→S, İ→I).
     **Bu kod hiç değişmez**, karekod ve afiş hep aynı kalır.
5. **Apply / Deploy** deyin. 1–2 dakika sonra size `https://gezi-takip-xxxx.onrender.com` gibi bir adres verilir.
6. Öğrenci bağlantınız: `https://gezi-takip-xxxx.onrender.com/GEZI7`. Bunu isterseniz tinyurl.com ile kısaltın
   (örn. `tinyurl.com/okulgezisi`). Kısa bağlantı **kodlu adrese** yönlendirmeli.
7. Panel → **Karekod** sekmesi → kısa bağlantıyı kutuya yazın → **🖨️ A4 afiş yazdır**.
   Afişte karekod, kısa bağlantı, büyük harflerle gezi kodu ve öğrenci için 4 adımlık talimat bulunur.
   Karekod doğrudan sitenize gider; tinyurl kapansa bile afişteki karekod çalışmaya devam eder.

> Kendi bilgisayarınızda denemek için: `node server.js` → http://localhost:3000/ogretmen
> (şifre ve öğrenci bağlantısı terminalde yazar). Telefondan erişim için gerçek bir sunucu (Render) gerekir.

## 2) Gezi günü

**Öğretmen:**
1. Telefonunuzdan `https://…onrender.com/ogretmen` adresini açın, şifreyi girin.
2. Konum ve bildirim izni sorulursa **izin verin** (öğrencilere olan uzaklığınızı görmek için).
3. Öğrencilere afişteki karekodu okutun (otobüse asılı A4 ya da paneldeki **Karekod** sekmesi).
   Karekodu okutamayan öğrenci kısa bağlantıyı tarayıcıya yazabilir ya da sadece site adresine girip gezi kodunu yazabilir.
   Büyük/küçük harf fark etmez.
4. Öğrenciler katıldıkça listede ve haritada belirir.

**Öğrenci:**
1. Kamerayla karekodu okutur **veya** kısa bağlantıyı tarayıcıya yazar.
2. Adını yazar, onay kutusunu işaretler, **Katıl ve konumu paylaş**'a basar.
3. Konum (ve varsa bildirim) iznine **İzin Ver** der.
4. **Sayfayı açık bırakır.** Mesajlar sesli/titreşimli gelir; cevap yazabilir; kaybolursa kırmızı **YARDIM** düğmesine basar.

**Gezi bitince:** Karekod sekmesi → **Geziyi bitir ve tüm verileri sil**. Öğrenci, konum ve mesaj kayıtları silinir.
**Gezi kodu ve afiş aynı kalır**, bir sonraki gezide de kullanabilirsiniz.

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
- Ayarlar (ortam değişkenleri): `ADMIN_KEY` (öğretmen şifresi), `TRIP_CODE` (sabit gezi kodu, örn. `GEZI7`), `PORT`, `DATA_FILE`.
- `TRIP_CODE` verilmezse kod şifreden türetilir. Gezi kodu hiçbir durumda kendiliğinden değişmez; değiştirmek için Render'da `TRIP_CODE` değerini değiştirin (eski afiş çalışmaz olur).
- Yanlış kod denemeleri sınırlıdır (aynı adresten 10 dakikada 30 deneme).
- Anlık iletişim için Server-Sent Events kullanılır. Öğrenciler ~10 saniyede bir konum, 30 saniyede bir "buradayım" sinyali gönderir.
