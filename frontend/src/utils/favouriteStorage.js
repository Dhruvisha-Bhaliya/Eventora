const FAVORITES_KEY = 'eventora_favourite_events';

const getUserKey = (userId) => {
  return `${FAVORITES_KEY}_${userId}`;
};

export const getFavouriteEvents = (userId) => {
  if (!userId) {
    return [];
  }

  try {
    const saved = localStorage.getItem(getUserKey(userId));
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error('Failed to load favourite events:', error);
    return [];
  }
};

export const isFavourite = (eventId, userId) => {
  const favourites = getFavouriteEvents(userId);

  return favourites.some(
    (event) => String(event.id) === String(eventId)
  );
};

export const addFavourite = (event, userId) => {
  if (!userId) {
    return;
  }

  const favourites = getFavouriteEvents(userId);

  const alreadyExists = favourites.some(
    (item) => String(item.id) === String(event.id)
  );

  if (!alreadyExists) {
    localStorage.setItem(
      getUserKey(userId),
      JSON.stringify([...favourites, event])
    );
  }
};

export const removeFavourite = (eventId, userId) => {
  if (!userId) {
    return;
  }

  const favourites = getFavouriteEvents(userId);

  const updated = favourites.filter(
    (event) => String(event.id) !== String(eventId)
  );

  localStorage.setItem(
    getUserKey(userId),
    JSON.stringify(updated)
  );
};

export const toggleFavourite = (event, userId) => {
  if (!userId) {
    return false;
  }

  const favourite = isFavourite(event.id, userId);

  if (favourite) {
    removeFavourite(event.id, userId);
  } else {
    addFavourite(event, userId);
  }

  window.dispatchEvent(
    new Event('favouriteChange')
  );

  return !favourite;
};
