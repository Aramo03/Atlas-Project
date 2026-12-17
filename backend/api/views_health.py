from django.http import JsonResponse
from .data_loader import get_countries
from .validators import require_get


def health(request):
    method_error = require_get(request)
    if method_error is not None:
        return method_error

    return JsonResponse(
        {
            "status": "ok",
            "service": "atlas-api",
            "territories": len(get_countries()),
        },
        status=200,
    )
