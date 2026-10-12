import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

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
      const msg = data.detail.map((err) => `${err.loc.join('->')}: ${err.msg}`).join(', ');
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

// Handles updating an existing event with multipart endpoint (supports updated image or json string payload)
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
      const msg = data.detail.map((err) => `${err.loc.join('->')}: ${err.msg}`).join(', ');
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

// Append this to src/api.js

export const getFeaturedEvents = async (limit = 6) => {
  const response = await fetch(`${API_BASE_URL}/api/events/featured?limit=${limit}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch featured events.');
  }

  return data;
};

export const getInterestCategories = async () => {
  const response = await fetch(`${API_BASE_URL}/api/interests/categories`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || 'Failed to fetch categories.');
  return data;
};

export const getMyInterests = async () => {
  const token = getAuthToken();
  if (!token) throw new Error('You are not logged in.');
  const response = await fetch(`${API_BASE_URL}/api/interests/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || 'Failed to fetch interests.');
  return data;
};

export const saveMyInterests = async (categoryIds) => {
  const token = getAuthToken();
  if (!token) throw new Error('You are not logged in.');
  const response = await fetch(`${API_BASE_URL}/api/interests/me`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ category_ids: categoryIds }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || 'Failed to save interests.');
  return data;
};

export const getRecommendedEvents = async (limit = 6) => {
  const token = getAuthToken();
  if (!token) throw new Error('You are not logged in.');
  const response = await fetch(`${API_BASE_URL}/api/interests/recommended?limit=${limit}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || 'Failed to fetch recommendations.');
  return data;
};

const handleCategoryResponse = async (response, fallbackMessage) => {
  const data = await response.json();

  if (!response.ok) {
    // FastAPI validation errors come back as an array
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

// List all categories (active + inactive, with event_count)
export const getAdminCategories = async () => {
  const response = await fetch(`${API_BASE_URL}/api/admin/categories`, {
    method: 'GET',
    headers: categoryAuthHeaders(),
  });

  return handleCategoryResponse(response, 'Failed to fetch categories.');
};

// Get a single category
export const getAdminCategoryById = async (categoryId) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/categories/${categoryId}`, {
    method: 'GET',
    headers: categoryAuthHeaders(),
  });

  return handleCategoryResponse(response, 'Failed to fetch category.');
};

// Create: payload = { name, description, is_active }
export const createAdminCategory = async (categoryPayload) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/categories`, {
    method: 'POST',
    headers: categoryAuthHeaders(true),
    body: JSON.stringify(categoryPayload),
  });

  return handleCategoryResponse(response, 'Failed to create category.');
};

// Update: payload = { name?, description?, is_active? }
export const updateAdminCategory = async (categoryId, categoryPayload) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/categories/${categoryId}`, {
    method: 'PUT',
    headers: categoryAuthHeaders(true),
    body: JSON.stringify(categoryPayload),
  });

  return handleCategoryResponse(response, 'Failed to update category.');
};

// Activate / deactivate
export const toggleAdminCategoryStatus = async (categoryId) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/categories/${categoryId}/toggle`, {
    method: 'PATCH',
    headers: categoryAuthHeaders(),
  });

  return handleCategoryResponse(response, 'Failed to change category status.');
};

// Delete (backend blocks it with 409 if events still use the category)
export const deleteAdminCategory = async (categoryId) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/categories/${categoryId}`, {
    method: 'DELETE',
    headers: categoryAuthHeaders(),
  });

  return handleCategoryResponse(response, 'Failed to delete category.');
};

export const updateEventStatus = async (eventId, newStatus) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("No authentication token found.");
  }

  try {
    const response = await axios.patch(
      `${API_BASE_URL}/api/admin/events/${eventId}/status`,
      {
        status: newStatus,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      "Failed to update event status:",
      error.response?.data || error
    );

    throw new Error(
      error.response?.data?.detail ||
      "Failed to update event status."
    );
  }
};

// ============================================================
// EVENT REGISTRATION
// ============================================================

// Get custom registration fields for an event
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
    throw new Error(
      data.detail || 'Failed to load registration form.'
    );
  }

  return data;
};


// Create event registration
export const createRegistration = async (
  eventId,
  fieldValues = {}
) => {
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
      body: JSON.stringify(fieldValues),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || 'Registration failed.'
    );
  }

  return data;
};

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
    throw new Error(
      data.detail || 'Failed to fetch event sessions.'
    );
  }

  return data;
};


// Create new event session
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

  if (sessionData.venue_name) {
    params.append('venue_name', sessionData.venue_name);
  }

  if (sessionData.address) {
    params.append('address', sessionData.address);
  }

  params.append(
    'display_order',
    sessionData.display_order || 1
  );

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
    throw new Error(
      data.detail || 'Failed to create event session.'
    );
  }

  return data;
};


// Get one event session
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
    throw new Error(
      data.detail || 'Failed to fetch event session.'
    );
  }

  return data;
};


// Update event session
export const updateEventSession = async (
  sessionId,
  sessionData
) => {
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

  if (sessionData.venue_name) {
    params.append('venue_name', sessionData.venue_name);
  }

  if (sessionData.address) {
    params.append('address', sessionData.address);
  }

  params.append(
    'display_order',
    sessionData.display_order || 1
  );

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
    throw new Error(
      data.detail || 'Failed to update event session.'
    );
  }

  return data;
};


// Delete event session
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
    throw new Error(
      data.detail || 'Failed to delete event session.'
    );
  }

  return data;
};

// ============================================================
// EVENT CUSTOM FIELDS
// ============================================================

// ------------------------------------------------------------
// GET ALL EVENTS FOR ORGANIZER
// Used by EventCustomFields page event dropdown
// ------------------------------------------------------------
export const getOrganizerEvents = async () => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("You are not logged in.");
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
      "Failed to fetch organizer events:",
      error.response?.data || error
    );

    throw new Error(
      error.response?.data?.detail ||
      "Failed to load your events."
    );
  }
};


// ------------------------------------------------------------
// GET CUSTOM FIELDS FOR SELECTED EVENT
// Organizer only
// ------------------------------------------------------------
export const getEventCustomFields = async (eventId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Authentication token not found.");
  }

  if (!eventId) {
    throw new Error("Event ID is required.");
  }

  const response = await fetch(
    `${API_BASE_URL}/event-custom-fields/event/${eventId}`,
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
      data.detail ||
      "Failed to load custom registration fields."
    );
  }

  return data;
};


// ------------------------------------------------------------
// GET PUBLIC CUSTOM FIELDS FOR ATTENDEE
// No authentication required
// ------------------------------------------------------------
export const getPublicEventCustomFields = async (eventId) => {
  if (!eventId) {
    throw new Error("Event ID is required.");
  }

  const response = await fetch(
    `${API_BASE_URL}/event-custom-fields/public/event/${eventId}`,
    {
      method: "GET",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
      "Failed to load registration fields."
    );
  }

  return data;
};


// ------------------------------------------------------------
// CREATE CUSTOM REGISTRATION FIELD
// Organizer only
// ------------------------------------------------------------
export const createEventCustomField = async (fieldData) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Authentication token not found.");
  }

  if (!fieldData.event_id) {
    throw new Error("Event ID is required.");
  }

  if (!fieldData.field_name?.trim()) {
    throw new Error("Field name is required.");
  }

  if (!fieldData.field_type) {
    throw new Error("Field type is required.");
  }

  const formData = new FormData();

  formData.append(
    "event_id",
    String(fieldData.event_id)
  );

  formData.append(
    "field_name",
    fieldData.field_name.trim()
  );

  formData.append(
    "field_type",
    fieldData.field_type
  );

  formData.append(
    "is_required",
    String(Boolean(fieldData.is_required))
  );

  formData.append(
    "display_order",
    String(
      Number(fieldData.display_order) || 1
    )
  );

  // SELECT field options
  if (
    fieldData.field_type === "SELECT" &&
    fieldData.options
  ) {
    const options = Array.isArray(fieldData.options)
      ? fieldData.options
      : String(fieldData.options)
        .split(",")
        .map((option) => option.trim())
        .filter(Boolean);

    formData.append(
      "options",
      options.join(",")
    );
  }

  const response = await fetch(
    `${API_BASE_URL}/event-custom-fields/`,
    {
      method: "POST",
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
          const location = error.loc
            ? error.loc.join(" -> ")
            : "";

          return location
            ? `${location}: ${error.msg}`
            : error.msg;
        })
        .join(", ");

      throw new Error(message);
    }

    throw new Error(
      data.detail ||
      "Failed to create custom field."
    );
  }

  return data;
};


// ------------------------------------------------------------
// GET SINGLE CUSTOM FIELD
// Organizer only
// ------------------------------------------------------------
export const getEventCustomField = async (fieldId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Authentication token not found.");
  }

  if (!fieldId) {
    throw new Error("Field ID is required.");
  }

  const response = await fetch(
    `${API_BASE_URL}/event-custom-fields/${fieldId}`,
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
      data.detail ||
      "Failed to fetch custom field."
    );
  }

  return data;
};


// ------------------------------------------------------------
// UPDATE CUSTOM REGISTRATION FIELD
// Organizer only
// ------------------------------------------------------------
export const updateEventCustomField = async (
  fieldId,
  fieldData
) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Authentication token not found.");
  }

  if (!fieldId) {
    throw new Error("Field ID is required.");
  }

  if (!fieldData.field_name?.trim()) {
    throw new Error("Field name is required.");
  }

  if (!fieldData.field_type) {
    throw new Error("Field type is required.");
  }

  const formData = new FormData();

  formData.append(
    "field_name",
    fieldData.field_name.trim()
  );

  formData.append(
    "field_type",
    fieldData.field_type
  );

  formData.append(
    "is_required",
    String(Boolean(fieldData.is_required))
  );

  formData.append(
    "display_order",
    String(
      Number(fieldData.display_order) || 1
    )
  );

  // SELECT field options
  if (
    fieldData.field_type === "SELECT" &&
    fieldData.options
  ) {
    const options = Array.isArray(fieldData.options)
      ? fieldData.options
      : String(fieldData.options)
        .split(",")
        .map((option) => option.trim())
        .filter(Boolean);

    formData.append(
      "options",
      options.join(",")
    );
  }

  const response = await fetch(
    `${API_BASE_URL}/event-custom-fields/${fieldId}`,
    {
      method: "PUT",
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
          const location = error.loc
            ? error.loc.join(" -> ")
            : "";

          return location
            ? `${location}: ${error.msg}`
            : error.msg;
        })
        .join(", ");

      throw new Error(message);
    }

    throw new Error(
      data.detail ||
      "Failed to update custom field."
    );
  }

  return data;
};


// ------------------------------------------------------------
// DELETE CUSTOM REGISTRATION FIELD
// Organizer only
// ------------------------------------------------------------
export const deleteEventCustomField = async (fieldId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Authentication token not found.");
  }

  if (!fieldId) {
    throw new Error("Field ID is required.");
  }

  const response = await fetch(
    `${API_BASE_URL}/event-custom-fields/${fieldId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
      "Failed to delete custom field."
    );
  }

  return data;
};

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
    throw new Error(
      data.detail || 'Failed to check registration.'
    );
  }

  return data;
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
    throw new Error(
      data.detail || 'Ticket not found.'
    );
  }

  return data;
};

export const checkInAttendee = async (qrToken) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please login first.");
  }

  const response = await fetch(
    `${API_BASE_URL}/attendance/check-in?qr_token=${encodeURIComponent(qrToken)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to check in attendee."
    );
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
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load food menu."
    );
  }

  return data;
};

const SPEAKER_API = `${API_BASE_URL}/api/admin/speakers`;

export const getSpeakers = async (includeInactive = false) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please login first.");
  }

  const response = await fetch(
    `${SPEAKER_API}?include_inactive=${includeInactive}`,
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
      data.detail || "Failed to load speakers."
    );
  }

  return data;
};

export const getSpeakerById = async (speakerId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please login first.");
  }

  if (!speakerId) {
    throw new Error("Speaker ID is required.");
  }

  const response = await fetch(
    `${SPEAKER_API}/${speakerId}`,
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
      data.detail || "Failed to load speaker."
    );
  }

  return data;
};

export const createSpeaker = async (speakerData) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please login first.");
  }

  if (!speakerData || !speakerData.full_name?.trim()) {
    throw new Error("Speaker name is required.");
  }

  const response = await fetch(SPEAKER_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(speakerData),

export const getMyProfile = async () => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please log in to load your profile.");
  }

  const response = await fetch(`${API_BASE_URL}/profile/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to create speaker."
    );
  }

  return data;
};

export const updateSpeaker = async (speakerId, speakerData) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please login first.");
  }

  if (!speakerId) {
    throw new Error("Speaker ID is required.");
  }

  const response = await fetch(
    `${SPEAKER_API}/${speakerId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(speakerData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to update speaker."
    );
  }

  return data;
};

export const deleteSpeaker = async (speakerId) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please login first.");
  }

  if (!speakerId) {
    throw new Error("Speaker ID is required.");
  }

  const response = await fetch(
    `${SPEAKER_API}/${speakerId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to delete speaker."
      data.detail || "Unable to load attendee profile."
    );
  }

  return data;
};



/**
 * Get speakers assigned to an event session
 */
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
    throw new Error(
      data.detail || 'Failed to fetch session speakers.'
    );
  }

  return data;
};


/**
 * Save speakers assigned to an event session
 */
export const saveSessionSpeakers = async (
  sessionId,
  speakers
) => {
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
export const updateMyProfile = async (profile) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please log in to update your profile.");
  }

  const response = await fetch(`${API_BASE_URL}/profile/me`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      full_name: profile.full_name,
      email: profile.email,
      phone: profile.phone || null,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || 'Failed to save session speakers.'
      data.detail || "Unable to update attendee profile."
    );
  }

  return data;
};


export const deleteSessionSpeaker = async (
  sessionId,
  speakerId
) => {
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
    throw new Error(
      data.detail || 'Failed to remove speaker from session.'
    );
  }

  return data;
};
