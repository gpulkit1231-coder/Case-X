const request = async (path, token, options = {}) => {
  if (!token) throw new Error('Sign in to save records to the CaseX database.');
  const response = await fetch(path, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
    cache: 'no-store',
  });
  if (response.status === 204) return null;
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error?.message || body.error || `Database request failed (${response.status}).`);
    error.status = response.status;
    error.code = body.error?.code;
    error.responseBody = body;
    throw error;
  }
  return body;
};

export const saveDatabaseRecord = (token, resource, record, id) => {
  const path = id ? `/api/data/${encodeURIComponent(resource)}/${encodeURIComponent(id)}` : `/api/data/${encodeURIComponent(resource)}`;
  return request(path, token, { method: id ? 'PUT' : 'POST', body: JSON.stringify({ record }) });
};

export const deleteDatabaseRecord = (token, resource, id) => request(`/api/data/${encodeURIComponent(resource)}/${encodeURIComponent(id)}`, token, { method: 'DELETE' });

