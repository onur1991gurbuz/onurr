# KodAtölye 5 — 5. Sınıf Kodlama ve Algoritma Platformu

5. sınıf Bilişim Teknolojileri ve Yazılım dersi için etkileşimli algoritma dersleri, blok kodlama labirenti, 0-1 ikili sayı ve piksel şifre çözücüsü, hata ayıklama (Böcek Avcısı) ve mantık kapıları bulmacaları sunan web platformu.

## GitHub Pages ile Sorunsuz Yayınlama

Bu proje `.github/workflows/deploy.yml` iş akışı ve göreceli (`base: './'`) derleme ayarlarıyla GitHub Pages için hazır gelir:

1. Tüm dosyaları GitHub deponuza yükleyin (`main` veya `master` dalına).
2. GitHub deponuzda **Settings → Pages** sayfasını açın.
3. **Build and deployment → Source** seçeneğini **GitHub Actions** olarak seçin.
4. İş akışı otomatik olarak `npm run build` komutunu çalıştırıp `dist/index.html` dosyasını oluşturacak ve sitenizi yayınlayacaktır.

## Yerel Çalıştırma ve Derleme

```bash
npm install
npm run dev
```

Doğrudan statik `dist/index.html` çıktısı almak için:

```bash
npm run build
```
