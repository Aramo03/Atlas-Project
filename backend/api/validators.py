from django.http import JsonResponse

MAX_QUERY_LENGTH = 100


def parse_slim(value: str | None) -> bool:
    if value is None:
        return False

    normalized = str(value).strip().lower()
    if normalized in ("", "0", "false"):
        return False
    if normalized in ("1", "true"):
        return True
    raise ValueError("Invalid 'slim' parameter. Expected 0, 1, true, or false.")


def parse_query_text(value: str | None, max_len: int = MAX_QUERY_LENGTH) -> str:
    if value is None:
        return ""

    normalized = str(value).strip()
    if len(normalized) > max_len:
        raise ValueError(f"Query parameter 'q' exceeds {max_len} characters.")
    return normalized


def parse_region(value: str | None, max_len: int = MAX_QUERY_LENGTH) -> str:
    if value is None:
        return ""

    normalized = str(value).strip()
    if len(normalized) > max_len:
        raise ValueError(f"Query parameter 'region' exceeds {max_len} characters.")
    return normalized


def json_error(message: str, status: int) -> JsonResponse:
    return JsonResponse({"error": message}, status=status)


def require_get(request) -> JsonResponse | None:
    if request.method != "GET":
        return json_error("Method not allowed", status=405)
    return None