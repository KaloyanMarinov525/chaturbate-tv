# Chaturbate TV

A native Android TV app for browsing and watching public Chaturbate live rooms with a remote. It is
built for personal use and sideloading, not for a store. It also runs on the Apple TV
simulator (see [tvOS](#tvos-on-a-mac)).

- **Home**: room grid with gender / tag / sort filters, Favourites and Recently watched rows, and a
  refresh every 2 minutes while Home is on screen.
- **Player**: native HLS (Media3). ◀ ▶ switches to the previous or next room in the list you came
  from, and Back returns focus to the room you last watched.
- **Favourites and Recently watched**: stored on the device, with an online/offline marker.
- **Search** by username or `#tag`, using the TV's on-screen keyboard.

Out of scope: chat, login, tipping, private shows, and anything that handles account credentials.

Stack: Expo SDK 58 + [`react-native-tvos`](https://github.com/react-native-tvos/react-native-tvos)
0.88 (Continuous Native Generation via `@react-native-tvos/config-tv`), Expo Router (file-based,
native stack), Redux Toolkit (slices, RTK Query, listener middleware), zod, react-native-video 6
(Media3), react-native-mmkv 4, expo-image, Reanimated.

## Remote controls

| Where  | Key                   | Action                                             |
| ------ | --------------------- | -------------------------------------------------- |
| Lists  | D-pad                 | Move between rows and cards                        |
|        | OK                    | Open the room                                      |
|        | Hold OK               | Add / remove favourite (a toast confirms)          |
|        | Back                  | Scrolled down: back to the top. At the top: exit   |
| Player | ◀ ▶ (or CH+/CH−, ⏮ ⏭) | Previous / next room                               |
|        | ▲ ▼, OK               | Show room info (hides after 4 s)                   |
|        | Hold OK               | Add / remove favourite                             |
|        | Back                  | Back to the list, focused on the room last watched |
| Search | OK on the field       | Open the keyboard; type a name part or `#tag`      |
|        | ▼                     | Into the results                                   |

## Prerequisites

- Node.js 20.12 or newer (developed on 26)
- Ruby 3.2 or newer + Bundler, for the fastlane release build. Windows:
  `winget install --id RubyInstallerTeam.RubyWithDevKit.3.4 --exact`, then `gem install bundler`.
  macOS: a Homebrew or rbenv Ruby (not the system Ruby).
- JDK 17 (React Native's supported version). The scripts look in `JDK17_HOME`, then
  `~/.jdks/jdk-17`, then `JAVA_HOME`, so a newer system Java can stay the default.
- Android SDK with `platform-tools`, `platforms;android-36`, `build-tools;36.0.0` and
  `cmake;3.31.6`. Set `ANDROID_HOME` (defaults: `%LOCALAPPDATA%\Android\Sdk` on Windows,
  `~/Library/Android/sdk` on macOS). `sdkmanager` and `avdmanager` come with the SDK's
  command-line tools (Android Studio: **SDK Manager → SDK Tools**), in
  `$ANDROID_HOME/cmdline-tools/latest/bin`.
- tvOS only: a Mac with Xcode, its tvOS simulator (`xcodebuild -downloadPlatform tvOS`) and
  CocoaPods.
- Windows only: long paths enabled (`HKLM\SYSTEM\CurrentControlSet\Control\FileSystem\LongPathsEnabled = 1`).
  The local plugin `plugins/withCmakeVersion.ts` pins CMake 3.31.6 because the default CMake's
  ninja fails on React Native's long codegen paths.

## Setup

```bash
npm install
bundle install            # fastlane (versions pinned in Gemfile.lock)
cp .env.example .env      # then fill in both values
```

| Variable                          | Meaning                                                                          |
| --------------------------------- | -------------------------------------------------------------------------------- |
| `EXPO_PUBLIC_CHATURBATE_CAMPAIGN` | Your affiliate campaign code (the `wm` value). The mock site accepts any value.  |
| `EXPO_PUBLIC_SITE_ORIGIN`         | Required: `https://chaturbate.com`, or `http://localhost:8090` for the mock site |

Both values are inlined into the JS bundle at build time, so restart Metro (`--clear`) or rebuild
after changing them. `.env` and `credentials/` are gitignored and must never be committed.

`src/config/env.ts` validates them with [t3-env](https://env.t3.gg/). An empty value counts as not
set. A missing site origin, or a malformed one (e.g. `localhost:8090`, without `http://`), stops the
app at startup with "Invalid environment variables" and the variable's name in the Metro log. There
is no default origin, so a missing `.env` never sends requests to the real site. To add a variable,
add it to `client` **and** `runtimeEnvStrict` there (Expo only inlines literal `process.env.NAME`
reads).

## Run on the Android TV emulator

```bash
# once: a 1080p Android TV device (any recent "google-tv" or "android-tv" image).
# On an Apple silicon Mac, use arm64-v8a instead of x86_64 in both commands.
sdkmanager "system-images;android-36;google-tv;x86_64"
avdmanager create avd -n AndroidTV_1080p -k "system-images;android-36;google-tv;x86_64" -d tv_1080p

npm run emulator          # starts the TV emulator (if not running) and waits for it to boot
npm run android           # builds + installs "Chaturbate TV Dev", starts Metro
```

`npm run emulator` picks `AndroidTV_1080p` (or the first AVD with "tv" in its name; pass another
name with `npm run emulator -- <avd>`, a full boot with `-- --cold`). It also turns on the AVD's
keyboard input, which `avdmanager` leaves off.

`npm run android` is `expo run:android` with JDK 17 and the Android SDK found automatically (no
global `JAVA_HOME` needed). The debug build is a separate app, **Chaturbate TV Dev**
(`com.chaturbatetv.app.dev`), so it installs next to a sideloaded release build instead of
clashing with its signing key. It keeps its own favourites and recents. It is a development build
(`expo-dev-client`): it connects to Metro by itself, and opened while Metro is not running it
shows Expo's launcher, where you pick the server once Metro is up.

`android/` and `ios/` are generated (CNG) and gitignored: change `app.config.ts` or `plugins/`,
never the native folders. Regenerate with `npm run prebuild:tv`.

| Remote   | Emulator keyboard                     | adb                                                            |
| -------- | ------------------------------------- | -------------------------------------------------------------- |
| D-pad    | Arrow keys                            | `adb shell input keyevent KEYCODE_DPAD_DOWN`                   |
| OK       | Enter                                 | `adb shell input keyevent KEYCODE_DPAD_CENTER`                 |
| Hold OK  | Hold Enter for about a second         | `adb shell input keyevent --duration 1000 KEYCODE_DPAD_CENTER` |
| Back     | Ctrl+Backspace, or ◁ in the toolbar   | `adb shell input keyevent KEYCODE_BACK`                        |
| Home     | Ctrl+H                                | `adb shell input keyevent KEYCODE_HOME`                        |
| Dev menu | Ctrl+M (or `m` in the Metro terminal) | `adb shell input keyevent KEYCODE_MENU`                        |

Click the emulator window first so it has keyboard focus. Mouse clicks on the screen do nothing:
Android TV has no touch input. The **⋯** button on the emulator's toolbar opens Extended controls,
which include a clickable **Directional pad**.

## Build the release APK (fastlane, fully local)

Builds run on your machine with [fastlane](https://docs.fastlane.tools/): no EAS and no cloud
build service. The `android release` lane in `fastlane/Fastfile` runs `expo prebuild` (clean),
then Gradle `assembleRelease` with JDK 17, copies the APK to `dist/` and prints its signing
certificate.

```bash
npm run keystore          # once: creates credentials/release.keystore + keystore.properties
npm run build:apk         # = bundle exec fastlane android release → dist/chaturbate-tv-<version>.apk
```

Lane options are fastlane `key:value` arguments, so they work the same in PowerShell and bash:

```bash
bundle exec fastlane android release abi:arm64-v8a      # one ABI: smaller APK, faster build
bundle exec fastlane android release clean:false        # reuse the existing android/ folder
```

- **Back up `credentials/`.** Android only installs an update over the app if it is signed with
  the same key. Without the key you have to uninstall first, which deletes favourites. To build
  on a second computer, copy `credentials/` there instead of running `npm run keystore` again.
- The default APK is universal: `armeabi-v7a` (many TVs run a 32-bit userland), `arm64-v8a` and
  `x86_64` (emulator).
- A build without a site origin or a campaign code is refused. With the mock site's origin
  (`http://localhost:8090`) in the environment or `.env`, the lane builds a demo APK
  (`…-demo.apk`). It only shows rooms while `npm run mock-site` runs on the computer the device
  is connected to over adb. Only such a build may use plain HTTP
  (`plugins/withMockSiteCleartext.ts`).
- The lane prints the signing certificate and fails if `credentials/` exists but the APK came out
  debug-signed. A full clean build takes about 8 minutes on a 16-core PC.
- Release builds use Hermes (the Expo default; `hermesEnabled=true` in the generated project).
- fastlane's usage metrics are switched off in the Fastfile (`opt_out_usage`). fastlane warns if
  the locale is not UTF-8; that is harmless for these Android lanes. To silence it, set the user
  environment variables `LC_ALL` and `LANG` to `en_US.UTF-8`.

## Sideload onto the TV

1. On the TV: **Settings → Device Preferences → About** (or **System → About**), press **Build**
   7 times to unlock Developer options. In **Developer options**, turn on **USB debugging** and
   **Wireless debugging** (older TVs call it **Network debugging**).
2. Connect adb to the TV. The computer must be on the same network.
   - **Wireless debugging (Android 11 and later)** needs a one-time pairing. On the TV, open
     **Wireless debugging → Pair device with pairing code** and run, while the code is on screen:

     ```bash
     adb pair <tv-ip>:<pairing-port> <6-digit-code>
     ```

     The address on the main **Wireless debugging** screen (`<tv-ip>:<port>`) is the one to
     install to. Its port changes when the TV restarts or wireless debugging is switched off and
     on, and `adb mdns services` lists the current one. Pairing is remembered.

   - **Network debugging (older TVs)** uses port `5555` and asks "Allow debugging?" on the TV on
     the first connection.
3. Install the newest APK in `dist/`:

   ```bash
   bundle exec fastlane android install device:<tv-ip>:<port>
   ```

   This runs `adb connect` and `adb install -r`. Pass `apk:<path>` for a specific file. Plain adb
   works too: `adb connect <tv-ip>:<port>` then `adb install -r dist/chaturbate-tv-1.0.0.apk`.

4. The app appears in the TV's app row with its banner. Some launchers list it under
   **Apps → See all apps** first; hold OK on it to add it to favourites there.

**Updating:** bump `version` / `android.versionCode` in `app.config.ts` (and `package.json`),
rebuild, and run the same install lane. `INSTALL_FAILED_UPDATE_INCOMPATIBLE` means the APK was
signed with a different key than the installed app.

## How streams are resolved

All stream URL logic lives in **`src/services/streamResolver.ts`**, with its endpoints and patterns
in `streamResolver.constants.ts` and its types in `streamResolver.types.ts`. When the site changes,
those are the only app files to fix; the parsers have unit tests in
`src/services/streamResolver.test.ts`. The mock site (`scripts/serve-mock-site.mjs`) imitates the
site's answers, so change it to match. The site's origin comes from `EXPO_PUBLIC_SITE_ORIGIN`.

- The room list comes from the affiliate online-rooms feed (all pages, up to 20 × 500 rooms),
  validated per room with zod. Invalid rooms are dropped, not fatal.
- Opening a room asks the site player's edge endpoint for the HLS playlist, falling back to the
  chat video context endpoint. Playlist URLs are single-use, so they are resolved fresh on every
  open, retry and auto-recovery, and never cached.
- Offline, away, private, hidden, geo-blocked, rate-limited and challenge responses are shown as
  clear states in the player with Retry / Next room. They are never bypassed.

## Project layout

```
app.config.ts                 Expo config: TV plugin, video, local plugins
plugins/                      Config plugins: release signing + ABIs, dev app variant, proxy
                              certificate for the dev app, plain HTTP for the mock site, CMake pin
fastlane/                     Local release build + install lanes (Gemfile pins fastlane)
scripts/                      TV emulator start, dev run, mock site, TV asset generation,
                              release keystore
src/config/env.ts             Environment, validated with t3-env
src/services/                 streamResolver.ts, HTTP, storage (MMKV)
src/theme/                    Colours, spacing, overscan-safe margins, glyphs
src/utils/                    Generic functions: formatting, text cleanup, retry, list shortening
src/hooks/                    Generic React hooks: the TV focus zoom, return to the top of the stack
src/store/                    Redux store: feature slices + RTK Query, listeners, hooks, DevTools
src/providers/                AppProviders: every app-wide provider (Redux store, navigation theme)

Routes (Expo Router; each file maps a URL to a page):
src/app/_layout.tsx           Root: AppProviders around RootLayout
src/app/index.tsx             /                   Home
src/app/search.tsx            /search             Search
src/app/player/[username].tsx /player/<username>  Player (zapping changes the param)

UI (Atomic Design, one folder per component):
src/components/atoms/         Screen, AppText, FocusableButton, FocusRow, Badge, Skeleton,
                              SearchField, VideoSurface
src/components/molecules/     RoomCard, KeyHint, SectionTitle, TagChipRow, StateView
src/components/organisms/     Header, RoomGrid, LibraryRow, FilterBar, PlayerOverlay, ToastHost
src/pages/                    HomeScreen, SearchScreen, PlayerScreen (layout, data, navigation),
                              CrashScreen (shown in place of a screen that throws)
src/layouts/                  RootLayout: the frame around every page (stack, toasts, tvOS Menu key)

Logic (no UI):
src/features/rooms/           Feed client + schema, RTK Query snapshot API, room model, list focus
                              (see AGENTS.md, TV focus)
src/features/home/            Filters slice, visible rooms and filter tags, Back-to-top, initial focus
src/features/player/          Stream lookup, playback state, remote handling, playback session slice
src/features/library/         Favourites + recently watched (slice, saved to MMKV as versioned JSON)
src/features/search/          Username/tag search
src/features/toast/           Toast slice
```

See AGENTS.md for which level a new component belongs to.

## Development

```bash
npm run emulator          # TV emulator up (or skip it and use the real TV, see below)
npm run mock-site         # in its own terminal, when .env points at the mock site (below)
npm run android           # once per session: native build if needed, install, Metro
npm start -- --clear      # Metro only, when the dev app is already installed: then open
                          # "Chaturbate TV Dev" on the device
npm test -- --watch       # Jest in watch mode
npm run coverage          # Jest with coverage: summary in the terminal, report in coverage/
npm run coverage:open     # opens that report (coverage/index.html) in the browser
npm run verify            # typecheck + ESLint + Prettier check + Jest, before committing
```

- **JS/TS changes** (everything in `src/`) apply instantly with Fast Refresh; `r` in the Metro
  terminal reloads the app.
- **Native changes** (a new native package, `app.config.ts`, `plugins/`) need
  `npm run prebuild:tv` and then `npm run android` again. After adding a native package, also
  restart Metro with `npm start -- --clear` (its cache predates the package).
- **`.env` changes** are inlined at bundle time: restart Metro with `npm start -- --clear`.
- **Demo data:** with `EXPO_PUBLIC_SITE_ORIGIN=http://localhost:8090` in `.env`, the app talks to
  the mock site (`scripts/serve-mock-site.mjs`) instead of the real one, through the same feed
  client and stream resolver. The mock site answers in the site's formats with demo rooms, public
  test streams, and `demo_offline`, `demo_private` and `demo_blocked`, which play as offline,
  private and blocked. Home shows a **DEMO DATA** badge. `npm run mock-site -- --rooms 5000` serves
  thousands of rooms, enough to check holding Up and Down in the grid. It only listens on this
  computer and keeps `adb reverse` set up for every connected Android device, so `localhost` on
  the emulator or TV reaches it. The tvOS simulator shares the Mac's `localhost`.
- **Debugging:** `j` in the Metro terminal opens React Native DevTools (console, breakpoints,
  React components). Native and player errors: `adb logcat *:E`.
- **Network requests:** in React Native DevTools, the **Expo Network** tab lists every request
  the dev app makes over HTTP (the room feed, the stream lookup) with headers and bodies. It records
  only while it is open: reload the app with the tab open to see the startup requests. The video
  itself (HLS playlists and segments) is loaded natively and only shows in Charles (below).
- **Redux DevTools:** with the dev app running, press `Shift+M` in the Metro terminal and choose
  `redux-devtools-expo-dev-plugin`. It opens in the browser with every action, the state after it and
  what changed. Lists are cut to 50 items there (`… 6,001 more`); the app has them all. **Jump** takes
  the app back to that action, and it stays there until you jump to the last one.
- **On the real TV:** with the TV connected over Wi-Fi (see "Sideload onto the TV"),
  `npm run android -- --device` lets you pick it. The dev app then loads its JS from Metro on this
  computer, over adb.

### Watch all traffic in Charles (dev app)

Charles also shows what DevTools cannot: the HLS playlists and video segments. The dev app trusts
Charles's certificate (`plugins/withDebugProxyTrust.ts`); release builds never do.

1. In Charles, **Help → SSL Proxying → Save Charles Root Certificate…** as
   `certs/debug-proxy-ca.pem` in this repo. It is gitignored: every Charles install has its own.
   Then **Proxy → SSL Proxying Settings…**: tick **Enable SSL Proxying** and add the hosts to
   decrypt (`*` for all).
2. Rebuild the dev app so it embeds the certificate: `npm run prebuild:tv`, then
   `npm run android`. (Android TV has no screen for installing a certificate yourself.)
3. Send the device's traffic through Charles, which listens on port 8888:

   ```bash
   adb shell settings put global http_proxy 10.0.2.2:8888     # emulator: 10.0.2.2 is this computer
   adb shell settings put global http_proxy <PC's LAN IP>:8888 # real TV on the same network
   adb shell settings put global http_proxy :0                # when done: connect directly again
   ```

   A real TV makes Charles (and possibly the Windows firewall) ask once whether to allow it. The
   setting survives reboots: while Charles is closed, the device has no internet until you clear
   it.

## Troubleshooting

| Symptom                                         | Cause / fix                                                                 |
| ----------------------------------------------- | --------------------------------------------------------------------------- |
| "Campaign code missing" on Home                 | `.env` was missing when the bundle was built: fill it in and rebuild        |
| "Invalid environment variables" at startup      | A `.env` value is not allowed; the Metro log names it (see Setup)           |
| "No connection" with the mock site              | Start `npm run mock-site`; Android reaches it through `adb reverse`         |
| A room says Offline / Private / Away            | That is the room's real state from the site                                 |
| "Blocked" with Retry                            | The site answered with a challenge, rate limit or geo block. Wait and retry |
| All rooms fail to play after a site update      | Fix the parsing in `src/services/streamResolver.ts` (see its tests)         |
| No internet on the emulator or TV after Charles | The proxy is still set: `adb shell settings put global http_proxy :0`       |
| Build fails with paths over 260 chars (Windows) | Enable long paths and install `cmake;3.31.6`                                |
| Release APK signed with the debug key           | Run `npm run keystore` (once) and rebuild                                   |
| Keyboard does nothing in the emulator           | Close the emulator and start it with `npm run emulator` (turns keys on)     |
| Red screen "NativeWorklets … bytecode" at start | Metro predates the Reanimated install: stop it, then `npm start -- --clear` |

## tvOS (on a Mac)

```bash
npx expo prebuild --platform ios --clean     # generates a tvOS project (isTV: true)
npm run ios -- --device "Apple TV 4K (4th generation) (at 1080p)"
```

`npm run ios` is the development build, with Metro. A standalone Release build, which runs without
Metro, comes from fastlane:

```bash
npm run build:tvos        # = bundle exec fastlane ios release → dist/chaturbate-tv-<version>-tvos-simulator.app
npm run install:tvos      # boots an Apple TV simulator, installs that app and opens it
bundle exec fastlane ios install device:"<name>"        # a specific simulator (name or UDID)
```

The lanes follow the same `.env` rules as the APK (`-demo` in the name with the mock site). They
build for the simulator only: an app for a real Apple TV has to be signed with an Apple developer
team, which is not set up. A build takes about 9 minutes on a 10-core Mac.

`xcrun simctl list devices available` lists the simulators. To work in Xcode, open
`ios/ChaturbateTV.xcworkspace`. The minimum is tvOS 16.4, which Expo SDK 58 requires. Debug and
Release builds were tested on the tvOS 27.2 simulator with demo data, not on a real Apple TV.

The remote works as in the table above, with Menu as Back, except:

- **Search:** press OK on the field to open the keyboard. Its **search** button keeps what you typed;
  Menu cancels it and brings the old text back.
- **Home:** Menu leaves the app, so there is no Back-to-top.

tvOS may purge app storage under pressure, so favourites are best-effort there.
