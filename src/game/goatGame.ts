import type { LngLat } from '../routing/dijkstra';

import angoraPamukImg from '../assets/images/goat_angora_pamuk_1796068040472.jpg';
import kivircikDekanImg from '../assets/images/goat_kivircik_dekan_1796068040560.jpg';
import tohumcuZipzipImg from '../assets/images/goat_tohumcu_zipzip_1796068041290.jpg';
import kitapkurduOglakImg from '../assets/images/goat_kitapkurdu_oglak_1796068041613.jpg';
import ressamSakalImg from '../assets/images/goat_ressam_sakal_1796068041801.jpg';
import hekimKarabasImg from '../assets/images/goat_hekim_karabas_1796068041754.jpg';
import suUrunleriImg from '../assets/images/goat_su_urunleri_1796068407947.jpg';
import sutKopukImg from '../assets/images/goat_sut_kopuk_1796068623806.jpg';
import toprakKasifImg from '../assets/images/goat_toprak_kasif_1796068625050.jpg';
import notaliCiraImg from '../assets/images/goat_notali_cira_1796068625193.jpg';
import cayirPapatyaImg from '../assets/images/goat_cayir_papatya_1796068625461.jpg';
import koprualtiGolgeImg from '../assets/images/goat_koprualti_golge_1796068625559.jpg';
import altgecitYolcuImg from '../assets/images/goat_altgecit_yolcu_1796068626478.jpg';
import suUrunleriMercanImg from '../assets/images/goat_su_urunleri_mercan_1796069100767.jpg';

export interface CampusGoat {
  id: string;
  ad: string;
  unvan: string;
  zoneId: string;
  zoneName: string;
  koordinat: LngLat;
  ipucu: string;
  hikaye: string;
  image: string;
  minZoom?: number;
  cokZor?: boolean;
}

export const CAMPUS_GOATS: CampusGoat[] = [
  {
    id: 'angora-pamuk',
    ad: 'Pamuk',
    unvan: 'Ankara Tiftik Elçisi',
    zoneId: 'diskapi-meteo',
    zoneName: 'Dışkapı / Meteo Tarafı',
    koordinat: [32.8676, 39.96475],
    ipucu: 'Kuzeydoğu sınırına yakın cam çatıların arkasında, rüzgârın esmediği kuytu köşede gizleniyor.',
    hikaye:
      'Ankara’nın simgesi beyaz tiftikli Ankara Keçisi. Ziraat Fakültesi seralarındaki aromatik bitkileri çok sever.',
    image: angoraPamukImg,
  },
  {
    id: 'kivircik-dekan',
    ad: 'Bilge Kıvırcık',
    unvan: 'Dekanlık Çimlerinin Gözlemcisi',
    zoneId: 'diskapi-meteo',
    zoneName: 'Dışkapı / Meteo Tarafı',
    koordinat: [32.86435, 39.96115],
    ipucu: 'Yönetim binası ile sessiz okuma salonu arasındaki gölgeli ağaçlıkta izini kaybettirmiş.',
    hikaye:
      'Gözlüğünü hiç çıkarmaz; fakülte tarihindeki tüm hasat şenliklerini ezbere bildiği söylenir.',
    image: kivircikDekanImg,
  },
  {
    id: 'su-urunleri-puskul',
    ad: 'Kaptan Püskül',
    unvan: 'Su Ürünleri Mühendisliği Maskotu',
    zoneId: 'diskapi-meteo',
    zoneName: 'Dışkapı / Meteo Tarafı',
    koordinat: [32.86695, 39.96225],
    ipucu: 'Yerleşkenin doğu kıyısında, su tanklarının ve uygulama birimlerinin kıyısındaki çalılıklara saklanmış.',
    hikaye:
      'Su Ürünleri Mühendisliği bölümünün denizci keçisi. Akvaryum üniteleri ve alabalık yetiştiricilik havuzlarının en meraklı takipçisidir.',
    image: suUrunleriImg,
  },
  {
    id: 'sut-kopuk',
    ad: 'Sütçü Köpük',
    unvan: 'Mandıra ve Süt Teknolojisi Dostu',
    zoneId: 'diskapi-meteo',
    zoneName: 'Dışkapı / Meteo Tarafı',
    koordinat: [32.86555, 39.96035],
    ipucu: 'Güneydoğu köşesindeki eski ağaçların gölgesinde süt şişesini saklamış bekliyor.',
    hikaye:
      'Süt Teknolojisi pilot tesisinin neşeli yardımcısı; sabah sağımından sonra kampüsün en sessiz bankına çekilir.',
    image: sutKopukImg,
  },
  {
    id: 'tohumcu-zipzip',
    ad: 'Zıpzıp',
    unvan: 'Tarla Parsellerinin Neşesi',
    zoneId: 'tys',
    zoneName: 'TYS Tarafı',
    koordinat: [32.86045, 39.96435],
    ipucu: 'Kuzeydeki uzun deneme parsellerinin ortasında, başakların arasına çömelmiş.',
    hikaye:
      'Buğday ve arpa deneme tarlalarının en hızlı koşucusu. Şapkasındaki başak uğur getirir.',
    image: tohumcuZipzipImg,
  },
  {
    id: 'kitapkurdu-oglak',
    ad: 'Fındık Oğlak',
    unvan: 'Meraklı Kampüs Kaşifi',
    zoneId: 'tys',
    zoneName: 'TYS Tarafı',
    koordinat: [32.86035, 39.962],
    ipucu: 'Güneydeki patikanın kıvrıldığı çalılığın dibinde kalın kitaplarının ardına gizlenmiş.',
    hikaye:
      'Sınav haftalarında öğrencilere moral verir; çantasındaki kalın tarım ansiklopedilerini yanından ayırmaz.',
    image: kitapkurduOglakImg,
  },
  {
    id: 'toprak-kasif',
    ad: 'Toprakçı Kâşif',
    unvan: 'Zemin ve Arazi İzcisi',
    zoneId: 'tys',
    zoneName: 'TYS Tarafı',
    koordinat: [32.85925, 39.96525],
    ipucu: 'Kuzeybatı sınırının en uç noktasında, büyüteciyle toprak örneklerini inceliyor.',
    hikaye:
      'Tarımsal yapılar ve toprak analiz meraklısı; baretini çıkarıp otların rengine bürünmekte ustadır.',
    image: toprakKasifImg,
  },
  {
    id: 'ressam-sakal',
    ad: 'Ressam Sakal',
    unvan: 'GSF Avlu Sanatçısı',
    zoneId: 'gsf',
    zoneName: 'GSF',
    koordinat: [32.8594, 39.96065],
    ipucu: 'Sanat avlusunun iç bahçesinde, şövalesinin gölgesinde sessizce eskiz çiziyor.',
    hikaye:
      'Güzel Sanatlar avlusunun en üretken sakini. Gün batımında krem binaların ışığını tuvale aktarır.',
    image: ressamSakalImg,
  },
  {
    id: 'notali-cira',
    ad: 'Notalı Çıra',
    unvan: 'Avlu Akustik Gezgini',
    zoneId: 'gsf',
    zoneName: 'GSF',
    koordinat: [32.85985, 39.96015],
    ipucu: 'Güney sınır duvarına yakın basamakların yanında gitarını akort ederken saklanmış.',
    hikaye:
      'Ders çıkışlarında açık havada akustik ezgiler çalan sanat tutkunu keçi; kalabalık dağılınca ortaya çıkar.',
    image: notaliCiraImg,
  },
  {
    id: 'hekim-karabas',
    ad: 'Hekim Karabaş',
    unvan: 'Veteriner Kliniği Dostu',
    zoneId: 'vet',
    zoneName: 'Veteriner Tarafı',
    koordinat: [32.86175, 39.95715],
    ipucu: 'Orta avludaki çınarların dibinde, beyaz önlüklerin uzağında sessizce dinleniyor.',
    hikaye:
      'Anadolu’nun benekli keçi ırklarından ilham alır; kampüsteki tüm hayvanların sağlığını kontrol eder.',
    image: hekimKarabasImg,
  },
  {
    id: 'cayir-papatya',
    ad: 'Çayır Papatyası',
    unvan: 'Güney Çayırının Sakini',
    zoneId: 'vet',
    zoneName: 'Veteriner Tarafı',
    koordinat: [32.86015, 39.95535],
    ipucu: 'En güneydeki sakin çayırların kenarında, papatyaların arasına kamufle olmuş.',
    hikaye:
      'Bahar aylarında güney bahçede çiçek toplayan, gürültüden uzak duran utangaç kampüs keçisidir.',
    image: cayirPapatyaImg,
  },
  {
    id: 'koprualti-golge',
    ad: 'Gölge Keçi',
    unvan: 'Köprüaltı Geçit Muhafızı',
    zoneId: 'koprualti',
    zoneName: 'Köprüaltı',
    koordinat: [32.8615, 39.96105],
    ipucu: 'İki yerleşke arasındaki dar altgeçidin güney ayağında fenerini söndürmüş bekliyor.',
    hikaye:
      'Köprüaltı bağlantısının gizemli bekçisi. Yalnızca haritayı yakından inceleyen dikkatli öğrenciler onu fark edebilir.',
    image: koprualtiGolgeImg,
  },
  {
    id: 'altgecit-yolcu',
    ad: 'Altgeçit Yolcusu',
    unvan: 'Yerleşkeler Arası Gezgin',
    zoneId: 'koprualti',
    zoneName: 'Köprüaltı',
    koordinat: [32.86248, 39.9635],
    ipucu: 'Kuzey yaya koridorunun orta hattında, sırt çantasıyla gölgelere karışmış yürüyor.',
    hikaye:
      'Dışkapı ile TYS arasında mekik dokuyan gezgin keçi; kestirme yolların tamamını avucunun içi gibi bilir.',
    image: altgecitYolcuImg,
  },
  {
    id: 'su-urunleri-mercan',
    ad: 'Mercan',
    unvan: 'Su Ürünleri Derin Su Gözlemcisi',
    zoneId: 'diskapi-meteo',
    zoneName: 'Dışkapı / Meteo Tarafı',
    koordinat: [32.86648, 39.96138],
    minZoom: 17.6,
    cokZor: true,
    ipucu:
      'Su Ürünleri ve Zootekni bloğunun hemen güneyindeki kuytu çalılıkların ardında dibe dalmış; ancak çok yakına inenler izini seçebilir.',
    hikaye:
      'Su Ürünleri Mühendisliği akvaryum ve su kalitesi laboratuvarının gizli dalgıç keçisi. Minik gözlükleriyle yalnızca çok dikkatli kâşiflere görünür.',
    image: suUrunleriMercanImg,
  },
];

const STORAGE_KEY = 'diskapi_kampus_keciler_v1';

export function loadCollectedGoatIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(CAMPUS_GOATS.map((g) => g.id));
    return parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id));
  } catch {
    return [];
  }
}

export function saveCollectedGoatIds(ids: string[]): void {
  try {
    const validIds = new Set(CAMPUS_GOATS.map((g) => g.id));
    const unique = Array.from(new Set(ids.filter((id) => validIds.has(id))));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(unique));
  } catch {
    // localStorage devre dışıysa sessizce geç
  }
}

export function playGoatSound(kind: 'catch' | 'victory', muted: boolean): void {
  if (muted) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes =
      kind === 'victory' ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 783.99, 987.77];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.085;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.11, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.24);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Ses bağlamı engellenirse sessizce geç
  }
}
