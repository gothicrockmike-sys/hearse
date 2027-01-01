# Paceline

A clean speedrun timer for Windows, built on LiveSplit's core. It opens your normal LiveSplit splits, so you can switch over and back any time.

<img src="docs/timer.png" width="330" alt="The Paceline timer in the middle of a Super Mario 64 run">

**[Download Paceline 2.0](../../releases/latest)** and get `Paceline-2.0.zip`.

## Start

1. Unzip the whole folder somewhere you can save to, like your Desktop.
2. Open `Paceline.exe`. Windows may warn you because the app is new and not signed. Press **More info**, then **Run anyway**.
3. The setup guide asks how your timer should look, what you run and which buttons you use. You can skip it.

It starts with LiveSplit's own keys, so **Num 1** starts and splits.

Already use LiveSplit? Put the Paceline folder inside your LiveSplit folder before the first start, and it picks up your hotkeys and recent splits. Use one of them at a time, because both listen for the same hotkeys.

You need 64-bit Windows 10 or 11. If the window stays blank, install Microsoft's free [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/).

## What it does

- **A simple timer first.** Title, splits, timer and previous segment. Add as much or as little as you like.
- **Game library.** Over 52,000 games from speedrun.com, with their categories. It can also find your game by itself from the windows you have open.
- **Run stats.** Your PBs over time, where runs end, and the splits with the most time to gain.
- **Practice** one split or a stretch of them without touching your real attempts.
- **Your controller on the timer.** Show your stick, gate, bowl, gears, PCB and more beside the console.
- **Race a record.** Pace against a time, another runner's splits file, or split times you type in.
- **Race your PB video.** It starts, pauses and stops with your timer.
- **Live on [therun.gg](https://therun.gg)**, with your own upload key.
- **Any input.** Keyboards, foot pedals, button boxes, controllers and MIDI pads.
- **Themes, icons and sounds**, including color blind safe and high contrast themes, and SM64 icons.
- **Discord, socials and Spotify.** Post your PBs and show your song. Spotify needs [Spicetify](https://spicetify.app).
- **LiveSplit's auto splitters**, comparisons and world records from speedrun.com.

![Your controller, with a gate and PCB filled in](docs/controller.png)

![The Look page with its themes](docs/look.png)

## Put it on stream

Right-click the timer, then **Settings**, **Stream**. Add the things you want, drag them into place, and put it on stream with one button for Streamlabs or one file for OBS. You do that once. Changes you make later show up by themselves.

You can also add single pieces as a Browser Source with **Local file** ticked. They are in the `stream` folder, and `READ ME FIRST.txt` lists their sizes.

## Update

Replace everything except the `data` folder. That is where your settings and backups live, so don't share it.

## Privacy

Paceline runs on your PC and only your PC can reach it. It goes online only for Discord posting, speedrun.com records and categories, YouTube videos, song covers, therun.gg, the check for new versions and LiveSplit's auto splitters.

## Build it yourself

`source/build.sh <engine folder> <out.exe>` builds `Paceline.exe` on Linux with the .NET SDK and Mono's 4.8 reference files. For example: `source/build.sh "$PWD/engine" Paceline.exe`

## Make it your own

Paceline is under the [MIT License](LICENSE), so you can change it, build on it and share your version. Keep the license notice with it. The pieces it uses keep their own licenses, listed in [Licenses.txt](Licenses.txt).

## Where is Hearse?

This page used to be Hearse, the gothic timer Paceline grew out of. [Hearse 1.0](../../releases/tag/v1.0) is still here to download, and Paceline opens its layouts.

## Credits

Made by [GothrockMike](https://twitch.tv/GothrockMike).

Built on [LiveSplit](https://github.com/LiveSplit/LiveSplit) by Christopher Serr, Sergey Papushin and contributors (MIT License). Paceline is not made or endorsed by the LiveSplit team. Everything else it uses is listed in [Licenses.txt](Licenses.txt).
