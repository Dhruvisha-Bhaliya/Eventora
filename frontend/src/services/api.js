import axios from 'axios';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
).replace(/\/+$/, '');

// Helper to extract clean token from storage
export const getAuthToken = () => {
  let token =
    localStorage.getItem('token') ||
    sessionStorage.getItem('token') ||
    localStorage.getItem('access_token') ||
    sessionStorage.getItem('access_token');

  if (!token) return null;
  return token.replace(/^"(.*)"$/, '$1').trim();
};

export const registerUser = async (userData) => {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Registration failed');
  }
  return data;
};

export const loginUser = async (loginData) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(loginData),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Login failed');
  }
  return data;
};

export const getCurrentUser = async () => {
  const token = getAuthToken();
  if (!token) {
    throw new Error('You are not logged in.');
  }

  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch user details.');
  }

  return data;
};

export const uploadProfileImage = async (file) => {
  const token = getAuthToken();
  if (!token) {
    throw new Error('You are not logged in.');
  }

  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/auth/profile-image`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to upload profile image.');
  }

  return data;
};

export const getAdminEvents = async () => {
  const token = getAuthToken();
  const response = await axios.get(`${API_BASE_URL}/api/admin/events`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const getCategories = async () => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  const response = await fetch(`${API_BASE_URL}/api/admin/events/categories`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch categories.');
  }

  return data;
};

// Handles multipart endpoint for JSON string + optional file
export const createEvent = async (eventPayload, imageFile = null) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  const formData = new FormData();
  formData.append('event_data', JSON.stringify(eventPayload));

  if (imageFile) {
    formData.append('event_image', imageFile);
  }

  const response = await fetch(`${API_BASE_URL}/api/admin/events`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    if (Array.isArray(data.detail)) {
      const msg = data.detail
        .map((err) => `${err.loc.join('->')}: ${err.msg}`)
        .join(', ');
      throw new Error(msg);
    }
    throw new Error(data.detail || 'Failed to create event.');
  }

  return data;
};

export const getEvent = async (eventId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  const response = await fetch(`${API_BASE_URL}/api/admin/events/${eventId}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch event.');
  }

  return data;
};

// Alias export to maintain naming compatibility with EditEvent component
export const getEventById = getEvent;

// Handles updating an existing event with multipart endpoint
export const updateEvent = async (eventId, eventPayload, imageFile = null) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  const formData = new FormData();
  formData.append('event_data', JSON.stringify(eventPayload));

  if (imageFile) {
    formData.append('event_image', imageFile);
  }

  const response = await fetch(`${API_BASE_URL}/api/admin/events/${eventId}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    if (Array.isArray(data.detail)) {
      const msg = data.detail
        .map((err) => `${err.loc.join('->')}: ${err.msg}`)
        .join(', ');
      throw new Error(msg);
    }
    throw new Error(data.detail || 'Failed to update event.');
  }

  return data;
};

export const deleteEvent = async (eventId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  const response = await fetch(`${API_BASE_URL}/api/admin/events/${eventId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to delete event.');
  }

  return data;
};

// FEATURED EVENTS
export const getFeaturedEvents = async (limit = 6) => {
  const response = await fetch(
    `${API_BASE_URL}/api/events/featured?limit=${limit}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch featured events.');
  }

  return data;
};

export const getInterestCategories = async () => {
  const response = await fetch(`${API_BASE_URL}/api/interests/categories`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch categories.');
  }
  return data;
};

export const getMyInterests = async () => {
  const token = getAuthToken();
  if (!token) throw new Error('You are not logged in.');

  const response = await fetch(`${API_BASE_URL}/api/interests/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch interests.');
  }
  return data;
};

export const saveMyInterests = async (categoryIds) => {
  const token = getAuthToken();
  if (!token) throw new Error('You are not logged in.');

  const response = await fetch(`${API_BASE_URL}/api/interests/me`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ category_ids: categoryIds }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to save interests.');
  }
  return data;
};

export const getRecommendedEvents = async (limit = 6) => {
  const token = getAuthToken();
  if (!token) throw new Error('You are not logged in.');

  const response = await fetch(
    `${API_BASE_URL}/api/interests/recommended?limit=${limit}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch recommendations.');
  }
  return data;
};

const handleCategoryResponse = async (response, fallbackMessage) => {
  const data = await response.json();

  if (!response.ok) {
    if (Array.isArray(data.detail)) {
      const msg = data.detail
        .map((err) => `${err.loc.join('->')}: ${err.msg}`)
        .join(', ');
      throw new Error(msg);
    }
    throw new Error(data.detail || fallbackMessage);
  }

  return data;
};

const categoryAuthHeaders = (withJson = false) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  return {
    Authorization: `Bearer ${token}`,
    ...(withJson ? { 'Content-Type': 'application/json' } : {}),
  };
};

// ADMIN CATEGORIES
export const getAdminCategories = async () => {
  const response = await fetch(`${API_BASE_URL}/api/admin/categories`, {
    method: 'GET',
    headers: categoryAuthHeaders(),
  });

  return handleCategoryResponse(response, 'Failed to fetch categories.');
};

export const getAdminCategoryById = async (categoryId) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/categories/${categoryId}`,
    {
      method: 'GET',
      headers: categoryAuthHeaders(),
    }
  );

  return handleCategoryResponse(response, 'Failed to fetch category.');
};

export const createAdminCategory = async (categoryPayload) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/categories`, {
    method: 'POST',
    headers: categoryAuthHeaders(true),
    body: JSON.stringify(categoryPayload),
  });

  return handleCategoryResponse(response, 'Failed to create category.');
};

export const updateAdminCategory = async (categoryId, categoryPayload) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/categories/${categoryId}`,
    {
      method: 'PUT',
      headers: categoryAuthHeaders(true),
      body: JSON.stringify(categoryPayload),
    }
  );

  return handleCategoryResponse(response, 'Failed to update category.');
};

export const toggleAdminCategoryStatus = async (categoryId) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/categories/${categoryId}/toggle`,
    {
      method: 'PATCH',
      headers: categoryAuthHeaders(),
    }
  );

  return handleCategoryResponse(response, 'Failed to change category status.');
};

export const deleteAdminCategory = async (categoryId) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/categories/${categoryId}`,
    {
      method: 'DELETE',
      headers: categoryAuthHeaders(),
    }
  );

  return handleCategoryResponse(response, 'Failed to delete category.');
};

export const getAdminActivityLogs = async (filters = {}) => {
  const token = getAuthToken();
  if (!token) {
    throw new Error('You are not logged in.');
  }

  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      params.set(key, value);
    }
  });

  const response = await fetch(
    `${API_BASE_URL}/api/admin/activity-logs?${params.toString()}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch activity logs.');
  }

  return data;
};

export const updateEventStatus = async (eventId, newStatus) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('No authentication token found.');
  }

  try {
    const response = await axios.patch(
      `${API_BASE_URL}/api/admin/events/${eventId}/status`,
      { status: newStatus },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      'Failed to update event status:',
      error.response?.data || error
    );

    throw new Error(
      error.response?.data?.detail || 'Failed to update event status.'
    );
  }
};

// ============================================================
// EVENT REGISTRATION
// ============================================================

export const getEventRegistrationFields = async (eventId) => {
  const response = await fetch(
    `${API_BASE_URL}/registrations/form/${eventId}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load registration form.');
  }

  return data;
};

export const createRegistration = async (eventId, fieldValues = {}, sessionIds = []) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  const response = await fetch(
    `${API_BASE_URL}/registrations/?event_id=${eventId}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ field_values: fieldValues, session_ids: sessionIds }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Registration failed.');
  }

  return data;
};

export const getMyEventWaitlist = async (eventId) => {
  const token = getAuthToken();
  if (!token) throw new Error('Please login first.');

  const response = await fetch(
    `${API_BASE_URL}/waitlist/me/events/${eventId}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load waitlist status.');
  }
  return data;
};

export const joinEventWaitlist = async (eventId) => {
  const token = getAuthToken();
  if (!token) throw new Error('Please login first.');

  const response = await fetch(
    `${API_BASE_URL}/waitlist/events/${eventId}/join`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to join the waitlist.');
  }
  return data;
};

export const leaveEventWaitlist = async (eventId) => {
  const token = getAuthToken();
  if (!token) throw new Error('Please login first.');

  const response = await fetch(`${API_BASE_URL}/waitlist/events/${eventId}/leave`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to leave the waitlist.');
  }
  return data;
};

export const getAdminEventWaitlist = async (eventId) => {
  const token = getAuthToken();
  if (!token) throw new Error('Please login first.');

  const response = await fetch(
    `${API_BASE_URL}/waitlist/admin/events/${eventId}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load the event waitlist.');
  }
  return data;
};

// EVENT SESSIONS
export const getEventSessions = async (eventId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  const response = await fetch(
    `${API_BASE_URL}/event-sessions/event/${eventId}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch event sessions.');
  }

  return data;
};

export const createEventSession = async (sessionData) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  const params = new URLSearchParams();

  params.append('event_id', sessionData.event_id);
  params.append('session_name', sessionData.session_name);
  params.append('start_datetime', sessionData.start_datetime);
  params.append('end_datetime', sessionData.end_datetime);

  if (sessionData.description) {
    params.append('description', sessionData.description);
  }

  params.append('venue_name', sessionData.venue_name || '');
  params.append('price', sessionData.price || '0.00');
  params.append('is_optional', String(Boolean(sessionData.is_optional)));
  if (sessionData.capacity) params.append('capacity', sessionData.capacity);
  params.append('registration_open', String(sessionData.registration_open !== false));

  params.append('display_order', sessionData.display_order || 1);

  const response = await fetch(
    `${API_BASE_URL}/event-sessions/?${params.toString()}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to create event session.');
  }

  return data;
};

export const getEventSession = async (sessionId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  const response = await fetch(
    `${API_BASE_URL}/event-sessions/${sessionId}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch event session.');
  }

  return data;
};

export const updateEventSession = async (sessionId, sessionData) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  const params = new URLSearchParams();

  params.append('session_name', sessionData.session_name);
  params.append('start_datetime', sessionData.start_datetime);
  params.append('end_datetime', sessionData.end_datetime);

  if (sessionData.description) {
    params.append('description', sessionData.description);
  }

  params.append('venue_name', sessionData.venue_name || '');
  params.append('price', sessionData.price || '0.00');
  params.append('is_optional', String(Boolean(sessionData.is_optional)));
  if (sessionData.capacity) params.append('capacity', sessionData.capacity);
  params.append('registration_open', String(sessionData.registration_open !== false));

  params.append('display_order', sessionData.display_order || 1);

  const response = await fetch(
    `${API_BASE_URL}/event-sessions/${sessionId}?${params.toString()}`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to update event session.');
  }

  return data;
};

export const deleteEventSession = async (sessionId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  const response = await fetch(
    `${API_BASE_URL}/event-sessions/${sessionId}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to delete event session.');
  }

  return data;
};

// ============================================================
// EVENT CUSTOM FIELDS
// ============================================================

export const getOrganizerEvents = async () => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  try {
    const response = await axios.get(
      `${API_BASE_URL}/api/admin/events`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      'Failed to fetch organizer events:',
      error.response?.data || error
    );

    throw new Error(
      error.response?.data?.detail || 'Failed to load your events.'
    );
  }
};

export const getEventCustomFields = async (eventId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('Authentication token not found.');
  }

  if (!eventId) {
    throw new Error('Event ID is required.');
  }

  const response = await fetch(
    `${API_BASE_URL}/event-custom-fields/event/${eventId}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || 'Failed to load custom registration fields.'
    );
  }

  return data;
};

export const getPublicEventCustomFields = async (eventId) => {
  if (!eventId) {
    throw new Error('Event ID is required.');
  }

  const response = await fetch(
    `${API_BASE_URL}/event-custom-fields/public/event/${eventId}`,
    {
      method: 'GET',
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load registration fields.');
  }

  return data;
};

export const createEventCustomField = async (fieldData) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('Authentication token not found.');
  }

  if (!fieldData.event_id) {
    throw new Error('Event ID is required.');
  }

  if (!fieldData.field_name?.trim()) {
    throw new Error('Field name is required.');
  }

  if (!fieldData.field_type) {
    throw new Error('Field type is required.');
  }

  const formData = new FormData();

  formData.append('event_id', String(fieldData.event_id));
  formData.append('field_name', fieldData.field_name.trim());
  formData.append('field_type', fieldData.field_type);
  formData.append('is_required', String(Boolean(fieldData.is_required)));
  formData.append(
    'display_order',
    String(Number(fieldData.display_order) || 1)
  );

  if (fieldData.field_type === 'SELECT' && fieldData.options) {
    const options = Array.isArray(fieldData.options)
      ? fieldData.options
      : String(fieldData.options)
          .split(',')
          .map((option) => option.trim())
          .filter(Boolean);

    formData.append('options', options.join(','));
  }

  const response = await fetch(`${API_BASE_URL}/event-custom-fields/`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    if (Array.isArray(data.detail)) {
      const message = data.detail
        .map((error) => {
          const location = error.loc ? error.loc.join(' -> ') : '';
          return location ? `${location}: ${error.msg}` : error.msg;
        })
        .join(', ');

      throw new Error(message);
    }

    throw new Error(data.detail || 'Failed to create custom field.');
  }

  return data;
};

export const getEventCustomField = async (fieldId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('Authentication token not found.');
  }

  if (!fieldId) {
    throw new Error('Field ID is required.');
  }

  const response = await fetch(
    `${API_BASE_URL}/event-custom-fields/${fieldId}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch custom field.');
  }

  return data;
};

export const updateEventCustomField = async (fieldId, fieldData) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('Authentication token not found.');
  }

  if (!fieldId) {
    throw new Error('Field ID is required.');
  }

  if (!fieldData.field_name?.trim()) {
    throw new Error('Field name is required.');
  }

  if (!fieldData.field_type) {
    throw new Error('Field type is required.');
  }

  const formData = new FormData();

  formData.append('field_name', fieldData.field_name.trim());
  formData.append('field_type', fieldData.field_type);
  formData.append('is_required', String(Boolean(fieldData.is_required)));
  formData.append(
    'display_order',
    String(Number(fieldData.display_order) || 1)
  );

  if (fieldData.field_type === 'SELECT' && fieldData.options) {
    const options = Array.isArray(fieldData.options)
      ? fieldData.options
      : String(fieldData.options)
          .split(',')
          .map((option) => option.trim())
          .filter(Boolean);

    formData.append('options', options.join(','));
  }

  const response = await fetch(
    `${API_BASE_URL}/event-custom-fields/${fieldId}`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    if (Array.isArray(data.detail)) {
      const message = data.detail
        .map((error) => {
          const location = error.loc ? error.loc.join(' -> ') : '';
          return location ? `${location}: ${error.msg}` : error.msg;
        })
        .join(', ');

      throw new Error(message);
    }

    throw new Error(data.detail || 'Failed to update custom field.');
  }

  return data;
};

export const deleteEventCustomField = async (fieldId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('Authentication token not found.');
  }

  if (!fieldId) {
    throw new Error('Field ID is required.');
  }

  const response = await fetch(
    `${API_BASE_URL}/event-custom-fields/${fieldId}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to delete custom field.');
  }

  return data;
};

// MY REGISTRATION
export const getMyRegistration = async (eventId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('Please login first.');
  }

  const response = await fetch(
    `${API_BASE_URL}/registrations/event/${eventId}/my`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to check registration.');
  }

  return data;
};

export const getRegistrationSessionDetails = async (registrationId) => {
  const token = getAuthToken();
  if (!token) throw new Error('Please login first.');

  const response = await fetch(
    `${API_BASE_URL}/registrations/${registrationId}/sessions`,
    { headers: { Authorization: 'Bearer ' + token } }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load selected event sessions.');
  }
  return data.sessions;
};

export const getMyTicket = async (registrationId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('Please login first.');
  }

  const response = await fetch(
    `${API_BASE_URL}/tickets/registration/${registrationId}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Ticket not found.');
  }

  return data;
};

export const getAttendanceEvents = async () => {
  const token = getAuthToken();
  if (!token) throw new Error('Please login first.');

  const response = await fetch(`${API_BASE_URL}/attendance/events`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load attendance events.');
  }
  return data;
};

export const getEventAttendance = async (eventId) => {
  const token = getAuthToken();
  if (!token) throw new Error('Please login first.');

  const response = await fetch(
    `${API_BASE_URL}/attendance/events/${eventId}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load event attendance.');
  }
  return data;
};

export const updateAttendanceSettings = async (eventId, enabled) => {
  const token = getAuthToken();
  if (!token) throw new Error('Please login first.');

  const response = await fetch(
    `${API_BASE_URL}/attendance/events/${eventId}/settings`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ enabled }),
    }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to update attendance settings.');
  }
  return data;
};

export const updateAttendanceCutoff = async (eventId, opensAt, closesAt) => {
  const token = getAuthToken();
  if (!token) throw new Error('Please login first.');

  const response = await fetch(
    `${API_BASE_URL}/attendance/events/${eventId}/check-in-cutoff`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ opens_at: opensAt, closes_at: closesAt }),
    }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to update check-in closing time.');
  }
  return data;
};

export const createEventCheckInCode = async (eventId) => {
  const token = getAuthToken();
  if (!token) throw new Error('Please login first.');

  const response = await fetch(
    `${API_BASE_URL}/attendance/events/${eventId}/check-in-code`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to create event check-in QR code.');
  }
  return data;
};

export const getMyAttendanceEvents = async () => {
  const token = getAuthToken();
  if (!token) throw new Error('Please login first.');

  const response = await fetch(`${API_BASE_URL}/attendance/my-events`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load your attendance events.');
  }
  return data;
};

export const selfCheckInAttendee = async (checkInToken, eventId) => {
  const token = getAuthToken();
  if (!token) throw new Error('Please login first.');

  const response = await fetch(
    `${API_BASE_URL}/attendance/self-check-in?token=${encodeURIComponent(checkInToken)}&event_id=${encodeURIComponent(eventId)}`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to check in to this event.');
  }
  return data;
};

export const selfCheckInWithTicket = async (qrToken, eventId) => {
  const token = getAuthToken();
  if (!token) throw new Error('Please login first.');

  const response = await fetch(
    `${API_BASE_URL}/attendance/self-check-in-ticket?qr_token=${encodeURIComponent(qrToken)}&event_id=${encodeURIComponent(eventId)}`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to check in with your ticket.');
  }
  return data;
};

export const checkInRegistration = async (eventId, registrationId) => {
  const token = getAuthToken();
  if (!token) throw new Error('Please login first.');

  const response = await fetch(
    `${API_BASE_URL}/attendance/events/${eventId}/registrations/${registrationId}/check-in`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to check in attendee.');
  }
  return data;
};

export const getNotifications = async () => {
  const token = getAuthToken();
  if (!token) throw new Error('You are not logged in.');

  const response = await fetch(`${API_BASE_URL}/notifications`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load notifications.');
  }
  return data;
};

export const markNotificationRead = async (notificationId) => {
  const token = getAuthToken();
  if (!token) throw new Error('You are not logged in.');

  const response = await fetch(
    `${API_BASE_URL}/notifications/${notificationId}/read`,
    {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to mark notification as read.');
  }
  return data;
};

export const markAllNotificationsRead = async () => {
  const token = getAuthToken();
  if (!token) throw new Error('You are not logged in.');

  const response = await fetch(`${API_BASE_URL}/notifications/read-all`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to mark notifications as read.');
  }
  return data;
};

export const deleteNotification = async (notificationId) => {
  const token = getAuthToken();
  if (!token) throw new Error('You are not logged in.');

  const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to delete notification.');
  }
  return data;
};

export const trackEventView = async (eventId) => {
  const token = getAuthToken();
  if (!token || !eventId) return;

  const response = await fetch(
    `${API_BASE_URL}/notifications/events/${eventId}/view`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || 'Failed to record event view.');
  }
};

export const getEventAnnouncements = async (eventId) => {
  const token = getAuthToken();
  if (!token) throw new Error('You are not logged in.');

  const response = await fetch(
    `${API_BASE_URL}/announcements/events/${eventId}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load event announcements.');
  }
  return data;
};

export const createEventAnnouncement = async (eventId, announcement) => {
  const token = getAuthToken();
  if (!token) throw new Error('You are not logged in.');

  const response = await fetch(
    `${API_BASE_URL}/announcements/events/${eventId}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(announcement),
    }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to publish the event update.');
  }
  return data;
};

// ============================================================
// GET EVENT FOOD MENU
// ============================================================

export const getEventFoodMenu = async (eventId) => {
  const response = await fetch(
    `${API_BASE_URL}/registrations/event/${eventId}/food-menu`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load food menu.');
  }

  return data;
};

// ============================================================
// SPEAKER MANAGEMENT
// ============================================================

const SPEAKER_API = `${API_BASE_URL}/api/admin/speakers`;

export const getSpeakers = async (includeInactive = false) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('Please login first.');
  }

  const response = await fetch(
    `${SPEAKER_API}?include_inactive=${includeInactive}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load speakers.');
  }

  return data;
};

export const getSpeakerById = async (speakerId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('Please login first.');
  }

  if (!speakerId) {
    throw new Error('Speaker ID is required.');
  }

  const response = await fetch(`${SPEAKER_API}/${speakerId}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load speaker.');
  }

  return data;
};

export const createSpeaker = async (speakerData) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('Please login first.');
  }

  if (!speakerData || !speakerData.full_name?.trim()) {
    throw new Error('Speaker name is required.');
  }

  const response = await fetch(SPEAKER_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(speakerData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to create speaker.');
  }

  return data;
};

export const updateSpeaker = async (speakerId, speakerData) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('Please login first.');
  }

  if (!speakerId) {
    throw new Error('Speaker ID is required.');
  }

  const response = await fetch(`${SPEAKER_API}/${speakerId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(speakerData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to update speaker.');
  }

  return data;
};

export const deleteSpeaker = async (speakerId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('Please login first.');
  }

  if (!speakerId) {
    throw new Error('Speaker ID is required.');
  }

  const response = await fetch(`${SPEAKER_API}/${speakerId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to delete speaker.');
  }

  return data;
};

// ============================================================
// SESSION SPEAKERS
// ============================================================

export const getSessionSpeakers = async (sessionId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  const response = await fetch(
    `${API_BASE_URL}/event-sessions/${sessionId}/speakers`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch session speakers.');
  }

  return data;
};

export const saveSessionSpeakers = async (sessionId, speakers) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  const response = await fetch(
    `${API_BASE_URL}/event-sessions/${sessionId}/speakers`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        speakers: speakers,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to save session speakers.');
  }

  return data;
};

export const deleteSessionSpeaker = async (sessionId, speakerId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  const response = await fetch(
    `${API_BASE_URL}/event-sessions/${sessionId}/speakers/${speakerId}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to remove speaker from session.');
  }

  return data;
};

// ============================================================
// ATTENDEE PROFILE
// ============================================================

export const getMyProfile = async () => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('Please log in to load your profile.');
  }

  const response = await fetch(`${API_BASE_URL}/profile/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Unable to load attendee profile.');
  }

  return data;
};

export const updateMyProfile = async (profile) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('Please log in to update your profile.');
  }

  const response = await fetch(`${API_BASE_URL}/profile/me`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      full_name: profile.full_name,
      email: profile.email,
      phone: profile.phone || null,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Unable to update attendee profile.');
  }

  return data;
};


/* ================= PAYMENT APIs ================= */

// Create a payment

export const initiatePayment = async (registrationId, paymentMethod, upiId = null) => {
  const token = getAuthToken();

  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/payments/initiate`,
      {
        registration_id: Number(registrationId),
        payment_method: paymentMethod.toUpperCase(),
        ...(paymentMethod.toUpperCase() === 'UPI'
          ? { upi_id: upiId?.trim() }
          : {}),
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Payment initiation error:', error.response?.data);

    const detail = error.response?.data?.detail;

    if (Array.isArray(detail)) {
      throw new Error(
        detail.map((item) => `${item.loc.join(' → ')}: ${item.msg}`).join(', ')
      );
    }

    throw new Error(detail || 'Failed to initiate payment.');
  }
};


// Complete a MOCK payment for local testing only
export const completeMockPayment = async (paymentId, outcome) => {
  const token = getAuthToken();

  const response = await axios.post(
    `${API_BASE_URL}/api/payments/${paymentId}/mock-complete`,
    { outcome },
    {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {},
    }
  );

  return response.data;
};

// Get payment status
export const getPaymentStatus = async (paymentId) => {
  const token = getAuthToken();

  const response = await axios.get(
    `${API_BASE_URL}/api/payments/${paymentId}`,
    {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {},
    }
  );

  return response.data;
};

// Get the ticket after successful payment
export const getRegistrationTicket = async (registrationId) => {
  const token = getAuthToken();

  const response = await axios.get(
    `${API_BASE_URL}/api/payments/registration/${registrationId}/ticket`,
    {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {},
    }
  );

  return response.data;
};

// Cancel registration before the cancellation deadline
export const cancelRegistration = async (registrationId) => {
  const token = getAuthToken();

  const response = await axios.post(
    `${API_BASE_URL}/api/payments/registration/${registrationId}/cancel`,
    {},
    {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {},
    }
  );

  return response.data;
};


// Add or verify this function exists in src/services/api.js
export const createTicket = async (registrationId) => {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/tickets/registration/${registrationId}`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    }
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "Failed to create ticket");
  }
  return response.json();
};

export const getMyRegistrations = async () => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please login first.");
  }

  const response = await fetch(
    `${API_BASE_URL}/registrations/my`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to fetch your registrations."
    );
  }

  return data;
};

export const getAdminDashboard = async (period = '30d') => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  try {
    const response = await axios.get(
      `${API_BASE_URL}/api/admin/dashboard`,
      {
        params: {
          period,
        },
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      'Failed to fetch admin dashboard:',
      error.response?.data || error
    );

    throw new Error(
      error.response?.data?.detail ||
        'Failed to load admin dashboard.'
    );
  }
};

// ============================================================
// ADMIN - PARTICIPANTS
// ============================================================

export const getAdminParticipants = async () => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You are not logged in.');
  }

  const response = await fetch(
    `${API_BASE_URL}/registrations/admin/all`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || 'Failed to fetch participants.'
    );
  }

  return data;
};


// ============================================================
// EVENT FEEDBACK
// ============================================================

// Submit feedback
export const submitEventFeedback = async (feedbackData) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please login first.");
  }

  const response = await fetch(`${API_BASE_URL}/feedback/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      event_id: feedbackData.event_id,
      rating: feedbackData.rating,
      review: feedbackData.review,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to submit feedback.");
  }

  return data;
};

// Get feedback submitted by logged-in user
export const getMyFeedback = async () => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please login first.");
  }

  const response = await fetch(`${API_BASE_URL}/feedback/my`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to fetch feedback.");
  }

  return data;
};

// Get feedback for organizer's events
export const getAdminFeedback = async () => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please login first.");
  }

  const response = await fetch(`${API_BASE_URL}/feedback/admin`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to fetch event feedback.");
  }

  return data;
};

// Submit a contact-us message
export const submitContactMessage = async (contactData) => {
  const response = await fetch(`${API_BASE_URL}/contact/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(contactData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to send your message.');
  }

  return data;
};

export const getAdminContactMessages = async () => {
  const token = getAuthToken();
  if (!token) throw new Error('You are not logged in.');

  const response = await fetch(`${API_BASE_URL}/contact/admin`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load contact messages.');
  }

  return data;
};

export const updateAdminContactStatus = async (messageId, status) => {
  const token = getAuthToken();
  if (!token) throw new Error('You are not logged in.');

  const response = await fetch(
    `${API_BASE_URL}/contact/admin/${messageId}/status`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    }
  );
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to update contact status.');
  }

  return data;
};

export const lookupContactStatus = async (contactMessageId, email) => {
  const response = await fetch(`${API_BASE_URL}/contact/status`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contact_message_id: Number(contactMessageId),
      email,
    }),
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to check contact status.');
  }

  return data;
};

// Get events for support dropdown
export const getSupportEvents = async () => {
  const token = getAuthToken();

  const response = await fetch(`${API_BASE_URL}/api/support/events`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load events.');
  }

  return data;
};


// Submit support request
export const createSupportRequest = async (supportData) => {
  const token = getAuthToken();

  const response = await fetch(`${API_BASE_URL}/api/support/requests`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(supportData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to submit support request.');
  }

  return data;
};

// Get organizer support requests
export const getOrganizerSupportRequests = async () => {
  const token = getAuthToken();

  const response = await fetch(
    `${API_BASE_URL}/api/support/admin/requests`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to load support requests.');
  }

  return data;
};


// Send organizer reply
export const replyToSupportRequest = async (supportId, reply, status) => {
  const token = getAuthToken();

  const response = await fetch(
    `${API_BASE_URL}/api/support/admin/requests/${supportId}/reply`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        admin_reply: reply,
        status: status,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to send reply.');
  }

  return data;
};