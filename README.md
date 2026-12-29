# Hearse

A gothic speedrun timer for Windows, built on LiveSplit's core. It opens your normal LiveSplit splits, so you can switch over and back any time.

<img src="docs/timer.png" width="330" alt="The Hearse timer in the middle of a run">

**[Download Hearse 1.0](../../releases/latest)** and get `Hearse-1.0.zip`.

## Start

1. Unzip the whole folder somewhere you can save to, like your Desktop.
2. Open `Hearse.exe`. Windows may warn you because the app is new and not signed. Press **More info**, then **Run anyway**.
3. Press **Menu**, **Open Splits**, and pick your `.lss` file.
4. Press **Menu**, **Settings**, and set your keys, pedal or controller.

Already use LiveSplit? Put the Hearse folder inside your LiveSplit folder before the first start, and it picks up your hotkeys and recent splits. Use one of them at a time, because both listen for the same hotkeys.

You need 64-bit Windows 10 or 11. If the window stays blank, install Microsoft's free [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/).

## What it does

- **Race your PB video.** It starts, pauses and stops with your timer. Use a file or a YouTube link.
- **24 themes**, including a color blind safe one, a high contrast one and a dim one for late nights.
- **Six sound sets** for splits, golds, resets and PBs, or use your own sounds.
- **Any input.** Keyboards, foot pedals, button boxes, controllers and MIDI pads.
- **Breaks** with a drink that empties while you rest.
- **Emotes** that pop up on stream when you press a key.
- **Retiming**, frame by frame, with a note ready for moderators.
- **Discord, socials and Spotify.** Post your PBs and show your song. Spotify needs [Spicetify](https://spicetify.app).
- **LiveSplit's auto splitters**, comparisons and world records from speedrun.com.
- **Backups.** The last 40 versions of your splits are kept, and every save is checked before it replaces your file.

![The Look page with all the themes](docs/look.png)

![The Break page with its drinks](docs/break.png)

## Put it on stream

In OBS or Streamlabs, add a Browser Source, tick **Local file**, and pick a file from the `stream` folder inside your Hearse folder.

| File | Size |
| --- | --- |
| `Timer.html` | 460 wide, as tall as your layout |
| `Timer with PB video.html` | 460 x 424 |
| `Run stats.html` | 530 x 128, or 530 x 200 to add the ghost walk |
| `Spotify.html` | 800 x 200 |
| `Break.html` | 640 x 360 |
| `Emotes.html` | 1920 x 1080 |
| `PB video.html` | 640 x 360 |

A source shows nothing while Hearse is closed and comes back by itself when you open it.

<img src="docs/stats.png" width="530" alt="Run stats with the ghost walk, one gravestone for each split">

## Update

Replace everything except the `data` folder. That is where your settings and backups live, so don't share it.

## Privacy

Hearse runs on your PC and only your PC can reach it. It goes online only for Discord posting, speedrun.com records, YouTube videos, song covers and LiveSplit's auto splitters.

## Build it yourself

`source/build.sh <engine folder> <out.exe>` builds `Hearse.exe` on Linux with the .NET SDK and Mono's 4.8 reference files. For example: `source/build.sh "$PWD/engine" Hearse.exe`

## Make it your own

Hearse is under the [MIT License](LICENSE), so you can change it, build on it and share your version. Keep the license notice with it. The pieces it uses keep their own licenses, listed in [Licenses.txt](Licenses.txt).

## Credits

Made by [GothrockMike](https://twitch.tv/GothrockMike).

Built on [LiveSplit](https://github.com/LiveSplit/LiveSplit) by Christopher Serr, Sergey Papushin and contributors (MIT License). Hearse is not made or endorsed by the LiveSplit team. Everything else it uses is listed in [Licenses.txt](Licenses.txt).
