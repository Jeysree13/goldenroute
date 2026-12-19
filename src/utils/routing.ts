import type {
  Answer,
  CapabilityKey,
  Hospital,
  InjuryCue,
  RankedHospital,
  Report,
  RoutingResult,
} from '../types';

/**
 * Computes straight-line distance in kilometres using the Haversine formula.
 */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Estimates rural highway drive time in minutes from straight-line distance.
 * Applies a 1.25 road winding factor, 52 km/h average highway speed, and 3 min access overhead.
 * Replace this function with a live routing API (e.g. OSRM / Google Directions) when connected.
 */
export function estimateDriveMinutes(distanceKm: number): number {
  const roadKm = distanceKm * 1.25;
  const travelMinutes = (roadKm / 52) * 60;
  return Math.max(3, Math.round(travelMinutes + 3));
}

/**
 * Derives structured injury cues from the bystander's quick triage answers.
 */
export function deriveInjuryCues(params: {
  conscious: Answer;
  heavyBleeding: Answer;
  breathing: Answer;
  victimCount: number;
}): InjuryCue[] {
  const cues: InjuryCue[] = [];
  if (params.breathing === 'no') cues.push('not_breathing');
  if (params.conscious === 'no') cues.push('unconscious');
  if (params.heavyBleeding === 'yes') cues.push('heavy_bleeding');
  if (params.victimCount > 1) cues.push('multiple_victims');
  return cues;
}

/**
 * Maps injury cues and triage answers to the hospital capabilities required for safe care.
 * Conservative on "unknown" answers for breathing/consciousness so critical patients are not under-triaged.
 */
export function getRequiredCapabilities(
  injuryCues: InjuryCue[],
  answers?: Pick<Report, 'conscious' | 'heavyBleeding' | 'breathing'>
): CapabilityKey[] {
  const required = new Set<CapabilityKey>();

  const hasBleeding =
    injuryCues.includes('heavy_bleeding') || answers?.heavyBleeding === 'yes';
  const hasUnconscious =
    injuryCues.includes('unconscious') || answers?.conscious === 'no';
  const hasNotBreathing =
    injuryCues.includes('not_breathing') || answers?.breathing === 'no';
  const hasUnknownCritical =
    answers?.conscious === 'unknown' || answers?.breathing === 'unknown';
  const hasMultiple = injuryCues.includes('multiple_victims');

  if (hasBleeding || hasUnconscious || hasNotBreathing || hasMultiple) {
    required.add('traumaSurgery');
    required.add('bloodBank');
    required.add('ct');
    required.add('icu');
  } else if (hasUnknownCritical) {
    required.add('traumaSurgery');
    required.add('ct');
    required.add('icu');
  }

  // Suspected severe head trauma (unconscious patient) requires neurosurgery capability as well.
  if (hasUnconscious) {
    required.add('neurosurgery');
  }

  return Array.from(required);
}

/**
 * Filters hospitals by required capabilities and ranks them by estimated drive time.
 * Keeps nearest hospital separate from nearest suitable hospital for transparent comparison.
 */
export function routeToHospital(
  location: { lat: number; lng: number },
  hospitals: Hospital[],
  injuryCues: InjuryCue[],
  answers?: Pick<Report, 'conscious' | 'heavyBleeding' | 'breathing'>
): RoutingResult {
  if (hospitals.length === 0) {
    throw new Error('At least one hospital is required for routing.');
  }

  const requiredCapabilities = getRequiredCapabilities(injuryCues, answers);

  const ranked: RankedHospital[] = hospitals
    .map((hospital) => {
      const distanceKm = Number(
        haversineKm(location.lat, location.lng, hospital.lat, hospital.lng).toFixed(1)
      );
      const driveMinutes = estimateDriveMinutes(distanceKm);
      const missingCapabilities = requiredCapabilities.filter(
        (cap) => !hospital.capabilities[cap]
      );
      // Treat closed facilities as unsuitable when open24x7 info is known false and capabilities are needed
      const isSuitable = missingCapabilities.length === 0 && (requiredCapabilities.length === 0 || hospital.open24x7);
      return {
        hospital,
        distanceKm,
        driveMinutes,
        missingCapabilities,
        isSuitable,
      };
    })
    .sort((a, b) => a.driveMinutes - b.driveMinutes || a.distanceKm - b.distanceKm);

  const nearestHospital = ranked[0];

  // Prefer verified suitable hospitals if drive-time penalty is <= 10 minutes; otherwise strictly fastest suitable.
  const suitableList = ranked.filter((item) => item.isSuitable);
  let recommendedHospital: RankedHospital;

  if (suitableList.length > 0) {
    const fastestSuitable = suitableList[0];
    const verifiedOption = suitableList.find(
      (item) => item.hospital.verified && item.driveMinutes - fastestSuitable.driveMinutes <= 10
    );
    recommendedHospital = verifiedOption ?? fastestSuitable;
  } else {
    // Fallback: pick hospital with the fewest missing capabilities, then shortest drive time.
    const bestFallback = [...ranked].sort(
      (a, b) =>
        a.missingCapabilities.length - b.missingCapabilities.length ||
        a.driveMinutes - b.driveMinutes
    )[0];
    recommendedHospital = bestFallback;
  }

  return {
    requiredCapabilities,
    nearestHospital,
    recommendedHospital,
    nearestIsSuitable: nearestHospital.hospital.id === recommendedHospital.hospital.id,
    allHospitals: ranked,
  };
}
