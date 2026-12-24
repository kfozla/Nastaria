export function extractList(response) {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.items)) {
    return response.items;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.data?.items)) {
    return response.data.items;
  }

  return [];
}

export function getErrorMessage(
  error,
  fallback = "İşlem sırasında bir hata oluştu.",
) {
  const data = error?.response?.data;

  if (typeof data === "string" && data) return data;

  if (data?.errors) {
    return Object.entries(data.errors)
      .flatMap(([field, messages]) =>
        (Array.isArray(messages) ? messages : [messages]).map(
          (message) => `${field}: ${message}`,
        ),
      )
      .join(" | ");
  }

  return data?.message || data?.title || fallback;
}
