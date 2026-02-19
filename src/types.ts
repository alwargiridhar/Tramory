export type TravelPin = {
  id: string;
  uri: string;
  latitude: number;
  longitude: number;
  createdAt: Date;
  mediaType: "photo" | "video";
  durationSeconds?: number;
};

export type TravelSynopsis = {
  trips: number;
  countriesHint: number;
  citiesHint: number;
  dateRange: string;
  companionMoments: number;
  landmarkMoments: number;
  narrative: string;
};

export type Suggestion = {
  title: string;
  reason: string;
};
