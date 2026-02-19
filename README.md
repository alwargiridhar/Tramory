# Tramory

Tramory is a map-based travel diary mobile app (Expo + React Native) that:

- requests permission for **gallery**, **camera**, and **location**;
- scans photo/video metadata from the media library;
- pins geotagged memories on a world map to show where the user roamed;
- produces an overall travel synopsis; and
- suggests video/story ideas from imported media.

## Run

```bash
npm install
npm run start
```

Then open with Expo Go on Android/iOS.

## Notes

- Geotagging requires location services when capturing media.
- The app imports up to 300 recent assets and extracts metadata with `expo-media-library`.
