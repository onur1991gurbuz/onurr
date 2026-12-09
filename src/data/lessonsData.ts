export interface LessonTopic {
  id: string;
  number: string;
  title: string;
  summary: string;
  duration: string;
  keyTakeaway: string;
}

export const LESSON_TOPICS: LessonTopic[] = [
  {
    id: 'algorithm',
    number: '01',
    title: 'Algoritma ve Sıralı Adımlar',
    summary: 'Bir problemi çözmek veya bir işi tamamlamak için izlediğimiz açık, net ve sıralı adımlar dizisine algoritma denir.',
    duration: '5 dk etkileşim',
    keyTakeaway: 'Adımların sırası değişirse sonuç da değişir. Bilgisayarlar tahmin yapamaz, sadece verilen sırayı takip eder.',
  },
  {
    id: 'flowchart',
    number: '02',
    title: 'Akış Şeması Sembolleri',
    summary: 'Algoritmaları herkesin kolayca anlayabilmesi için geometrik şekillerle çizdiğimiz görsel haritalara akış şeması denir.',
    duration: '5 dk etkileşim',
    keyTakeaway: 'Her şeklin özel bir görevi vardır: Elips başlatır/bitirir, dikdörtgen işlem yapar, baklava dilimi karar verir.',
  },
  {
    id: 'loops',
    number: '03',
    title: 'Döngüler (Tekrarlama)',
    summary: 'Aynı komutu 10 kez alt alta yazmak yerine "10 kez tekrarla" demek kodumuzu kısaltır ve hata riskini azaltır.',
    duration: '4 dk etkileşim',
    keyTakeaway: 'Döngüler tekrar eden örüntüleri yakalayarak daha az kodla daha çok iş yapmamızı sağlar.',
  },
  {
    id: 'conditions',
    number: '04',
    title: 'Koşullar (Eğer / Değilse)',
    summary: 'Programlar karşılaştıkları duruma göre farklı kararlar verebilir. Buna koşullu dallanma denir.',
    duration: '5 dk etkileşim',
    keyTakeaway: 'EĞER koşul doğruysa ilk yol izlenir, DEĞİLSE ikinci yol izlenir.',
  },
  {
    id: 'binary',
    number: '05',
    title: 'İkili Sayı Sistemi (0 ve 1)',
    summary: 'Bilgisayarların içinde yalnızca elektrik var (1) ve elektrik yok (0) sinyalleri bulunur. Tüm yazılar ve resimler 0 ve 1 ile saklanır.',
    duration: '5 dk etkileşim',
    keyTakeaway: 'Her 0 veya 1 basamağına "bit" denir. Açık/kapalı anahtarlarla her sayıyı ve pikseli gösterebiliriz.',
  },
];

export interface FlowchartShapeInfo {
  id: 'oval' | 'parallelogram' | 'rect' | 'diamond';
  name: string;
  role: string;
  example: string;
}

export const FLOWCHART_SHAPES: FlowchartShapeInfo[] = [
  {
    id: 'oval',
    name: 'Elips (Başla / Bitir)',
    role: 'Algoritmanın başlangıç ve bitiş noktasını gösterir.',
    example: 'Örnek: "Başla" veya "Bitir"',
  },
  {
    id: 'parallelogram',
    name: 'Paralelkenar (Girdi / Çıktı)',
    role: 'Kullanıcıdan bilgi almayı veya ekrana sonuç yazdırmayı gösterir.',
    example: 'Örnek: "Sınav notunu gir" veya "Sonucu yazdır"',
  },
  {
    id: 'rect',
    name: 'Dikdörtgen (İşlem)',
    role: 'Hesaplama, atama veya fiziksel eylem adımlarını gösterir.',
    example: 'Örnek: "Toplam = Sayı1 + Sayı2"',
  },
  {
    id: 'diamond',
    name: 'Baklava Dilimi (Karar / Koşul)',
    role: 'Evet veya Hayır cevabı olan bir soru sorarak akışı ikiye ayırır.',
    example: 'Örnek: "Not >= 50 mi?" (Evet / Hayır)',
  },
];
