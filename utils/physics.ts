
import { ActivityType, Coordinate } from '../types';

export const calculateDistance = (coord1: Coordinate, coord2: Coordinate): number => {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (coord1.lat * Math.PI) / 180;
  const φ2 = (coord2.lat * Math.PI) / 180;
  const Δφ = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const Δλ = ((coord2.lng - coord1.lng) * Math.PI) / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

export const formatDuration = (seconds: number): string => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return `${hrs > 0 ? hrs.toString().padStart(2, '0') + ':' : ''}${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const calculatePace = (distanceMeters: number, seconds: number): string => {
  if (distanceMeters === 0) return '00:00';
  const paceSecondsPerKm = (seconds / (distanceMeters / 1000));
  const mins = Math.floor(paceSecondsPerKm / 60);
  const secs = Math.floor(paceSecondsPerKm % 60);
  if (mins > 59) return '--:--';
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const calculateCalories = (type: ActivityType, distanceMeters: number, durationSeconds: number): number => {
  // Rough estimate based on MET values
  // Run: ~10 MET, Walk: ~3.5 MET, Bike: ~8 MET
  const distanceKm = distanceMeters / 1000;
  let factor = 1;
  switch (type) {
    case ActivityType.RUN: factor = 1.03; break; // kcal per km per kg
    case ActivityType.BIKE: factor = 0.4; break;
    case ActivityType.WALK: factor = 0.75; break;
  }
  const weightKg = 75; // Default weight
  return Math.round(distanceKm * weightKg * factor);
};
