from django.http import JsonResponse
from .data_loader import find_country, strip_geometry
from .validators import json_error, parse_slim, require_get


def country_detail(request, identifier):
    method_error = require_get(request)
    if method_error is not None:
        return method_error

    try:
        slim = parse_slim(request.GET.get("slim"))
    except ValueError as exc:
        return json_error(str(exc), status=400)

    country = find_country(identifier)
    if country is None:
        return json_error("Country not found", status=404)

    payload = strip_geometry(country) if slim else country
    return JsonResponse(payload, status=200)
