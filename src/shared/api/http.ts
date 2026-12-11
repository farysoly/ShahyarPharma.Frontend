import { API_BASE, ApiError } from '@shahyar/api';

function problemFromResponse(response: Response, body: unknown): ApiError {
  const record = body !== null && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  const rawCode = record['code'];
  const code =
    typeof rawCode === 'string' && rawCode.length > 0 ? rawCode : `http.${String(response.status)}`;
  const rawCorrelation = record['correlationId'];
  const correlationId = typeof rawCorrelation === 'string' ? rawCorrelation : null;
  return new ApiError({
    status: response.status,
    code,
    params: {},
    errors: null,
    correlationId,
  });
}

/** Fetch an HTML print endpoint and open the browser print dialog. Raw `fetch` is allowed only in this file. */
async function openHtmlPrint(path: string): Promise<void> {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: { Accept: 'text/html' },
  });
  if (!response.ok) {
    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      /* HTML or empty body */
    }
    if (response.status === 401) {
      window.location.assign('/login?reason=session_ended');
    }
    throw problemFromResponse(response, body);
  }
  const html = await response.text();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const popup = window.open(url, '_blank');
  if (popup === null) {
    URL.revokeObjectURL(url);
    throw new ApiError({
      status: 0,
      code: 'print.popup_blocked',
      params: {},
      errors: null,
      correlationId: null,
    });
  }
  popup.addEventListener('load', () => {
    popup.print();
    URL.revokeObjectURL(url);
  });
}

export { openHtmlPrint };
