# SDKWork Music Flutter Mobile Application

Suno-aligned Flutter (iOS/Android) app for SDKWork Music: Material 3 dark
theme, `go_router` shell, `provider` player, typed `package:http` service.

## Routes & screens

Shell (bottom NavigationBar): `/` Home (shelves), `/discover` (search +
suggestions + charts/artists/albums/playlists), `/create` (Simple/Custom
generation form), `/library` (Saved/History/Generations/Playlists tabs),
`/profile` (entitlements, notifications, demo status).

Outside the shell: `/tracks/:id` (player, comments, like, add-to-playlist,
download entitlement, Extend/Cover, Report), `/playlists/:id`,
`/charts/:id`, `/artists/:id`, `/generations/:id` (3s polling until
terminal, variants + events), `/notifications`.

Extend/Cover prefill Create via query params (`prompt`, `lyrics`, `style`,
`mode`, `referenceDriveUri`).

## Backend & demo fallback

API base: `--dart-define=SDKWORK_MUSIC_API_BASE_URL=...` (default
`http://127.0.0.1:18080`), prefix `/app/v3/api`. Tenant is server-resolved
from the access token; the client never sends tenant/org ids. Any read
error falls back to demo data ported from the PC mock (same ids/titles,
e.g. Digital Dreams / The SDK Workers) and flags `demoMode` (Demo badge);
writes fall back to demo-constructed objects.

Playback is simulated (progress timer in `PlayerController`): no audio
plugin was available in the pub cache, so no audio is streamed yet, but
play events and playback sessions are still reported.

## Development

```bash
flutter pub get
flutter run
flutter analyze
flutter test
```

## Structure

- `lib/models/music.dart` — tolerant DTOs (string int64 ids, media `bestUrl`)
- `lib/services/music_service.dart` — envelope-unwrapping API client
- `lib/services/player_controller.dart` — simulated queue/player (ChangeNotifier)
- `lib/routes/app_router.dart` — shell + detail routes
- `lib/screens/`, `lib/widgets/` — screens and cards/rows
