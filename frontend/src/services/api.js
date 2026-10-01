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