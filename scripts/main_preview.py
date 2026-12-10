"""Serve the latest commit on main in fake mode, and follow new commits.

Started by the "letterpal-main" launch config. Every 3 s it checks main; on a new commit it
copies that commit's files to a temp folder and restarts the server there. Fake mode: no Gemini
key, letters kept in memory. Uncommitted edits never show here.
"""

import io
import os
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
OUT = Path(tempfile.gettempdir()) / "letterpal-main-preview"
PORT = os.environ.get("PORT", "8140")


def git(*args):
    return subprocess.run(["git", "-C", str(REPO), *args], capture_output=True, check=True).stdout


def export():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    with tarfile.open(fileobj=io.BytesIO(git("archive", "main"))) as tar:
        tar.extractall(OUT, filter="data")


def serve():
    env = {**os.environ, "FAKE_GEMINI": "true", "GEMINI_API_KEY": "", "STORE": "memory"}
    return subprocess.Popen([str(REPO / ".venv/bin/uvicorn"), "app.main:app", "--port", PORT], cwd=OUT, env=env)


def main():
    last = None
    server = None
    try:
        while True:
            now = git("rev-parse", "main").strip()
            if now != last:
                if server:
                    server.terminate()
                    server.wait()
                export()
                print("Serving main @", git("log", "-1", "--format=%h %s", "main").decode().strip(), flush=True)
                server = serve()
                last = now
            if server.poll() is not None:
                sys.exit(server.returncode)
            time.sleep(3)
    finally:
        if server and server.poll() is None:
            server.terminate()


if __name__ == "__main__":
    main()
