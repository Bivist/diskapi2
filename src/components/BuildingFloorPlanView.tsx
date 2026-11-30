import { useEffect, useMemo, useState } from 'react';
import { DoorOpen, Layers } from 'lucide-react';
import type { CampusBuilding, FloorPlanRoom, FloorRoomKind } from '../map/campusData';
import { getBuildingFloorPlans } from '../map/buildingFloorPlans';

const ROOM_KIND_LABEL: Record<FloorRoomKind, string> = {
  amfi: 'Amfi / Derslik',
  laboratuvar: 'Laboratuvar',
  ofis: 'İdari / Akademik Ofis',
  sosyal: 'Sosyal Alan',
  ortak: 'Ortak Alan',
  giris: 'Giriş & Danışma',
};

const ROOM_KIND_FILL: Record<FloorRoomKind, string> = {
  amfi: '#1d3c6e',
  laboratuvar: '#1b4332',
  ofis: '#132a4f',
  sosyal: '#3a2e16',
  ortak: '#162c46',
  giris: '#233b5d',
};

function truncateRoomLabel(label: string, width: number): string {
  const maxChars = Math.max(10, Math.floor(width / 6.8));
  if (label.length <= maxChars) return label;
  return `${label.slice(0, maxChars - 1).trimEnd()}…`;
}

interface BuildingFloorPlanViewProps {
  building: CampusBuilding;
}

export function BuildingFloorPlanView({ building }: BuildingFloorPlanViewProps) {
  const floors = useMemo(() => getBuildingFloorPlans(building), [building]);
  const [activeFloorIdx, setActiveFloorIdx] = useState(0);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(
    floors[0]?.odalar[0]?.id ?? null
  );

  useEffect(() => {
    setActiveFloorIdx(0);
    setSelectedRoomId(floors[0]?.odalar[0]?.id ?? null);
  }, [building.id, floors]);

  const activeFloor = floors[Math.min(activeFloorIdx, floors.length - 1)] ?? floors[0];

  const selectedRoom: FloorPlanRoom | null =
    activeFloor?.odalar.find((r) => r.id === selectedRoomId) ?? activeFloor?.odalar[0] ?? null;

  const handleSelectFloor = (idx: number) => {
    setActiveFloorIdx(idx);
    setSelectedRoomId(floors[idx]?.odalar[0]?.id ?? null);
  };

  if (!activeFloor) {
    return (
      <p className="text-sm text-slate-300">Bu bina için henüz kat planı tanımlanmamıştır.</p>
    );
  }

  return (
    <div className="space-y-4">
      {/* Kat Seçici */}
      <div
        role="tablist"
        aria-label={`${building.ad} katları`}
        className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar"
      >
        {floors.map((floor, idx) => {
          const isActive = idx === activeFloorIdx;
          return (
            <button
              key={`${building.id}-floor-${floor.katNo}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectFloor(idx)}
              className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-[#f5c518] text-[#0c1e3a]'
                  : 'border border-white/15 bg-[#08152b] text-slate-200 hover:bg-[#132a4f]'
              }`}
            >
              {floor.katAdi}
            </button>
          );
        })}
      </div>

      {/* Mimari Kat Planı SVG */}
      <div className="rounded-xl border border-white/15 bg-[#08152b] p-3">
        <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
          <span className="flex items-center gap-1.5 font-semibold text-[#faf6ec]">
            <Layers className="h-3.5 w-3.5 text-[#f5c518]" aria-hidden="true" />
            {activeFloor.katAdi} Planı
          </span>
          <span className="font-mono-num text-[11px] text-slate-300">
            {activeFloor.odalar.length} birim
          </span>
        </div>

        <svg
          viewBox="0 0 320 198"
          className="h-auto w-full select-none rounded-lg border border-white/10 bg-[#061022]"
          role="img"
          aria-label={`${building.ad} ${activeFloor.katAdi} şematik kat planı`}
        >
          <defs>
            <pattern
              id={`grid-${building.id}`}
              width="16"
              height="16"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 16 0 L 0 0 0 16"
                fill="none"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="0.8"
              />
            </pattern>
          </defs>

          <rect x="0" y="0" width="320" height="198" fill={`url(#grid-${building.id})`} />

          {/* Dış Duvar Çerçevesi */}
          <rect
            x="8"
            y="8"
            width="304"
            height="176"
            rx="6"
            fill="#0c1e3a"
            stroke="rgba(250, 246, 236, 0.35)"
            strokeWidth="2"
          />

          {/* Ana Koridor */}
          <rect
            x="14"
            y="82"
            width="292"
            height="34"
            rx="3"
            fill="rgba(255, 255, 255, 0.04)"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeDasharray="3 3"
          />
          <text
            x="84"
            y="102"
            textAnchor="middle"
            fill="rgba(226, 232, 240, 0.45)"
            fontSize="8.5"
            fontWeight="600"
            letterSpacing="1.4"
          >
            ANA KORİDOR
          </text>

          {/* Merdiven / Asansör Çekirdeği */}
          {activeFloor.merdiven?.map((stair, idx) => (
            <g key={`stair-${idx}`} transform={`translate(${stair.x}, ${stair.y})`}>
              <rect
                x="0"
                y="0"
                width="32"
                height="30"
                rx="3"
                fill="#08152b"
                stroke="rgba(245, 197, 24, 0.55)"
                strokeWidth="1"
              />
              <path
                d="M 5 22 L 11 22 L 11 17 L 17 17 L 17 12 L 23 12 L 23 7 L 27 7"
                fill="none"
                stroke="#f5c518"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </g>
          ))}

          {/* Ana Giriş İşareti (Zemin Kat) */}
          {activeFloor.giris && (
            <g transform={`translate(${activeFloor.giris.x}, ${activeFloor.giris.y})`}>
              <rect x="-32" y="-6" width="64" height="14" rx="4" fill="#f5c518" />
              <text
                x="0"
                y="3.5"
                textAnchor="middle"
                fill="#0c1e3a"
                fontSize="8"
                fontWeight="800"
              >
                {activeFloor.giris.etiket ?? 'ANA GİRİŞ'}
              </text>
            </g>
          )}

          {/* Etkileşimli Odalar */}
          {activeFloor.odalar.map((room) => {
            const isSelected = selectedRoom?.id === room.id;
            const fill = ROOM_KIND_FILL[room.tur] ?? '#132a4f';
            const centerX = room.x + room.w / 2;
            const centerY = room.y + room.h / 2;

            return (
              <g
                key={room.id}
                role="button"
                tabIndex={0}
                aria-label={`${room.kod} ${room.ad} (${ROOM_KIND_LABEL[room.tur]})`}
                aria-pressed={isSelected}
                onClick={() => setSelectedRoomId(room.id)}
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    setSelectedRoomId(room.id);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  x={room.x}
                  y={room.y}
                  width={room.w}
                  height={room.h}
                  rx="4"
                  fill={fill}
                  stroke={isSelected ? '#f5c518' : 'rgba(250, 246, 236, 0.35)'}
                  strokeWidth={isSelected ? 2.2 : 1.1}
                />
                <text
                  x={centerX}
                  y={centerY - 4}
                  textAnchor="middle"
                  fill={isSelected ? '#f5c518' : '#cbd5e1'}
                  fontSize="9"
                  fontWeight="700"
                >
                  {room.kod}
                </text>
                <text
                  x={centerX}
                  y={centerY + 10}
                  textAnchor="middle"
                  fill="#faf6ec"
                  fontSize="9.5"
                  fontWeight="600"
                >
                  {truncateRoomLabel(room.ad, room.w)}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Kat Açıklama Göstergesi (Lejant) */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs border border-[#f5c518] bg-[#f5c518]" aria-hidden="true" />
            Seçili / Giriş
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs border border-white/30 bg-[#1d3c6e]" aria-hidden="true" />
            Amfi / Derslik
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs border border-white/30 bg-[#1b4332]" aria-hidden="true" />
            Laboratuvar
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs border border-white/30 bg-[#132a4f]" aria-hidden="true" />
            Ofis / Birim
          </span>
        </div>
      </div>

      {/* Seçili Oda Detayı */}
      {selectedRoom && (
        <div className="rounded-xl border border-[#f5c518]/35 bg-[#08152b] p-3.5">
          <p className="text-xs font-medium text-[#f5c518]">
            <span className="font-mono-num">{selectedRoom.kod}</span> · {ROOM_KIND_LABEL[selectedRoom.tur]}
          </p>
          <p className="mt-0.5 text-sm font-bold text-[#faf6ec]">{selectedRoom.ad}</p>
          {selectedRoom.aciklama && (
            <p className="mt-1 text-xs leading-relaxed text-slate-300">{selectedRoom.aciklama}</p>
          )}
        </div>
      )}

      {/* Kat Birimleri Listesi */}
      <div>
        <h3 className="text-xs font-semibold text-slate-300">
          {activeFloor.katAdi} Birimleri
        </h3>
        <ul className="mt-2 divide-y divide-white/10 rounded-xl border border-white/10 bg-[#08152b]/70">
          {activeFloor.odalar.map((room) => {
            const isSelected = selectedRoom?.id === room.id;
            return (
              <li key={room.id}>
                <button
                  type="button"
                  onClick={() => setSelectedRoomId(room.id)}
                  className={`flex min-h-[44px] w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs transition-colors ${
                    isSelected
                      ? 'bg-[#132a4f] text-[#faf6ec]'
                      : 'text-slate-200 hover:bg-[#132a4f]/60'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <DoorOpen
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isSelected ? 'text-[#f5c518]' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate font-semibold">{room.ad}</span>
                  </span>
                  <span className="font-mono-num shrink-0 text-[11px] font-semibold text-[#f5c518]">
                    {room.kod}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
