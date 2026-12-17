
from django.http import HttpResponse, JsonResponse

from .data_loader import (
    get_countries,
    get_countries_raw_bytes,
    strip_geometry,
)
from .search import filter_countries
from .validators import (
    json_error,
    parse_query_text,
    parse_region,
    parse_slim,
    require_get,
)


def country_list(request):
    method_error = require_get(request)

    if method_error is not None:
        return method_error

    try:
        query = parse_query_text(request.GET.get("q"))
        region = parse_region(request.GET.get("region"))
        slim = parse_slim(request.GET.get("slim"))

    except ValueError as exc:
        return json_error(str(exc), status=400)

    if not query and not region and not slim:
        return HttpResponse(
            get_countries_raw_bytes(),
            content_type="application/json",
        )

    items = filter_countries(
        get_countries(),
        query=query,
        region=region,
    )

    if slim:
        items = [strip_geometry(item) for item in items]

    return JsonResponse(
        items,
        safe=False,
        status=200,
    )
