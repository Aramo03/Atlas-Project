from django.http import JsonResponse


def region_list(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405, headers={'Allow': 'GET'})
    return JsonResponse({'error': 'Not implemented yet'}, status=501)
from django.http import JsonResponse

from .data_loader import get_countries
from .regions import build_regions_summary
from .validators import require_get


def region_list(request):
    method_error = require_get(request)
    if method_error is not None:
        return method_error

    summary = build_regions_summary(get_countries())
    return JsonResponse(summary, status=200)