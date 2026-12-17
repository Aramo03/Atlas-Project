from functools import lru_cache
from pathlib import Path
import json

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "countries.json"


@lru_cache(maxsize=1)
def get_countries_raw_bytes() -> bytes:
    """Return the original dataset bytes, cached after the first read."""
    return DATA_PATH.read_bytes()


@lru_cache(maxsize=1)
def get_countries() -> list[dict]:
    """Decode and parse the cached dataset bytes once."""
    return json.loads(get_countries_raw_bytes().decode("utf-8"))


def strip_geometry(country: dict) -> dict:
    """Return a shallow copy of a country without its GeoJSON geometry."""
    return {k: v for k, v in country.items() if k != "geometry"}


def find_country(identifier: str) -> dict | None:
    """Find a country by exact ID, then by case-insensitive country code."""
    if not isinstance(identifier, str):
        return None

    identifier = identifier.strip()
    if not identifier or len(identifier) > 32:
        return None

    countries = get_countries()
    for country in countries:
        if country.get("id") == identifier:
            return country

    matches = [
        country
        for country in countries
        if str(country.get("code", "")).lower() == identifier.lower()
    ]
    if not matches:
        return None

    for country in matches:
        if str(country.get("capital", "")).strip().lower() != "territory":
            return country
    return matches[0]