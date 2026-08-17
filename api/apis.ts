//export const baseUrl = "http://10.0.2.2:3010/ocsapi";
export const baseUrl = "https://ocsb-brown.vercel.app/ocsapi";
// AUTH
export const AuthApi = {
  Login: `${baseUrl}/auth/login`,

  ForgotPasswordSendOtp: `${baseUrl}/auth/forgot/send-otp`,

  ForgotPasswordVerifyOtp: `${baseUrl}/auth/forgot/verify-otp`,

  ForgotPasswordReset: `${baseUrl}/auth/forgot/reset`,
};

// USER
export const UserApi = {
  addUser: `${baseUrl}/users`,

  getUsers: `${baseUrl}/users`,

  getUser: (id: string) => `${baseUrl}/users/${id}`,

  updateUser: (id: string) => `${baseUrl}/users/${id}`,

  deleteUser: (id: string) => `${baseUrl}/users/${id}`,
};

// PRODUCT
export const ProductApi = {
  createProduct: `${baseUrl}/products`,

  getProducts: `${baseUrl}/products`,

  getProductById: (id: string) => `${baseUrl}/products/${id}`,

  updateProduct: (id: string) => `${baseUrl}/products/${id}`,

  deleteProduct: (id: string) => `${baseUrl}/products/${id}`,
};

// CART
export const CartApi = {
  createCart: `${baseUrl}/cart`,

  getCarts: `${baseUrl}/cart`,

  getCartById: (id: string) => `${baseUrl}/cart/${id}`,

  updateCart: (id: string) => `${baseUrl}/cart/${id}`,

  deleteCart: (id: string) => `${baseUrl}/cart/${id}`,

  getCartByUser: (userId: string) => `${baseUrl}/cart/user/${userId}`,
};

// WISHLIST
export const WishlistApi = {
  createWishlist: `${baseUrl}/wishlist`,

  getWishlists: `${baseUrl}/wishlist`,

  getWishlistById: (id: string) => `${baseUrl}/wishlist/${id}`,

  updateWishlist: (id: string) => `${baseUrl}/wishlist/${id}`,

  deleteWishlist: (id: string) => `${baseUrl}/wishlist/${id}`,
};

// ORDER
export const OrderApi = {
  createOrder: `${baseUrl}/orders`,

  getOrders: `${baseUrl}/orders`,

  getOrderById: (id: string) => `${baseUrl}/orders/${id}`,

  updateOrder: (id: string) => `${baseUrl}/orders/${id}`,

  deleteOrder: (id: string) => `${baseUrl}/orders/${id}`,
};

// NOTIFICATION
export const NotificationApi = {
  createNotification: `${baseUrl}/notifications`,

  getNotifications: `${baseUrl}/notifications`,

  getUnreadCount: `${baseUrl}/notifications/unread-count`,

  markAsRead: (id: string) => `${baseUrl}/notifications/${id}/read`,

  deleteNotification: (id: string) => `${baseUrl}/notifications/${id}`,
};

export const OfferApi = {
  // POST /offers
  createOffer: `${baseUrl}/offers`,

  // GET /offers
  getOffers: `${baseUrl}/offers`,

  // GET /offers/active
  getActiveOffers: `${baseUrl}/offers/active`,

  // GET /offers/:id
  getOfferById: (id: string) => `${baseUrl}/offers/${id}`,

  // PATCH /offers/:id
  updateOffer: (id: string) => `${baseUrl}/offers/${id}`,

  // DELETE /offers/:id
  deleteOffer: (id: string) => `${baseUrl}/offers/${id}`,
};

export const ReviewApi = {
  getReviews: "https://dummyjson.com/comments?limit=6",
};
