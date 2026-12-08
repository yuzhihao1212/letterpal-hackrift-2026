# Run Letterpal on your own computer (Mac or Windows)

For judges and anyone else who wants to run it locally. It takes about 5 minutes.

> **TODO (Yu):** the repository `letterpal-hackrift-2026` is private for now, so the clone and download links below only work with access. Check them once the public address is settled, then delete this note.

**Just want to try it?** You don't need to install anything. Open the live app at **https://letterpal-n64wsjkiaa-as.a.run.app** on your phone or laptop and follow [Try it in 60 seconds](README.md#try-it-in-60-seconds). It's also the best way to test the microphone on a phone, because browsers only allow the mic on `https://` pages or on `localhost`.

## Pick a mode

| | Demo mode | Full mode |
| --- | --- | --- |
| Gemini API key | Not needed | Needed |
| The four sample letters (HDB bill, Hospital bill, Scam SMS, HDB Nov notice) | Work, from results saved earlier with Gemini. The page shows "Saved demo result" | Work, live from Gemini |
| Suggested questions | Answered for the first three sample letters | Work |
| Listen (voice) | Saved voice in English and Chinese for the sample letters | All four languages |
| Your own photo of a letter, questions you speak | Not available | Work |

Start in demo mode if you don't have a key. You can add one later without reinstalling.

To get a key, sign in at https://aistudio.google.com/apikey and create one. It's free to create; the app cost about US$0.03 a letter at list prices when measured on 5 Dec 2026.

## What you need

| | Mac | Windows 10 or 11 |
| --- | --- | --- |
| **Python 3.11 or newer** (3.12 recommended) | https://www.python.org/downloads/ or `brew install python@3.12` | https://www.python.org/downloads/ or `winget install Python.Python.3.12`. In the installer, tick **Add python.exe to PATH** |
| **Git** (optional) | Already on most Macs; run `git --version` to check | https://git-scm.com/download/win |
| **A browser** | Chrome, Edge or Safari | Chrome or Edge |

No Git? On https://github.com/yuzhihao1212/letterpal-hackrift-2026 click **Code**, then **Download ZIP**, and unzip it. The folder is called `letterpal-hackrift-2026-main`; use that name wherever the steps below say `letterpal-hackrift-2026`.

Prefer Docker? Skip to [Option B](#option-b-docker-mac-or-windows).

## Option A: Python

### Mac (Terminal)

Open **Terminal** (press Cmd + Space, type "Terminal") and run these one at a time.

1. Check your Python version. It must say 3.11 or higher.

   ```bash
   python3 --version
   ```

   If it says 3.9 (the copy that ships with macOS), install Python 3.12 from the table above and use `python3.12` instead of `python3` in step 3.

2. Get the code and go into the folder.

   ```bash
   git clone https://github.com/yuzhihao1212/letterpal-hackrift-2026.git
   ```

   ```bash
   cd letterpal-hackrift-2026
   ```

3. Make a private Python environment for the app and install what it needs. This takes about a minute.

   ```bash
   python3 -m venv .venv
   ```

   ```bash
   .venv/bin/python -m pip install -r requirements.txt
   ```

4. Create your settings file.

   ```bash
   cp .env.example .env
   ```

   For full mode, open it with `open -e .env`, paste your key after `GEMINI_API_KEY=` (no quotes, no spaces) and save. For demo mode, leave it as it is.

5. Start the app.

   ```bash
   .venv/bin/python -m uvicorn app.main:app --env-file .env --port 8080
   ```

   Leave this window open. When you see `Uvicorn running on http://127.0.0.1:8080`, go to [Check it works](#check-it-works).

### Windows (PowerShell)

Open **PowerShell** (press the Windows key, type "PowerShell") and run these one at a time. The same commands work in Command Prompt.

1. Check your Python version. It must say 3.11 or higher.

   ```powershell
   py --version
   ```

   If `py` isn't found, try `python --version`, and use `python` instead of `py` in step 3. If neither works, or the Microsoft Store opens, install Python from the table above and open a new PowerShell window.

2. Get the code and go into the folder.

   ```powershell
   git clone https://github.com/yuzhihao1212/letterpal-hackrift-2026.git
   ```

   ```powershell
   cd letterpal-hackrift-2026
   ```

3. Make a private Python environment for the app and install what it needs. This takes about a minute.

   ```powershell
   py -m venv .venv
   ```

   ```powershell
   .venv\Scripts\python -m pip install -r requirements.txt
   ```

4. Create your settings file.

   ```powershell
   copy .env.example .env
   ```

   For full mode, open it with `notepad .env`, paste your key after `GEMINI_API_KEY=` (no quotes, no spaces) and save. For demo mode, leave it as it is.

5. Start the app.

   ```powershell
   .venv\Scripts\python -m uvicorn app.main:app --env-file .env --port 8080
   ```

   Leave this window open. When you see `Uvicorn running on http://127.0.0.1:8080`, go to [Check it works](#check-it-works).

You don't need to "activate" the environment; calling `.venv\Scripts\python` directly avoids PowerShell's script-permission prompt.

## Option B: Docker (Mac or Windows)

Needs Docker Desktop (https://www.docker.com/products/docker-desktop/) running. The commands are the same in Terminal and PowerShell. Get the code as in step 2 above, then, inside the `letterpal-hackrift-2026` folder:

1. Create your settings file: `cp .env.example .env` on Mac, `copy .env.example .env` on Windows. Add your key for full mode as in step 4 above.

2. Build the app. The first build takes a minute or two.

   ```bash
   docker build -t letterpal .
   ```

3. Start it.

   ```bash
   docker run --rm -p 8080:8080 --env-file .env letterpal
   ```

## Check it works

1. Open http://localhost:8080/health. You should see `"status":"ok"`. `"api_key_set"` is `true` in full mode and `false` in demo mode.
2. Open http://localhost:8080 and follow [Try it in 60 seconds](README.md#try-it-in-60-seconds).
3. To see it as a phone would, open your browser's developer tools (F12, or Cmd + Option + I on a Mac) and switch on the device toolbar. On a laptop screen it shows a two-column layout instead.

To stop the app, click the Terminal or PowerShell window and press **Ctrl + C**.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| `No matching distribution found for fastapi==...` or `requires a different Python` | Your Python is older than 3.11. Install 3.12, delete the `.venv` folder and repeat step 3 |
| `'py' is not recognized` or `'python' is not recognized` (Windows) | Python isn't on your PATH. Re-run the installer, tick **Add python.exe to PATH**, then open a new PowerShell window |
| `[Errno 48] Address already in use` or `[WinError 10048]` | Something else is on port 8080. Use `--port 8081` (or `-p 8081:8080` with Docker) and open http://localhost:8081 |
| "Couldn't read this letter right now" on your own photo | You're in demo mode, which only knows the four sample letters. Add a key to `.env` and restart the app |
| `ERROR letter.api gemini not configured: GEMINI_API_KEY is not set` in the terminal | Expected in demo mode. It's the app noting that it used a saved result |
| `"api_key_set": false` after you added a key | Save `.env`, check the key sits right after `GEMINI_API_KEY=` without quotes, and restart the app (Ctrl + C, then step 5 again) |
| A Gemini error with your key | Check the models answer for your key. Mac: `.venv/bin/python -m dotenv -f .env run -- .venv/bin/python -m scripts.preflight`. Windows: `.venv\Scripts\python -m dotenv -f .env run -- .venv\Scripts\python -m scripts.preflight`. It prints the real error and the model IDs your key can see |
| The mic button does nothing | Allow microphone access when the browser asks. The mic only works on `localhost` or the `https://` live link, not on your computer's network address from a phone |

## Run the tests (optional)

```bash
.venv/bin/python -m pip install -r requirements-dev.txt
```

```bash
.venv/bin/python -m pytest -q
```

On Windows, write `.venv\Scripts\python` in place of `.venv/bin/python`. The tests don't call Gemini, so they need no key.
