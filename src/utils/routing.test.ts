import { describe, expect, it } from 'vitest';
import hospitalsData from '../data/hospitals.json';
import type { Hospital } from '../types';
import {
  deriveInjuryCues,
  getRequiredCapabilities,
  haversineKm,
  routeToHospital,
} from './routing';

const hospitals = hospitalsData as Hospital[];
const crashSite = { lat: 12.426, lng: 78.215 };

describe('routing utility', () => {
  it('computes reasonable haversine distance', () => {
    const km = haversineKm(12.426, 78.215, 12.4215, 78.2045);
    expect(km).toBeGreaterThan(0.8);
    expect(km).toBeLessThan(2.0);
  });

  it('derives injury cues accurately', () => {
    const cues = deriveInjuryCues({
      conscious: 'no',
      heavyBleeding: 'yes',
      breathing: 'yes',
      victimCount: 2,
    });
    expect(cues).toContain('unconscious');
    expect(cues).toContain('heavy_bleeding');
    expect(cues).toContain('multiple_victims');
    expect(cues).not.toContain('not_breathing');
  });

  it('requires trauma capabilities for heavy bleeding but skips neurosurgery when conscious', () => {
    const caps = getRequiredCapabilities(['heavy_bleeding'], {
      conscious: 'yes',
      heavyBleeding: 'yes',
      breathing: 'yes',
    });
    expect(caps).toContain('traumaSurgery');
    expect(caps).toContain('bloodBank');
    expect(caps).toContain('ct');
    expect(caps).toContain('icu');
    expect(caps).not.toContain('neurosurgery');
  });

  it('bypasses nearest PHC when heavy bleeding needs trauma surgery', () => {
    const result = routeToHospital(crashSite, hospitals, ['heavy_bleeding'], {
      conscious: 'yes',
      heavyBleeding: 'yes',
      breathing: 'yes',
    });
    expect(result.nearestHospital.hospital.id).toBe('hosp-kaveripattinam-phc');
    expect(result.nearestIsSuitable).toBe(false);
    expect(result.recommendedHospital.hospital.id).toBe('hosp-dharmapuri-trauma');
    expect(result.recommendedHospital.isSuitable).toBe(true);
    expect(result.recommendedHospital.driveMinutes).toBeGreaterThan(
      result.nearestHospital.driveMinutes
    );
  });

  it('routes unconscious patients to a hospital with neurosurgery', () => {
    const result = routeToHospital(crashSite, hospitals, ['unconscious', 'heavy_bleeding'], {
      conscious: 'no',
      heavyBleeding: 'yes',
      breathing: 'yes',
    });
    expect(result.requiredCapabilities).toContain('neurosurgery');
    expect(result.recommendedHospital.hospital.capabilities.neurosurgery).toBe(true);
    expect(result.recommendedHospital.hospital.id).toBe('hosp-krishnagiri-gmc');
  });

  it('uses nearest open hospital when no severe injury cues are present', () => {
    const result = routeToHospital(crashSite, hospitals, [], {
      conscious: 'yes',
      heavyBleeding: 'no',
      breathing: 'yes',
    });
    expect(result.requiredCapabilities).toEqual([]);
    expect(result.nearestIsSuitable).toBe(true);
    expect(result.recommendedHospital.hospital.id).toBe(result.nearestHospital.hospital.id);
  });
});
