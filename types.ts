
export enum ActivityType {
  RUN = 'RUN',
  WALK = 'WALK',
  BIKE = 'BIKE'
}

export interface Coordinate {
  lat: number;
  lng: number;
  timestamp: number;
  speed: number | null;
}

export interface ActivitySession {
  id: string;
  type: ActivityType;
  startTime: number;
  endTime?: number;
  duration: number; // in seconds
  distance: number; // in meters
  calories: number;
  path: Coordinate[];
  averageSpeed: number;
  maxSpeed: number;
  averagePace: string;
}

export interface UserStats {
  totalDistance: number;
  totalActivities: number;
  level: number;
  xp: number;
  personalBests: {
    longestDistance: number;
    fastestPace: string;
    maxCalories: number;
  };
}
