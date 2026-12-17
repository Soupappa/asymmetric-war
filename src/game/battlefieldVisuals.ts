export type VisualVolleyType = 'missile' | 'drone' | 'strike';

const BASE_VISUAL_VOLLEY_LIMITS: Record<VisualVolleyType, number> = {
  missile: 180,
  drone: 64,
  strike: 32,
};

const MAX_VISUAL_VOLLEY_LIMITS: Record<VisualVolleyType, number> = {
  missile: 420,
  drone: 160,
  strike: 96,
};

const VISUAL_VOLLEY_GROWTH: Record<VisualVolleyType, number> = {
  missile: 2.5,
  drone: 1.5,
  strike: 1,
};

export const MAX_ACTIVE_VISUALS: Record<VisualVolleyType, number> = {
  missile: 800,
  drone: 280,
  strike: 160,
};

export const MAX_ACTIVE_VISUAL_INTERCEPTORS = 160;
export const MAX_PENDING_VISUAL_INTERCEPTORS = 320;

export function planVisualVolley(total: number, type: VisualVolleyType) {
  const logicalTotal = Math.max(0, Math.floor(total));
  const baseLimit = BASE_VISUAL_VOLLEY_LIMITS[type];
  const overflow = Math.max(0, logicalTotal - baseLimit);
  const scaledLimit = Math.min(
    MAX_VISUAL_VOLLEY_LIMITS[type],
    baseLimit + Math.ceil(Math.sqrt(overflow) * VISUAL_VOLLEY_GROWTH[type]),
  );
  const count = Math.min(logicalTotal, scaledLimit);
  return {
    count,
    weight: count > 0 ? Math.max(1, Math.ceil(logicalTotal / count)) : 0,
  };
}
export function getVisualVolleyStagger(count: number, speed: number, maxStagger: number) {
  if (count <= 1) return 0;
  const safeSpeed = Math.max(0.25, speed);
  const launchWindow = Math.max(0.28, 1.2 / Math.sqrt(safeSpeed));
  return Math.min(maxStagger, launchWindow / (count - 1));
}

export function fitVisualVolleyToCapacity(total: number, plannedCount: number, availableSlots: number) {
  const count = Math.max(0, Math.min(plannedCount, Math.floor(availableSlots)));
  return {
    count,
    weight: count > 0 ? Math.max(1, Math.ceil(Math.max(0, total) / count)) : 0,
  };
}

export function planVisualInterception(targetProgress: number, targetBaseSpeed: number) {
  const clampedProgress = Math.max(0, Math.min(0.99, targetProgress));
  const progressLeft = 1 - clampedProgress;
  const meetingProgress = Math.min(0.995, clampedProgress + Math.max(0.01, progressLeft * 0.78));
  const targetProgressToMeeting = Math.max(0.01, meetingProgress - clampedProgress);
  return {
    meetingProgress,
    interceptorBaseSpeed: targetBaseSpeed / targetProgressToMeeting,
  };
}

