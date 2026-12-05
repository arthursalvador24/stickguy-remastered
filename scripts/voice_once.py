"""One ElevenLabs take per script, never sent twice (the owner's one-send rule, 2026-11-25).

Sends the take with eleven_v4 + language_code "fil" and the voice's stored settings (the owner's proven path: the
2026-11-26 Mark re-voice). Not the kit's eleven_v3: the owner's Filipino voices list v4, not v3, as high quality.
No-redo checks (owner 2026-12-03: "make sure it wont need a redo"): plan and go STOP when the voice is not high
quality on the model, when the text has [audio tags] (v4 could read them aloud), digits (read in the wrong language)
or ALL-CAPS words (spelled out letter by letter). Fix the text, never the take.

  python voice_once.py voices                                   # the owner's ElevenLabs voices (names + IDs, free)
  python voice_once.py plan SCRIPT OUT.mp3 --voice ID           # cost, credits left, ledger state; sends nothing
  python voice_once.py go   SCRIPT OUT.mp3 --voice ID --max-credits N   # the ONE send, after the owner's OK
  add --lang en to plan and go for an English script (default fil)

Ledger: $STICKGUY_OUT/_voice/ledger.jsonl (default ~/Videos/stickguy/_voice). Each take is keyed by the sha256 of
(model, voice, settings, text). A take that is "sending", "done" or "unknown" is never sent again.
A "rejected" take (HTTP 4xx: no audio, no cost) is resent only with --resend-rejected.
No retries, no test calls. The key (ELEVENLABS_API_KEY or ELEVEN_API_KEY, else a .env in $STICKGUY_KIT or ~/.config/stickguy)
is never printed or written anywhere.
"""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

API = "https://api.elevenlabs.io/v1"
MODEL, LANGUAGE = "eleven_v4", "fil"
SETTINGS = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True, "speed": 1.0}
SEED = 1993
FORMAT = "mp3_44100_128"
MAX_CHARS = 3000  # one take per scene-break part; a long take drifts more
HOME = Path(os.environ.get("STICKGUY_OUT", Path.home() / "Videos" / "stickguy")) / "_voice"
LEDGER = HOME / "ledger.jsonl"
ENV_FILES = [Path(os.environ.get("STICKGUY_KIT", Path.home() / "stickguy-kit")) / ".env", Path.home() / ".config" / "stickguy" / ".env"]


def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def flag(name: str, default: str | None = None) -> str | None:
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def api_key() -> str | None:
    for var in ("ELEVENLABS_API_KEY", "ELEVEN_API_KEY"):
        if os.environ.get(var):
            return os.environ[var].strip()
    for env in ENV_FILES:
        if env.exists():
            for line in env.read_text(encoding="utf-8").splitlines():
                for var in ("ELEVENLABS_API_KEY=", "ELEVEN_API_KEY="):
                    if line.startswith(var):
                        value = line.split("=", 1)[1].strip().strip('"').strip("'")
                        if value:
                            return value
    return None


def get(path: str, key: str) -> dict:
    req = urllib.request.Request(f"{API}{path}", headers={"xi-api-key": key, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read())


def credits_left(key: str) -> int | None:
    try:
        sub = get("/user/subscription", key)
        return int(sub["character_limit"]) - int(sub["character_count"])
    except Exception as error:  # a read-only lookup; never blocks the plan
        print(f"(could not read the credit balance: {type(error).__name__})")
        return None


def ledger_states() -> dict[str, dict]:
    states: dict[str, dict] = {}
    if LEDGER.exists():
        for line in LEDGER.read_text(encoding="utf-8").splitlines():
            if line.strip():
                event = json.loads(line)
                states[event["take"]] = event
    return states


def append(event: dict) -> None:
    LEDGER.parent.mkdir(parents=True, exist_ok=True)
    with LEDGER.open("a", encoding="utf-8") as f:
        f.write(json.dumps({"at": now(), **event}, ensure_ascii=False) + "\n")
        f.flush()
        os.fsync(f.fileno())


def take_id(text: str, voice: str) -> str:
    blob = json.dumps({"model": MODEL, "lang": LANGUAGE, "seed": SEED, "voice": voice, "settings": SETTINGS, "format": FORMAT, "text": text}, sort_keys=True)
    return hashlib.sha256(blob.encode("utf-8")).hexdigest()


def redo_risks(text: str, voice: str, key: str | None) -> list[str]:
    import re
    risks = []
    if re.search(r"\[[^\]]*\]", text):
        risks.append("[audio tags] in the text: v4 may read them aloud. Drop them.")
    if re.search(r"\d", text):
        risks.append("digits in the text: spell numbers as said (GUIDE 6), e.g. nineteen ninety-three.")
    caps = sorted(set(re.findall(r"\b[A-Z]{3,}\b", text)))
    if caps:
        risks.append(f"ALL-CAPS words {caps}: they get spelled out. Write them as said.")
    if key:
        try:
            v = get(f"/voices/{voice}", key)
            if MODEL not in (v.get("high_quality_base_model_ids") or []):
                risks.append(f"{v.get('name')} is not high quality on {MODEL}: {v.get('high_quality_base_model_ids')}")
        except Exception as error:
            risks.append(f"could not read the voice ({type(error).__name__}): check the ID")
    return risks


def cmd_voices() -> None:
    key = api_key()
    if not key:
        sys.exit("No ElevenLabs key found (ELEVENLABS_API_KEY in the environment or $STICKGUY_KIT/.env).")
    for v in get("/voices", key).get("voices", []):
        labels = ", ".join(f"{k}={x}" for k, x in (v.get("labels") or {}).items())
        print(f"{v['voice_id']}  {v['name']}  [{v.get('category', '')}] {labels}")


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    cmd = sys.argv[1]
    if cmd == "voices":
        return cmd_voices()
    # --lang en for an English script (owner 2026-12-04, Mansa Musa); Filipino stays the default
    global LANGUAGE
    LANGUAGE = flag("--lang", LANGUAGE)
    pos = [a for a in sys.argv[2:] if not a.startswith("--") and a not in {flag("--voice"), flag("--max-credits"), flag("--lang")}]
    if cmd not in {"plan", "go"} or len(pos) != 2:
        sys.exit(__doc__)
    script, out = Path(pos[0]), Path(pos[1])
    voice = flag("--voice")
    if not voice:
        sys.exit("--voice VOICE_ID is required (pick from `voice_once.py voices` or the owner's choice).")
    text = script.read_text(encoding="utf-8").strip()
    if not text:
        sys.exit(f"{script} is empty.")
    if len(text) > MAX_CHARS:
        sys.exit(f"{len(text)} characters is over {MAX_CHARS}: shorten the script (a short script is 145-250 words).")
    cost = len(text)
    take = take_id(text, voice)
    state = ledger_states().get(take)
    key = api_key()
    print(f"script: {script}  ({len(text.split())} words, {len(text)} characters)")
    print(f"voice: {voice}   model: {MODEL}   language: {LANGUAGE}   cost: about {cost} credits, one take")
    print(f"take: {take[:12]}   ledger: {state['state'] if state else 'never sent'}")
    if out.exists():
        sys.exit(f"STOP: {out} already exists. A new take needs a new file name, and the owner's OK.")
    if state and state["state"] in {"sending", "done", "unknown"}:
        sys.exit(f"STOP: this exact take is '{state['state']}' in the ledger ({state.get('out', '')}). Never resent.")
    if state and state["state"] == "rejected" and "--resend-rejected" not in sys.argv:
        sys.exit(f"STOP: this take was refused before (HTTP {state.get('status')}). Resend only on purpose: --resend-rejected.")
    if not key:
        sys.exit("No ElevenLabs key found (ELEVENLABS_API_KEY in the environment or $STICKGUY_KIT/.env).")
    risks = redo_risks(text, voice, key)
    for r in risks:
        print("REDO RISK:", r)
    if risks:
        sys.exit("STOP: fix the text (or pick another voice) before any send. Nothing was sent.")
    left = credits_left(key)
    if left is not None:
        print(f"credits left: {left}  ->  after this take: about {left - cost}")
        if left < cost:
            sys.exit("STOP: not enough credits for this take.")
    if cmd == "plan":
        print("PLAN OK. Nothing was sent. Show the owner the cost; send with `go ... --max-credits N` after their OK.")
        return
    cap = flag("--max-credits")
    if not cap or not cap.isdigit():
        sys.exit("go needs --max-credits N (the number the owner approved).")
    if cost > int(cap):
        sys.exit(f"STOP: about {cost} credits is over the approved {cap}.")
    append({"take": take, "state": "sending", "voice": voice, "model": MODEL, "lang": LANGUAGE, "settings": SETTINGS, "chars": len(text), "script": str(script), "out": str(out)})
    body = {"text": text, "model_id": MODEL, "language_code": LANGUAGE, "seed": SEED, "voice_settings": SETTINGS}
    req = urllib.request.Request(
        f"{API}/text-to-speech/{voice}?output_format={FORMAT}",
        data=json.dumps(body).encode("utf-8"), method="POST",
        headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"},
    )
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            audio = r.read()
            charged = r.headers.get("character-cost") or r.headers.get("x-character-count")
    except urllib.error.HTTPError as error:
        status = error.code
        detail = error.read()[:300].decode("utf-8", "replace")
        append({"take": take, "state": "rejected" if 400 <= status < 500 else "unknown", "status": status, "body": detail})
        sys.exit(f"HTTP {status}: recorded in the ledger. Stopped; nothing is retried. {detail}")
    except Exception as error:
        append({"take": take, "state": "unknown", "error": repr(error)[:300]})
        sys.exit(f"{type(error).__name__}: the take is 'unknown' (it may have been charged). Never resent; tell the owner.")
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_suffix(out.suffix + ".part")
    tmp.write_bytes(audio)
    tmp.replace(out)
    keep = HOME / f"{out.stem}_{take[:8]}.mp3"
    shutil.copyfile(out, keep)
    after = credits_left(key)
    append({"take": take, "state": "done", "out": str(out), "copy": str(keep), "bytes": len(audio),
            "audio_sha256": hashlib.sha256(audio).hexdigest(), "charged": charged, "credits_after": after})
    print(f"wrote {out} ({len(audio)} bytes), copy in {keep}; charged {charged or 'n/a'}, credits left {after}")


if __name__ == "__main__":
    main()
