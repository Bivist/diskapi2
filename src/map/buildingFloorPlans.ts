import type {
  BuildingFloorPlan,
  CampusBuilding,
  FloorPlanRoom,
  FloorRoomKind,
} from './campusData';

const FLOOR_PLANS_BY_ID: Record<string, BuildingFloorPlan[]> = {
  'dekanlik-a-blok': [
    {
      katNo: 0,
      katAdi: 'Zemin Kat',
      giris: { x: 160, y: 184, etiket: 'Ana Giriş' },
      merdiven: [{ x: 144, y: 84, etiket: 'Merdiven & Asansör' }],
      odalar: [
        {
          id: 'dek-z1',
          kod: 'Z-01',
          ad: 'Öğrenci İşleri',
          tur: 'ofis',
          x: 16,
          y: 16,
          w: 112,
          h: 60,
          aciklama: 'Kayıt, transkript, ders ekle-sil ve öğrenci belgesi işlemleri.',
        },
        {
          id: 'dek-z2',
          kod: 'Z-02',
          ad: 'Danışma & Güvenlik',
          tur: 'giris',
          x: 192,
          y: 16,
          w: 112,
          h: 60,
          aciklama: 'Ziyaretçi yönlendirme ve fakülte danışma birimi.',
        },
        {
          id: 'dek-z3',
          kod: 'Z-03',
          ad: 'Evrak & Arşiv',
          tur: 'ofis',
          x: 16,
          y: 122,
          w: 112,
          h: 54,
          aciklama: 'Genel evrak kabul ve fakülte arşiv birimi.',
        },
        {
          id: 'dek-z4',
          kod: 'Z-04',
          ad: 'Sergi & Fuaye',
          tur: 'ortak',
          x: 192,
          y: 122,
          w: 112,
          h: 54,
          aciklama: 'Tarihi Ziraat Fakültesi anı köşesi ve bekleme alanı.',
        },
      ],
    },
    {
      katNo: 1,
      katAdi: '1. Kat',
      merdiven: [{ x: 144, y: 84, etiket: 'Merdiven & Asansör' }],
      odalar: [
        {
          id: 'dek-11',
          kod: '101',
          ad: 'Fakülte Sekreterliği',
          tur: 'ofis',
          x: 16,
          y: 16,
          w: 112,
          h: 60,
          aciklama: 'İdari koordinasyon ve personel işleri.',
        },
        {
          id: 'dek-12',
          kod: '102',
          ad: 'Toplantı Salonu',
          tur: 'amfi',
          x: 192,
          y: 16,
          w: 112,
          h: 60,
          aciklama: 'Fakülte kurulu ve komisyon toplantıları.',
        },
        {
          id: 'dek-13',
          kod: '103',
          ad: 'Mali İşler',
          tur: 'ofis',
          x: 16,
          y: 122,
          w: 112,
          h: 54,
        },
        {
          id: 'dek-14',
          kod: '104',
          ad: 'Staj & Erasmus Ofisi',
          tur: 'ofis',
          x: 192,
          y: 122,
          w: 112,
          h: 54,
          aciklama: 'Yurt dışı değişim programları ve zorunlu staj koordinasyonu.',
        },
      ],
    },
    {
      katNo: 2,
      katAdi: '2. Kat',
      merdiven: [{ x: 144, y: 84, etiket: 'Merdiven & Asansör' }],
      odalar: [
        {
          id: 'dek-21',
          kod: '201',
          ad: 'Dekanlık Makamı',
          tur: 'ofis',
          x: 16,
          y: 16,
          w: 112,
          h: 60,
          aciklama: 'Fakülte Dekanı ve özel kalem birimi.',
        },
        {
          id: 'dek-22',
          kod: '202',
          ad: 'Dekan Yardımcıları',
          tur: 'ofis',
          x: 192,
          y: 16,
          w: 112,
          h: 60,
        },
        {
          id: 'dek-23',
          kod: '203',
          ad: 'Senato Salonu',
          tur: 'amfi',
          x: 16,
          y: 122,
          w: 140,
          h: 54,
          aciklama: 'Akademik kurul ve resmi tören salonu.',
        },
        {
          id: 'dek-24',
          kod: '204',
          ad: 'Kalite Birimi',
          tur: 'ofis',
          x: 170,
          y: 122,
          w: 134,
          h: 54,
        },
      ],
    },
    {
      katNo: 3,
      katAdi: '3. Kat',
      merdiven: [{ x: 144, y: 84, etiket: 'Merdiven & Asansör' }],
      odalar: [
        {
          id: 'dek-31',
          kod: '301',
          ad: 'Konferans Salonu',
          tur: 'amfi',
          x: 16,
          y: 16,
          w: 160,
          h: 60,
          aciklama: '120 kişilik sunum ve sempozyum salonu.',
        },
        {
          id: 'dek-32',
          kod: '302',
          ad: 'BAP Koordinasyon',
          tur: 'ofis',
          x: 190,
          y: 16,
          w: 114,
          h: 60,
        },
        {
          id: 'dek-33',
          kod: '303',
          ad: 'Yayın & Basın',
          tur: 'ortak',
          x: 16,
          y: 122,
          w: 288,
          h: 54,
          aciklama: 'Fakülte dergisi ve akademik yayın hazırlık ofisi.',
        },
      ],
    },
  ],
  'merkez-amfi-b-blok': [
    {
      katNo: 0,
      katAdi: 'Zemin Kat',
      giris: { x: 160, y: 184, etiket: 'Ana Giriş' },
      merdiven: [{ x: 144, y: 84, etiket: 'Merdiven' }],
      odalar: [
        {
          id: 'amf-z1',
          kod: 'A-1',
          ad: 'Amfi 1',
          tur: 'amfi',
          x: 16,
          y: 16,
          w: 126,
          h: 62,
          aciklama: '180 kişilik temel bilimler ve ortak ders amfisi.',
        },
        {
          id: 'amf-z2',
          kod: 'A-2',
          ad: 'Amfi 2',
          tur: 'amfi',
          x: 178,
          y: 16,
          w: 126,
          h: 62,
          aciklama: '160 kişilik projektörlü amfi.',
        },
        {
          id: 'amf-z3',
          kod: 'Z-K',
          ad: 'Öğrenci Fuayesi',
          tur: 'sosyal',
          x: 16,
          y: 122,
          w: 126,
          h: 54,
          aciklama: 'Ders arası dinlenme ve çalışma bankları.',
        },
        {
          id: 'amf-z4',
          kod: 'Z-F',
          ad: 'Fotokopi & Kırtasiye',
          tur: 'ortak',
          x: 178,
          y: 122,
          w: 126,
          h: 54,
        },
      ],
    },
    {
      katNo: 1,
      katAdi: '1. Kat',
      merdiven: [{ x: 144, y: 84, etiket: 'Merdiven' }],
      odalar: [
        {
          id: 'amf-11',
          kod: 'A-3',
          ad: 'Amfi 3',
          tur: 'amfi',
          x: 16,
          y: 16,
          w: 126,
          h: 62,
          aciklama: '140 kişilik ders amfisi.',
        },
        {
          id: 'amf-12',
          kod: 'BL-1',
          ad: 'Bilgisayar Lab.',
          tur: 'laboratuvar',
          x: 178,
          y: 16,
          w: 126,
          h: 62,
          aciklama: '40 istasyonlu CBS ve istatistik bilgisayar laboratuvarı.',
        },
        {
          id: 'amf-13',
          kod: 'D-101',
          ad: 'Derslik 101',
          tur: 'amfi',
          x: 16,
          y: 122,
          w: 126,
          h: 54,
        },
        {
          id: 'amf-14',
          kod: 'D-102',
          ad: 'Derslik 102',
          tur: 'amfi',
          x: 178,
          y: 122,
          w: 126,
          h: 54,
        },
      ],
    },
    {
      katNo: 2,
      katAdi: '2. Kat',
      merdiven: [{ x: 144, y: 84, etiket: 'Merdiven' }],
      odalar: [
        {
          id: 'amf-21',
          kod: 'KA-1',
          ad: 'Büyük Konferans Amfisi',
          tur: 'amfi',
          x: 16,
          y: 16,
          w: 174,
          h: 62,
          aciklama: '260 kişilik seminer ve mezuniyet etkinlik salonu.',
        },
        {
          id: 'amf-22',
          kod: 'S-202',
          ad: 'Seminer Salonu',
          tur: 'ortak',
          x: 204,
          y: 16,
          w: 100,
          h: 62,
        },
        {
          id: 'amf-23',
          kod: 'D-201',
          ad: 'Lisansüstü Derslik',
          tur: 'amfi',
          x: 16,
          y: 122,
          w: 288,
          h: 54,
        },
      ],
    },
  ],
};

function defaultRoomKindForBuilding(tur: CampusBuilding['tur']): FloorRoomKind {
  switch (tur) {
    case 'Amfi':
      return 'amfi';
    case 'Laboratuvar':
      return 'laboratuvar';
    case 'Sosyal':
      return 'sosyal';
    case 'İdari':
      return 'ofis';
    default:
      return 'ortak';
  }
}

function buildGenericFloors(building: CampusBuilding): BuildingFloorPlan[] {
  const totalFloors = Math.max(1, Math.min(building.katSayisi || 1, 6));
  const primaryKind = defaultRoomKindForBuilding(building.tur);
  const departments = building.bolumler.length > 0 ? building.bolumler : [building.ad];

  const floors: BuildingFloorPlan[] = [];
  for (let katNo = 0; katNo < totalFloors; katNo++) {
    const katAdi = katNo === 0 ? 'Zemin Kat' : `${katNo}. Kat`;
    const prefix = katNo === 0 ? 'Z' : `${katNo}`;

    const slotLabels: Array<{ ad: string; tur: FloorRoomKind }> = [];
    if (katNo === 0) {
      slotLabels.push({ ad: 'Giriş & Danışma', tur: 'giris' });
      slotLabels.push({ ad: departments[0] ?? 'Ana Birim', tur: primaryKind });
      slotLabels.push({
        ad: departments[1] ?? (building.tur === 'Sosyal' ? 'Oturma Alanı' : 'Derslik / Atölye'),
        tur: building.tur === 'Akademik' ? 'laboratuvar' : primaryKind,
      });
      slotLabels.push({
        ad: building.tur === 'Sosyal' ? 'Ortak Dinlenme' : 'Öğrenci Bekleme',
        tur: 'ortak',
      });
    } else {
      const baseIdx = (katNo - 1) * 2;
      slotLabels.push({
        ad: departments[baseIdx % departments.length] ?? `Birim ${prefix}01`,
        tur: primaryKind,
      });
      slotLabels.push({
        ad: departments[(baseIdx + 1) % departments.length] ?? `Derslik ${prefix}02`,
        tur: building.tur === 'Akademik' ? 'amfi' : primaryKind,
      });
      slotLabels.push({
        ad: building.tur === 'Akademik' ? 'Öğretim Üyesi Odaları' : 'Çalışma & Arşiv',
        tur: 'ofis',
      });
      slotLabels.push({
        ad: building.tur === 'Laboratuvar' ? 'Ölçüm & Analiz' : 'Seminer Odası',
        tur: building.tur === 'Laboratuvar' ? 'laboratuvar' : 'ortak',
      });
    }

    const boxes = [
      { x: 16, y: 16, w: 126, h: 60 },
      { x: 178, y: 16, w: 126, h: 60 },
      { x: 16, y: 122, w: 126, h: 54 },
      { x: 178, y: 122, w: 126, h: 54 },
    ];

    const odalar: FloorPlanRoom[] = slotLabels.map((slot, idx) => ({
      id: `${building.id}-f${katNo}-r${idx + 1}`,
      kod: `${prefix}-0${idx + 1}`,
      ad: slot.ad,
      tur: slot.tur,
      ...boxes[idx],
    }));

    floors.push({
      katNo,
      katAdi,
      giris: katNo === 0 ? { x: 160, y: 184, etiket: 'Ana Giriş' } : undefined,
      merdiven: totalFloors > 1 ? [{ x: 144, y: 84, etiket: 'Merdiven' }] : undefined,
      odalar,
    });
  }

  return floors;
}

export function getBuildingFloorPlans(building: CampusBuilding): BuildingFloorPlan[] {
  if (Array.isArray(building.katPlanlari) && building.katPlanlari.length > 0) {
    return building.katPlanlari;
  }
  return FLOOR_PLANS_BY_ID[building.id] ?? buildGenericFloors(building);
}
