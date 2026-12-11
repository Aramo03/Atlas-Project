from django.http import JsonResponse


def country_detail(request, identifier):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405, headers={'Allow': 'GET'})
    return JsonResponse({'error': 'Not implemented yet'}, status=501)
