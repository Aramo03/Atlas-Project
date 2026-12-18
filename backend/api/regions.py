from collections import defaultdict


def build_regions_summary(countries: list[dict]) -> dict:
    grouped: dict[str, dict] = defaultdict(lambda: {"count": 0, "codes": set()})

    for country in countries:
        region_name = str(country.get("region", "Unknown")).strip() or "Unknown"
        code = str(country.get("code", "")).strip().upper()

        grouped[region_name]["count"] += 1
        if code:
            grouped[region_name]["codes"].add(code)

    regions_list = []
    for region_name in sorted(grouped.keys(), key=str.lower):
        entry = grouped[region_name]
        sample_codes = sorted(entry["codes"])[:5]
        regions_list.append(
            {
                "region": region_name,
                "count": entry["count"],
                "sample_codes": sample_codes,
            }
        )

    return {
        "total_territories": len(countries),
        "total_regions": len(regions_list),
        "regions": regions_list,
    }