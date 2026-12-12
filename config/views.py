import logging

from django.db import connection
from django.http import JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET

logger = logging.getLogger(__name__)


@require_GET
@never_cache
def health(request):
    """Lightweight readiness probe for load balancers and uptime checks."""
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
    except Exception:
        logger.exception('Health check database query failed')
        return JsonResponse(
            {'status': 'error', 'database': 'unavailable'},
            status=503,
        )

    return JsonResponse({'status': 'ok', 'database': 'ok'})
