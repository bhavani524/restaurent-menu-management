from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is not None and isinstance(response.data, dict) and "detail" not in response.data:
        # Normalize so the frontend can always read err.response.data.detail
        first_key = next(iter(response.data))
        first_val = response.data[first_key]
        if isinstance(first_val, list):
            first_val = first_val[0]
        response.data["detail"] = f"{first_key}: {first_val}"
    return response
