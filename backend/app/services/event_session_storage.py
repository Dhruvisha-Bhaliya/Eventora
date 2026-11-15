import json
import os
import threading
import uuid
from pathlib import Path


_DATA_DIRECTORY = Path(__file__).resolve().parents[1] / "data"
_SESSION_SETTINGS_FILE = _DATA_DIRECTORY / "event_session_settings.json"
_REGISTRATION_SESSIONS_FILE = _DATA_DIRECTORY / "registration_sessions.json"
_FILE_LOCK = threading.RLock()


def _read(path: Path) -> dict:
    try:
        with path.open("r", encoding="utf-8") as file:
            data = json.load(file)
    except FileNotFoundError:
        return {}
    if not isinstance(data, dict):
        raise ValueError(f"Expected a JSON object in {path.name}.")
    return data


def _write(path: Path, data: dict) -> None:
    _DATA_DIRECTORY.mkdir(parents=True, exist_ok=True)
    temporary_path = path.with_name(f"{path.name}.{uuid.uuid4().hex}.tmp")
    try:
        with temporary_path.open("w", encoding="utf-8") as file:
            json.dump(data, file, ensure_ascii=True, indent=2)
            file.flush()
            os.fsync(file.fileno())
        os.replace(temporary_path, path)
    finally:
        if temporary_path.exists():
            temporary_path.unlink()


def get_event_session_settings(event_id: int) -> dict:
    with _FILE_LOCK:
        return _read(_SESSION_SETTINGS_FILE).get(str(event_id), {})


def save_event_session_settings(event_id: int, session_id: int, settings: dict) -> None:
    with _FILE_LOCK:
        all_settings = _read(_SESSION_SETTINGS_FILE)
        event_settings = all_settings.setdefault(str(event_id), {})
        event_settings[str(session_id)] = settings
        _write(_SESSION_SETTINGS_FILE, all_settings)


def delete_event_session_settings(event_id: int, session_id: int) -> None:
    with _FILE_LOCK:
        all_settings = _read(_SESSION_SETTINGS_FILE)
        event_settings = all_settings.get(str(event_id), {})
        event_settings.pop(str(session_id), None)
        if not event_settings:
            all_settings.pop(str(event_id), None)
        _write(_SESSION_SETTINGS_FILE, all_settings)


def get_all_registration_sessions() -> dict:
    with _FILE_LOCK:
        return _read(_REGISTRATION_SESSIONS_FILE)


def get_registration_sessions(registration_id: int) -> dict | None:
    with _FILE_LOCK:
        return _read(_REGISTRATION_SESSIONS_FILE).get(str(registration_id))


def save_registration_sessions(registration_id: int, details: dict) -> None:
    with _FILE_LOCK:
        registrations = _read(_REGISTRATION_SESSIONS_FILE)
        registrations[str(registration_id)] = details
        _write(_REGISTRATION_SESSIONS_FILE, registrations)


def delete_registration_sessions(registration_id: int) -> None:
    with _FILE_LOCK:
        registrations = _read(_REGISTRATION_SESSIONS_FILE)
        registrations.pop(str(registration_id), None)
        _write(_REGISTRATION_SESSIONS_FILE, registrations)
