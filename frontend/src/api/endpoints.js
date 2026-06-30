import client, { setTokens, clearTokens } from './client';

/* =========================
   AUTH API
========================= */

export const authApi = {
  register: async (payload) => {
    try {
      const { data } = await client.post('/users/register/', payload);

      // store tokens safely (handles both formats)
      setTokens({
        access: data.access || data.token,
        refresh: data.refresh,
      });

      return data.user;
    } catch (err) {
      console.error('Register failed:', err.response?.data || err.message);
      throw err;
    }
  },

  login: async (username, password) => {
    try {
      const { data } = await client.post('/users/login/', {
        username,
        password,
      });

      // FIX: support different backend token formats
      setTokens({
        access: data.access || data.token,
        refresh: data.refresh,
      });

      return data.user;
    } catch (err) {
      console.error('Login failed:', err.response?.data || err.message);
      throw err;
    }
  },

  logout: () => clearTokens(),

  me: async () => {
    try {
      const { data } = await client.get('/users/me/');
      return data;
    } catch (err) {
      console.error('Me API failed:', err.response?.data || err.message);
      throw err;
    }
  },

  updateProfile: async (payload) => {
    try {
      const { data } = await client.patch('/users/me/', payload);
      return data;
    } catch (err) {
      console.error('Update profile failed:', err.response?.data || err.message);
      throw err;
    }
  },
};

/* =========================
   MENU API
========================= */

export const menuApi = {
  list: async (category) => {
    try {
      const params =
        category && category !== 'All' ? { category } : {};

      const { data } = await client.get('/menu-items/', { params });
      return data;
    } catch (err) {
      console.error('Menu list failed:', err.response?.data || err.message);
      throw err;
    }
  },

  categories: async () => {
    try {
      const { data } = await client.get('/categories/');
      return data;
    } catch (err) {
      console.error('Categories failed:', err.response?.data || err.message);
      throw err;
    }
  },

  create: async (item) => {
    try {
      const { data } = await client.post(
        '/menu-items/',
        toFormDataIfNeeded(item),
        formHeaders(item)
      );
      return data;
    } catch (err) {
      console.error('Create menu item failed:', err.response?.data || err.message);
      throw err;
    }
  },

  update: async (id, item) => {
    try {
      const { data } = await client.put(
        `/menu-items/${id}/`,
        toFormDataIfNeeded(item),
        formHeaders(item)
      );
      return data;
    } catch (err) {
      console.error('Update menu item failed:', err.response?.data || err.message);
      throw err;
    }
  },

  remove: async (id) => {
    try {
      return await client.delete(`/menu-items/${id}/`);
    } catch (err) {
      console.error('Delete menu item failed:', err.response?.data || err.message);
      throw err;
    }
  },
};

/* =========================
   CART API
========================= */

export const cartApi = {
  get: async () => {
    try {
      const { data } = await client.get('/cart/');
      return data;
    } catch (err) {
      console.error('Cart get failed:', err.response?.data || err.message);
      throw err;
    }
  },

  add: async (itemId, quantity = 1) => {
    const { data } = await client.post('/cart/add/', {
      item_id: itemId,
      quantity,
    });
    return data;
  },

  setQuantity: async (itemId, quantity) => {
    const { data } = await client.post('/cart/update/', {
      item_id: itemId,
      quantity,
    });
    return data;
  },

  clear: async () => {
    const { data } = await client.post('/cart/clear/');
    return data;
  },
};

/* =========================
   ORDERS API
========================= */

export const ordersApi = {
  checkout: async (payload) => {
    const { data } = await client.post('/checkout/', payload);
    return data;
  },

  list: async (status) => {
    const { data } = await client.get('/orders/', {
      params: status ? { status } : {},
    });
    return data;
  },

  detail: async (id) => {
    const { data } = await client.get(`/orders/${id}/`);
    return data;
  },

  updateStatus: async (id, status) => {
    const { data } = await client.patch(`/orders/${id}/status/`, {
      status,
    });
    return data;
  },
};

/* =========================
   HELPERS
========================= */

function toFormDataIfNeeded(item) {
  if (!(item.image instanceof File)) return item;

  const fd = new FormData();

  Object.entries(item).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      fd.append(key, value);
    }
  });

  return fd;
}

function formHeaders(item) {
  return item.image instanceof File
    ? { headers: { 'Content-Type': 'multipart/form-data' } }
    : {};
}