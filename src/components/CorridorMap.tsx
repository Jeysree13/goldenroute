import { useApp } from '../context/AppContext';
import type { RoutingResult } from '../types';

interface CorridorMapProps {
  crashLocation: { lat: number; lng: number };
  routing: RoutingResult;
}

/**
 * Offline-first, high-contrast schematic highway corridor map (NH-44).
 * Styled cleanly on warm-canvas paper to match the bright white aesthetic.
 */
export function CorridorMap({ crashLocation, routing }: CorridorMapProps) {
  const { t } = useApp();

  const visibleHospitals = routing.allHospitals.filter((item) => item.distanceKm <= 40);
  const allLats = [crashLocation.lat, ...visibleHospitals.map((h) => h.hospital.lat)];
  const allLngs = [crashLocation.lng, ...visibleHospitals.map((h) => h.hospital.lng)];

  const minLat = Math.min(...allLats) - 0.035;
  const maxLat = Math.max(...allLats) + 0.035;
  const minLng = Math.min(...allLngs) - 0.055;
  const maxLng = Math.max(...allLngs) + 0.055;

  const width = 400;
  const height = 270;
  const padX = 28;
  const padY = 24;

  const project = (lat: number, lng: number) => {
    const x =
      padX + ((lng - minLng) / Math.max(0.01, maxLng - minLng)) * (width - padX * 2);
    const y =
      height -
      padY -
      ((lat - minLat) / Math.max(0.01, maxLat - minLat)) * (height - padY * 2);
    return { x, y };
  };

  const crashPt = project(crashLocation.lat, crashLocation.lng);
  const nearestPt = project(
    routing.nearestHospital.hospital.lat,
    routing.nearestHospital.hospital.lng
  );
  const recPt = project(
    routing.recommendedHospital.hospital.lat,
    routing.recommendedHospital.hospital.lng
  );

  const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

  const nearestLabelX = clamp(nearestPt.x + 12, 6, width - 66);
  const nearestLabelY = clamp(nearestPt.y - 10, 6, height - 26);
  const recLabelX = clamp(recPt.x - 32, 6, width - 72);
  const recLabelY = recPt.y + 36 <= height - 4 ? recPt.y + 14 : recPt.y - 34;

  const northAnchor = project(12.59, 78.25);
  const midAnchor = project(12.426, 78.215);
  const southAnchor = project(12.15, 78.08);

  return (
    <section
      aria-label={t('hospital.mapTitle')}
      className="rounded-2xl border border-line bg-white overflow-hidden shadow-card dark:bg-ink-900 dark:border-ink-800"
    >
      <div className="px-4 py-3 border-b border-line bg-warm/70 flex items-center justify-between dark:bg-ink-800 dark:border-ink-700">
        <h3 className="text-sm font-semibold text-ink-900 dark:text-white">
          {t('hospital.mapTitle')}
        </h3>
        <span className="px-2 py-0.5 rounded-full bg-white border border-line text-xs font-semibold text-ink-700 dark:bg-ink-900 dark:border-ink-700 dark:text-ink-200">
          NH-44
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block bg-canvas dark:bg-ink-950"
        role="img"
        aria-label={t('hospital.mapTitle')}
      >
        <line x1="0" y1="68" x2={width} y2="68" stroke="currentColor" className="text-ink-100 dark:text-ink-800" strokeWidth="1" />
        <line x1="0" y1="135" x2={width} y2="135" stroke="currentColor" className="text-ink-100 dark:text-ink-800" strokeWidth="1" />
        <line x1="0" y1="202" x2={width} y2="202" stroke="currentColor" className="text-ink-100 dark:text-ink-800" strokeWidth="1" />
        <line x1="100" y1="0" x2="100" y2={height} stroke="currentColor" className="text-ink-100 dark:text-ink-800" strokeWidth="1" />
        <line x1="200" y1="0" x2="200" y2={height} stroke="currentColor" className="text-ink-100 dark:text-ink-800" strokeWidth="1" />
        <line x1="300" y1="0" x2="300" y2={height} stroke="currentColor" className="text-ink-100 dark:text-ink-800" strokeWidth="1" />

        <polyline
          points={`${northAnchor.x},${northAnchor.y} ${midAnchor.x},${midAnchor.y} ${southAnchor.x},${southAnchor.y}`}
          fill="none"
          stroke="currentColor"
          className="text-ink-200 dark:text-ink-700"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points={`${northAnchor.x},${northAnchor.y} ${midAnchor.x},${midAnchor.y} ${southAnchor.x},${southAnchor.y}`}
          fill="none"
          stroke="currentColor"
          className="text-ink-400 dark:text-ink-500"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />

        {!routing.nearestIsSuitable && (
          <line
            x1={crashPt.x}
            y1={crashPt.y}
            x2={nearestPt.x}
            y2={nearestPt.y}
            stroke="#64645E"
            strokeWidth="2.5"
            strokeDasharray="5 4"
          />
        )}

        <line
          x1={crashPt.x}
          y1={crashPt.y}
          x2={recPt.x}
          y2={recPt.y}
          stroke="#166534"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {visibleHospitals.map((item) => {
          const isNearest = item.hospital.id === routing.nearestHospital.hospital.id;
          const isRec = item.hospital.id === routing.recommendedHospital.hospital.id;
          if (isNearest || isRec) return null;
          const pt = project(item.hospital.lat, item.hospital.lng);
          return (
            <circle
              key={item.hospital.id}
              cx={pt.x}
              cy={pt.y}
              r="5"
              fill="#FFFFFF"
              stroke="#64645E"
              strokeWidth="2"
            />
          );
        })}

        {!routing.nearestIsSuitable && (
          <g>
            <rect
              x={nearestPt.x - 8}
              y={nearestPt.y - 8}
              width="16"
              height="16"
              rx="4"
              fill="#FFFFFF"
              stroke="#454540"
              strokeWidth="2"
            />
            <text
              x={nearestPt.x}
              y={nearestPt.y + 3.5}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#141412"
            >
              H
            </text>
            <rect
              x={nearestLabelX}
              y={nearestLabelY}
              width="60"
              height="20"
              rx="10"
              fill="#454540"
            />
            <text
              x={nearestLabelX + 30}
              y={nearestLabelY + 13.5}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="#FFFFFF"
            >
              {routing.nearestHospital.driveMinutes} {t('common.min')}
            </text>
          </g>
        )}

        <g>
          <rect
            x={recPt.x - 10}
            y={recPt.y - 10}
            width="20"
            height="20"
            rx="6"
            fill="#166534"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <text
            x={recPt.x}
            y={recPt.y + 4}
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="700"
            fill="#FFFFFF"
          >
            H
          </text>
          <rect
            x={recLabelX}
            y={recLabelY}
            width="66"
            height="21"
            rx="10.5"
            fill="#166534"
          />
          <text
            x={recLabelX + 33}
            y={recLabelY + 14.2}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#FFFFFF"
          >
            {routing.recommendedHospital.driveMinutes} {t('common.min')}
          </text>
        </g>

        <g>
          <circle
            cx={crashPt.x}
            cy={crashPt.y}
            r="9"
            fill="#C81E1E"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <text
            x={crashPt.x}
            y={crashPt.y + 4}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#FFFFFF"
          >
            !
          </text>
        </g>
      </svg>

      <div className="px-4 py-3 border-t border-line bg-white dark:bg-ink-900 dark:border-ink-800 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-ink-600 dark:text-ink-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emergency inline-block" aria-hidden="true" />
          {t('hospital.mapLegendCrash')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-safe inline-block" aria-hidden="true" />
          {t('hospital.mapLegendSuitable')}
        </span>
        {!routing.nearestIsSuitable && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded border border-ink-600 bg-white inline-block" aria-hidden="true" />
            {t('hospital.mapLegendNearest')}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full border border-ink-500 bg-white inline-block" aria-hidden="true" />
          {t('hospital.mapLegendOther')}
        </span>
      </div>
    </section>
  );
}
