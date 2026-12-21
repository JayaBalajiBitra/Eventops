# EventOps — Video Recording Guide

## Current Workstation Status

- **Automatic video capture status:** Unavailable on this workstation (`ffmpeg`/`ffprobe` are not installed, and Playwright's `recordVideo` requires `ms-playwright/ffmpeg-mac`).
- **Honest disclosure:** No empty or simulated `EventOps_Demo.mp4` was generated. `deliverables/video/` contains the complete, ready-to-record [storyboard.md](storyboard.md), [narration-script.md](narration-script.md), and this recording guide.

## Shortest Manual Recording Sequence (macOS Native — Zero Extra Installs)

1. **Start the local EventOps stack** (in two terminals):
   ```sh
   export PATH="$PWD/.tools/node/bin:$PATH"
   npm run seed
   npm run dev
   ```
   *(Ensure `mongod` is running on `127.0.0.1:27017` — it is already running on this workstation.)*
2. **Prepare Chrome (`1920×1080`):**
   - Open `http://127.0.0.1:5173` in Google Chrome.
   - Hide bookmarks bar, close unrelated tabs, and enable Do Not Disturb so no personal notifications appear.
3. **Record with macOS Screenshot (`Cmd + Shift + 5`):**
   - Select **Record Selected Portion** (frame the `1920×1080` browser window), open **Options** → select your **Microphone**, and click **Record**.
   - Follow [storyboard.md](storyboard.md) Scenes 1–10 while reading [narration-script.md](narration-script.md) (~3–4 minutes).
   - Use synthetic data only (`Audio system failure at main stage`, `Technical`, `High`, `Main Stage`).
4. **Export H.264 MP4:**
   - Open the `.mov` recording in **QuickTime Player** → **File → Export As → 1080p** (produces H.264 `.mov`/`.mp4`; rename or save to `deliverables/video/EventOps_Demo.mp4`).
   - If `ffmpeg` is later installed (`brew install ffmpeg`), you can normalise to exact 30 FPS H.264 MP4:
     ```sh
     ffmpeg -y -i input.mov -c:v libx264 -r 30 -pix_fmt yuv420p -preset medium -crf 20 -c:a aac -b:a 160k deliverables/video/EventOps_Demo.mp4
     ```
5. **Delivery:** `deliverables/video/*.mp4` is excluded in `.gitignore` so large media stays out of Git history. Upload `EventOps_Demo.mp4` to Google Drive with *"Anyone with the link can view"* permission and paste the link into your submission email.
