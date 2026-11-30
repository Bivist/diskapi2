import type { BuildingPhoto, CampusBuilding } from './campusData';

import dekanlikImg from '../assets/images/campus_dekanlik_exterior_1796067557266.jpg';
import amfiImg from '../assets/images/campus_lecture_amfi_1796067557243.jpg';
import labImg from '../assets/images/campus_research_lab_1796067557880.jpg';
import seraImg from '../assets/images/campus_greenhouse_garden_1796067557451.jpg';
import libraryImg from '../assets/images/campus_library_hall_1796067558302.jpg';
import courtyardImg from '../assets/images/campus_courtyard_dining_1796067559331.jpg';

const PHOTOS_BY_BUILDING_ID: Record<string, BuildingPhoto[]> = {
  'dekanlik-a-blok': [
    { url: dekanlikImg, baslik: 'Dekanlık Ana Girişi ve Taş Cephe' },
    { url: amfiImg, baslik: 'Konferans ve Senato Toplantı Salonu' },
    { url: courtyardImg, baslik: 'Fakülte Ön Avlusu ve Yaya Aksı' },
  ],
  'merkez-amfi-b-blok': [
    { url: amfiImg, baslik: 'Merkez Büyük Konferans Amfisi' },
    { url: dekanlikImg, baslik: 'B Blok Derslik Girişi' },
    { url: courtyardImg, baslik: 'Derslikler Önü Öğrenci Buluşma Alanı' },
  ],
  'tarla-ve-bahce-bitkileri': [
    { url: labImg, baslik: 'Tohumluk ve Bitki Islah Laboratuvarı' },
    { url: seraImg, baslik: 'Bağ-Bahçe Uygulama Parselleri' },
    { url: dekanlikImg, baslik: 'Akademik Bölüm Binası Cephesi' },
  ],
  'bitki-koruma-toprak': [
    { url: labImg, baslik: 'Fitopatoloji ve Toprak Analiz Laboratuvarı' },
    { url: seraImg, baslik: 'Deneme Seraları ve Bitki Gözlem Alanı' },
    { url: libraryImg, baslik: 'Bölüm Seminer ve Kaynak Odası' },
  ],
  'tarim-makinalari': [
    { url: dekanlikImg, baslik: 'Bölüm Binası ve Uygulama Girişi' },
    { url: labImg, baslik: 'Hassas Tarım ve Ölçüm Laboratuvarı' },
    { url: courtyardImg, baslik: 'Kampüs Ana Yürüyüş Yolu Bağlantısı' },
  ],
  'zootekni-sut-gida': [
    { url: labImg, baslik: 'Süt ve Gıda Analiz Laboratuvarı' },
    { url: dekanlikImg, baslik: 'Kompleks Ana Giriş Cephesi' },
    { url: amfiImg, baslik: 'Bölüm Derslik ve Seminer Amfisi' },
  ],
  'tarim-ekonomisi-peyzaj': [
    { url: courtyardImg, baslik: 'Peyzaj Düzenlemesi ve Dış Avlu' },
    { url: libraryImg, baslik: 'Tasarım Stüdyosu ve Okuma Alanı' },
    { url: amfiImg, baslik: 'Ortak Derslik ve Sunum Salonu' },
  ],
  'kutuphane-okuma': [
    { url: libraryImg, baslik: 'Merkez Kütüphane Sessiz Çalışma Salonu' },
    { url: courtyardImg, baslik: 'Kütüphane Bahçesi ve Yürüyüş Aksı' },
    { url: dekanlikImg, baslik: 'Fakülte Ana Yerleşke Görünümü' },
  ],
  'yemekhane-kantin': [
    { url: courtyardImg, baslik: 'Öğrenci Sosyal Tesisi ve Açık Avlu' },
    { url: libraryImg, baslik: 'Dinlenme ve Çalışma Alanları' },
    { url: seraImg, baslik: 'Kampüs Yeşil Alanları ve Yürüyüş Yolları' },
  ],
  'seralar-arastirma': [
    { url: seraImg, baslik: 'Cam Araştırma Seraları ve Botanik Bahçe' },
    { url: labImg, baslik: 'İklimlendirme ve Bitki Analiz Birimi' },
    { url: courtyardImg, baslik: 'Meteoroloji Tarafı Yaya Giriş Yolu' },
  ],
};

const PHOTOS_BY_CATEGORY: Record<CampusBuilding['tur'], BuildingPhoto[]> = {
  İdari: [
    { url: dekanlikImg, baslik: 'Ana İdari Bina Cephesi' },
    { url: courtyardImg, baslik: 'Yerleşke Ön Avlusu' },
    { url: amfiImg, baslik: 'Toplantı ve Konferans Salonu' },
  ],
  Amfi: [
    { url: amfiImg, baslik: 'Amfi ve Derslik Salonu' },
    { url: dekanlikImg, baslik: 'Bina Dış Görünümü' },
    { url: courtyardImg, baslik: 'Öğrenci Avlusu' },
  ],
  Akademik: [
    { url: labImg, baslik: 'Araştırma Laboratuvarı' },
    { url: dekanlikImg, baslik: 'Akademik Bölüm Binası' },
    { url: amfiImg, baslik: 'Bölüm Dersliği' },
  ],
  Sosyal: [
    { url: courtyardImg, baslik: 'Sosyal Alan ve Açık Avlu' },
    { url: libraryImg, baslik: 'Okuma ve Dinlenme Salonu' },
    { url: dekanlikImg, baslik: 'Yerleşke Çevresi' },
  ],
  Laboratuvar: [
    { url: seraImg, baslik: 'Uygulama ve Sera Alanı' },
    { url: labImg, baslik: 'Araştırma Laboratuvarı' },
    { url: courtyardImg, baslik: 'Kampüs Yaya Bağlantısı' },
  ],
};

function isSafePhotoUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getBuildingPhotos(building: CampusBuilding): BuildingPhoto[] {
  if (Array.isArray(building.fotograflar) && building.fotograflar.length > 0) {
    const sanitized = building.fotograflar.filter(
      (item): item is BuildingPhoto =>
        Boolean(item && typeof item.url === 'string' && isSafePhotoUrl(item.url))
    );
    if (sanitized.length > 0) return sanitized;
  }

  return PHOTOS_BY_BUILDING_ID[building.id] ?? PHOTOS_BY_CATEGORY[building.tur];
}
