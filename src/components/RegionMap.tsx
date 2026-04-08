import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { RegionStat } from '../utils/aggregation';
import { CITY_COORDS } from '../data/cityCoords';

interface RegionMapProps {
  regions: RegionStat[];
}

const KOREA_CENTER: [number, number] = [36.5, 127.8];

export default function RegionMap({ regions }: RegionMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  // 지도 초기화 (최초 1회)
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    const map = L.map(mapRef.current, {
      center: KOREA_CENTER,
      zoom: 7,
      zoomControl: true,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);
    mapInstanceRef.current = map;
    layerGroupRef.current = L.layerGroup().addTo(map);
    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 마커 갱신
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    if (regions.length === 0) return;

    const maxAmount = Math.max(...regions.map((r) => Math.abs(r.totalAmount)));

    for (const region of regions) {
      const coords = CITY_COORDS[region.city];
      if (!coords) continue;

      const ratio = maxAmount > 0 ? Math.abs(region.totalAmount) / maxAmount : 0;
      const radius = 8 + ratio * 32; // 8px ~ 40px

      const circle = L.circleMarker(coords, {
        radius,
        fillColor: region.totalAmount >= 0 ? '#f97316' : '#ef4444',
        color: '#fff',
        weight: 1.5,
        fillOpacity: 0.7,
      });

      circle.bindPopup(
        `<div style="font-family:sans-serif;min-width:140px">
          <strong style="font-size:14px">${region.city}</strong><br/>
          <span style="color:#8b8fa8;font-size:12px">${region.province}</span><br/>
          <hr style="margin:6px 0;border-color:#f0f2f8"/>
          수주건수: <strong>${region.count.toLocaleString()}건</strong><br/>
          수주금액: <strong>${region.totalAmount.toLocaleString()}원</strong>
        </div>`
      );

      layerGroup.addLayer(circle);
    }
  }, [regions]);

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">지역별 수주 현황</span>
        <span className="card-badge">{regions.filter((r) => CITY_COORDS[r.city]).length}개 지역</span>
      </div>
      {regions.length === 0 && <p className="no-data">데이터 없음</p>}
      <div
        ref={mapRef}
        style={{ height: 380, borderRadius: 10, overflow: 'hidden', marginTop: regions.length === 0 ? 0 : 4 }}
      />
    </div>
  );
}
