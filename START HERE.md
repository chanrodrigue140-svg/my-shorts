# ShortsPack (phone): start here

Make animated short videos with Claude: drawn characters with real 3D volume in rich 3D worlds, for any topic you choose. **No graphics card needed.** Run it from your phone in a Claude cloud session, or on any computer (Windows, Mac or Linux, including laptops with only built-in graphics).

## You need
- A phone with the Claude app (or claude.ai/code in the phone's browser), on a paid plan that includes Claude Code
- A free GitHub account (github.com): your videos and this pack live there
- This zip
- A voice for your videos: your own recording, or a voice app

## Set it up (once, about 20 minutes)
1. On github.com, tap **+** → **New repository**. Name it (for example `my-shorts`), choose **Private**, tick **Add a README**, and create it.
2. In the new repository tap **Add file** → **Upload files**, pick this zip, and tap **Commit changes**.
3. In the Claude app open **Code**, connect your GitHub if asked, choose the `my-shorts` repository, and start a new session.
4. The first time, the session needs internet access to install the video tools. If Claude says a download was blocked, open the environment's settings and turn network access on (full access), then start a new session.
5. Type: **Unzip the ShortsPack zip here and set it up.** Claude installs the tools, asks about your channel, and makes a test picture.

## Or set it up on a computer (no graphics card needed)
1. Unzip the pack to a simple folder (for example `C:\ShortsPack`).
2. Open the Claude desktop app, go to **Code**, and choose that folder. Check: when you open it, you see **START HERE.md** and **CLAUDE.md** right away. If you only see one more folder, open that one instead.
3. Type: **set it up.** On Windows Claude uses `setup/setup-windows.ps1`, on Mac or Linux `setup/setup.sh`. It asks before installing anything.
4. The video is drawn on the processor (v1 quality, 720×1280). Want the sharper 1080p look with depth of field and glass? That is the **v2** pack, which uses a graphics card.

## Make a video (just type in plain words)
1. **ideas** → 6 video ideas. Pick one.
2. **write it** → the script. Ask for changes until you like it.
3. Record the script, or make the voice in a voice app.
4. Send the voice file in the chat and type **make the video**. Claude shows you every scene as a picture first. Say OK or what to change.
5. Claude makes the video. It takes a while (about an hour per minute of video, longer for scenes with many people). Keep the session open until it's done.
6. Claude puts the finished video (your voice is already in it) and a cover in your GitHub repository and sends you the link: tap the file → **⋯** → **Download**. It is ready to post.

## Good to know
- **"I don't like …"** tells Claude what to change. It remembers it for the next video.
- **how far is it?** tells you how far your video is.
- **better sounds** adds a free professional sound library (on a computer) or your own sound files. Optional.
- **change my style** gives your people another body style and picture finish (see `assets/styles.jpg`).
- **change my channel** changes what your channel is about.
- Whisper times the words in most languages (English, Tagalog, Spanish …). Languages with other alphabets are not tested yet.
- Claude checks facts, but read them yourself before you post.
