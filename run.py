#!/usr/bin/env python3
"""Unified launcher for MLFQ backend + frontend (no Docker)."""

from __future__ import annotations

import os
import signal
import subprocess
import sys
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BACKEND = ROOT / "backend"
FRONTEND = ROOT / "frontend"
VENV_DIR = BACKEND / ".venv"

procs: list[subprocess.Popen] = []


def venv_python() -> Path:
    if sys.platform == "win32":
        return VENV_DIR / "Scripts" / "python.exe"
    return VENV_DIR / "bin" / "python"


def ensure_backend():
    if not VENV_DIR.exists():
        print("[SETUP] Creating Python virtualenv…")
        subprocess.check_call([sys.executable, "-m", "venv", str(VENV_DIR)])
    py = venv_python()
    req = BACKEND / "requirements.txt"
    subprocess.check_call([str(py), "-m", "pip", "install", "-q", "-r", str(req)])
    print("[SETUP] Applying Django migrations…")
    subprocess.check_call([str(py), str(BACKEND / "manage.py"), "migrate", "--noinput"], cwd=BACKEND)


def ensure_frontend():
    if not (FRONTEND / "node_modules").exists():
        print("[SETUP] Installing npm dependencies…")
        npm = "npm.cmd" if sys.platform == "win32" else "npm"
        subprocess.check_call([npm, "install"], cwd=FRONTEND)


def stream_output(proc: subprocess.Popen, prefix: str):
    assert proc.stdout
    for line in proc.stdout:
        print(f"{prefix} {line}", end="")


def shutdown(*_):
    print("\n[RUN] Shutting down…")
    for p in procs:
        if p.poll() is None:
            p.terminate()
    for p in procs:
        try:
            p.wait(timeout=5)
        except subprocess.TimeoutExpired:
            p.kill()
    sys.exit(0)


def main():
    signal.signal(signal.SIGINT, shutdown)
    if hasattr(signal, "SIGTERM"):
        signal.signal(signal.SIGTERM, shutdown)

    ensure_backend()
    ensure_frontend()
    py = venv_python()
    npm = "npm.cmd" if sys.platform == "win32" else "npm"

    backend = subprocess.Popen(
        [str(py), str(BACKEND / "manage.py"), "runserver", "127.0.0.1:8000"],
        cwd=BACKEND,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
    )
    frontend = subprocess.Popen(
        [npm, "run", "dev"],
        cwd=FRONTEND,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
        shell=sys.platform == "win32",
    )
    procs.extend([backend, frontend])

    threading.Thread(target=stream_output, args=(backend, "[BACKEND]"), daemon=True).start()
    threading.Thread(target=stream_output, args=(frontend, "[FRONTEND]"), daemon=True).start()

    print("\n[RUN] MLFQ Simulator starting…")
    print("[RUN] Backend API:  http://127.0.0.1:8000/api/")
    print("[RUN] Frontend UI:  http://localhost:3000")
    print("[RUN] Press Ctrl+C to stop.\n")

    backend.wait()
    frontend.wait()


if __name__ == "__main__":
    main()