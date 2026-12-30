# Muhammet Veli Yılmaz

Kişisel portfolyo sitem. İşlerimi, deneyimimi ve iletişim bilgilerimi tek sayfada gösteriyor.

**Site:** https://mammiman.github.io/about-me/ (İngilizcesi: https://mammiman.github.io/about-me/en/)

## Nasıl çalışıyor

Bütün içerik `content.json` dosyasında, İngilizce yazılar `content.en.json` dosyasında duruyor. `build.mjs` bunu okuyup `dist/` klasörüne statik bir site üretiyor. Çatı kullanmadım: HTML, CSS ve JavaScript, sallanan kart için de three.js var.

## Çalıştırma

```
npm install
npm run build
npm run serve
```

Site `http://localhost:4173` adresinde açılır. Testler için `npm test`.

## Lisans

Kart, imleç, parlayan yazı ve arka plan efektleri [React Bits](https://reactbits.dev) bileşenlerinden uyarlandı. Lisansı `LICENSE-react-bits.md` dosyasında (MIT + Commons Clause).

Projelerin ekran görüntüleri ve logolar sahiplerine aittir.
