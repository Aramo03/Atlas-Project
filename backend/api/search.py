def filter_countries(
    countries: list[dict],
    query: str = "",
    region: str = "",
) -> list[dict]:
    q = query.strip().lower()
    reg = region.strip().lower()

    filtered = []

    for country in countries:
        country_region = str(country.get("region", "")).lower()

        if reg and reg not in country_region:
            continue

        if not q:
            filtered.append(country)
            continue

        name = str(country.get("name", "")).lower()
        code = str(country.get("code", "")).lower()
        capital = str(country.get("capital", "")).lower()

        score = 0

        if name.startswith(q) or code == q:
            score = 3
        elif q in name or capital.startswith(q):
            score = 2
        elif q in capital or q in code:
            score = 1

        if score > 0:
            filtered.append((score, name, country))

    if not q:
        return filtered

    filtered.sort(key=lambda item: (-item[0], item[1]))

    return [item[2] for item in filtered]
