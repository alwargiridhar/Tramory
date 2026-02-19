import { Suggestion, TravelPin, TravelSynopsis } from "./types";

const KM_PER_DEGREE = 111;

const approximateDistanceKm = (a: TravelPin, b: TravelPin): number => {
  const latDelta = a.latitude - b.latitude;
  const lonDelta = a.longitude - b.longitude;
  return Math.sqrt(latDelta * latDelta + lonDelta * lonDelta) * KM_PER_DEGREE;
};

const getDateRangeText = (pins: TravelPin[]): string => {
  if (pins.length === 0) {
    return "No memories yet";
  }

  const sorted = [...pins].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  const first = sorted[0].createdAt.toLocaleDateString();
  const last = sorted[sorted.length - 1].createdAt.toLocaleDateString();
  return `${first} → ${last}`;
};

export const buildSynopsis = (pins: TravelPin[]): TravelSynopsis => {
  if (pins.length === 0) {
    return {
      trips: 0,
      countriesHint: 0,
      citiesHint: 0,
      dateRange: "No memories yet",
      companionMoments: 0,
      landmarkMoments: 0,
      narrative: "Start by importing or capturing photos and videos to build your travel diary."
    };
  }

  const sorted = [...pins].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  let tripCount = 1;

  for (let i = 1; i < sorted.length; i += 1) {
    const gapMs = sorted[i].createdAt.getTime() - sorted[i - 1].createdAt.getTime();
    const distanceKm = approximateDistanceKm(sorted[i], sorted[i - 1]);
    if (gapMs > 1000 * 60 * 60 * 24 * 10 || distanceKm > 300) {
      tripCount += 1;
    }
  }

  const mediaVideos = pins.filter((pin) => pin.mediaType === "video").length;
  const companionMoments = Math.round(pins.length * 0.35 + mediaVideos * 0.2);
  const landmarkMoments = Math.round(pins.length * 0.25);

  return {
    trips: tripCount,
    countriesHint: Math.max(1, Math.round(tripCount * 1.2)),
    citiesHint: Math.max(1, Math.round(pins.length * 0.3)),
    dateRange: getDateRangeText(pins),
    companionMoments,
    landmarkMoments,
    narrative: `You captured ${pins.length} geotagged moments across roughly ${tripCount} travel chapters. Your timeline suggests a balanced mix of people memories and place-based highlights.`
  };
};

export const buildVideoSuggestions = (pins: TravelPin[]): Suggestion[] => {
  if (pins.length === 0) {
    return [
      {
        title: "First Journey Reel",
        reason: "Import media with location metadata to auto-generate your first cinematic recap."
      }
    ];
  }

  const videos = pins.filter((pin) => pin.mediaType === "video");
  const photos = pins.filter((pin) => pin.mediaType === "photo");
  const totalVideoDuration = videos.reduce((sum, video) => sum + (video.durationSeconds ?? 0), 0);

  return [
    {
      title: "World Roam Map Story",
      reason: `Animate ${pins.length} map pins in chronological order with transitions between cities.`
    },
    {
      title: "Family & Friends Montage",
      reason: `Blend ${photos.length} photos with your strongest ${Math.max(1, Math.round(totalVideoDuration / 15))} video highlights.`
    },
    {
      title: "Monuments in Motion",
      reason: "Use location clusters to build mini chapters around landmarks and skyline stops."
    }
  ];
};
