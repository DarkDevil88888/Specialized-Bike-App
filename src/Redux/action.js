import axios from "axios";
import {
  ADD_TO_WISHLIST,
  DEC_CART_QUANTITY,
  DELETE_CART_PRODUCT,
  EMPTY_CART,
  EMPTY_WISHLIST,
  GET_CART_FAILURE,
  GET_CART_REQUEST,
  GET_CART_SUCCESS,
  GET_CURRENT_USER,
  GET_DEBOUNCING_SUCCESS,
  GET_PRODUCT_FAILURE,
  GET_PRODUCT_REQUEST,
  GET_PRODUCT_SUCCESS,
  GET_SINGLE_PRODUCT_SUCCESS,
  GET_WISHLIST_FAILURE,
  GET_WISHLIST_REQUEST,
  GET_WISHLIST_SUCCESS,
  INC_CART_QUANTITY,
  LOG_OUT_USER,
  POST_CART_PRODUCT,
  POST_NEW_ADDRESS,
  POST_NEW_CARD,
  REMOVE_FROM_WISHLIST,
  SET_DEBOUNCING_RESET,
} from "./actionTypes";

let mainUrl = process.env.REACT_APP_API_URL;

// Product page actionObj  ------------------------------------------------------
const getProductsRequestAction = () => {
  return {
    type: GET_PRODUCT_REQUEST,
  };
};
const getProductsSuccessAction = (data, newTotalPages) => {
  return {
    type: GET_PRODUCT_SUCCESS,
    payload: {
      data,
      totalPages: newTotalPages,
    },
  };
};
const getProductsFailureAction = (payload) => {
  return {
    type: GET_PRODUCT_FAILURE,
  };
};
const getSingleProductAction = (payload) => {
  return {
    type: GET_SINGLE_PRODUCT_SUCCESS,
    payload,
  };
};

// Products page dispatch functions
export const getProducts =
  (
    page,
    sorting,
    categoryQuery,
    priceQuery,
    colorQuery,
    discountQuery,
    totalPages
  ) =>
    (dispatch) => {
      dispatch(getProductsRequestAction());
      let url = `${mainUrl}/products?_page=${page}&_limit=9`;

      if (sorting) {
        url += `&_sort=price&_order=${sorting}`;
      }
      if (categoryQuery && categoryQuery !== "") {
        url += `&${categoryQuery}`;
      }
      if (priceQuery) {
        url += `&${priceQuery}`;
      }
      if (colorQuery) {
        url += `&${colorQuery}`;
      }
      if (discountQuery) {
        url += `&${discountQuery}`;
      }

      axios
        .get(url)
        .then((res) => {
          const data = res.data.data;
          const newTotalPages = res.data.totalPages;
          if (newTotalPages < totalPages) {
            dispatch(
              getProducts(
                1,
                sorting,
                categoryQuery,
                priceQuery,
                colorQuery,
                discountQuery,
                newTotalPages
              )
            );
          }
          dispatch(getProductsSuccessAction(data, newTotalPages));
        })
        .catch(() => dispatch(getProductsFailureAction()));
    };

export const getSingleProduct = (id) => (dispatch) => {
  dispatch(getProductsRequestAction());
  axios
    .get(`${mainUrl}/products/${id}`)
    .then((res) => dispatch(getSingleProductAction(res.data)))
    .catch(() => dispatch(getProductsFailureAction()));
};

// -------------------------------------------------------------------------------------- //

// Cart page actionObj  --------------------------------------------------------------------
const getCartDataRequestAction = () => {
  return {
    type: GET_CART_REQUEST,
  };
};
const getCartDataSuccessAction = (payload) => {
  // MySQL response includes quantity field, no need to set to 1
  return {
    type: GET_CART_SUCCESS,
    payload: payload,  // Keep backend quantity
  };
};

const getCartDataFailureAction = () => {
  return {
    type: GET_CART_FAILURE,
  };
};
const postCartDataAction = (payload) => {
  return {
    type: POST_CART_PRODUCT,
    payload,
  };
};
const deleteCartDataAction = (payload) => {
  return {
    type: DELETE_CART_PRODUCT,
    payload,
  };
};
const incrementCartQuantityAction = (payload) => {
  return {
    type: INC_CART_QUANTITY,
    payload,
  };
};
const decrementCartQuantityAction = (payload) => {
  return {
    type: DEC_CART_QUANTITY,
    payload,
  };
};

// Cart page dispatch functions
export const getCartProducts = (userId) => (dispatch) => {
  dispatch(getCartDataRequestAction());
  axios
    .get(`${mainUrl}/cart`, {
      headers: {
        authorization: `Bearer ${localStorage.getItem('token')}`, // Set the Authorization header with the token
        userid: parseInt(userId),  // MySQL uses lowercase userid header and integer ID
      },
    })
    .then((res) => dispatch(getCartDataSuccessAction(res.data)))
    .catch(() => dispatch(getCartDataFailureAction()));
};

export const postCartProduct = (newProduct, userId) => (dispatch) => {
  let product = {
    ...newProduct,
    productId: newProduct.id,  // Use id instead of _id for MySQL
    userId,
    quantity: 1
  };
  dispatch(getCartDataRequestAction());
  axios
    .post(`${mainUrl}/cart`, product)
    .then((res) => dispatch(postCartDataAction(res.data)))
    .catch(() => dispatch(getCartDataFailureAction()));
};

export const deleteCartProduct = (id) => (dispatch) => {
  axios
    .delete(`${mainUrl}/cart/${id}`)
    .then((res) => dispatch(deleteCartDataAction(id)));
};

export const incCartQuantity = (id) => (dispatch) => {
  dispatch(incrementCartQuantityAction(id));
};

export const decCartQuantity = (id) => (dispatch) => {
  dispatch(decrementCartQuantityAction(id));
};

// --------------------------------------------------------------------------------------------

// Account page actionObj -----------------------------------------------------------------

const loginUserAction = (payload) => {
  return {
    type: GET_CURRENT_USER,
    payload,
  };
};
const logOutUserAction = () => {
  return {
    type: LOG_OUT_USER,
  };
};

// Account page dispatch functions
export const postNewUser = (newUser) => async (dispatch) => {
  try {
    const response = await axios.post(`${mainUrl}/signup`, newUser);

    if (response.data.message === "Signup successful") {
      // Handle successful signup
      return true;
    } else if (response.data.error === "UserAlreadyExists") {
      // Display a message indicating that the user already exists
      return false;
    }
  } catch (error) {
    console.error("Error:", error);
    // Display a generic error message
    return "failed";
  }
};

export const LoginUser = (currUser) => async (dispatch) => {
  try {
    let response;
    if (currUser.otpVerified && currUser.otpId) {
      // OTP-verified login flow: use /login/verify endpoint
      response = await axios.post(`${mainUrl}/login/verify`, {
        email: currUser.email,
        otpId: currUser.otpId,
      });
    } else {
      // Direct login (fallback)
      response = await axios.post(`${mainUrl}/login`, { email: currUser.email, password: currUser.password });
    }
    if (response.data.msg === "Login Successful") {
      const token = response.data.token;
      getCurrentUser(currUser, dispatch);
      localStorage.setItem("token", token);
      localStorage.setItem("isAuth", "true");
      return true;
    } else {
      return false;
    }
  } catch (error) {
    console.error("Error:", error);
    return "failed";
  }
};

export const getCurrentUser = async (currUser, dispatch) => {
  try {
    const response = await axios.post(`${mainUrl}/signup/getuser`, currUser);
    if (response.data.msg === "User Found") {
      const user = response.data.user;
      dispatch(loginUserAction(user));
      localStorage.setItem("userEmail", JSON.stringify(user.email));
      localStorage.setItem("userId", user.id.toString());  // Store integer userId
      localStorage.setItem("userRole", user.role); // Store user role
      dispatch(getCartProducts(user.id));  // Use id instead of _id for MySQL
      dispatch(getWishList(user.id));      // Use id instead of _id for MySQL
    }
  } catch (error) {
    console.error("Error:", error);
    // Handle login failure due to a network error or server issue
    return "failed";
  }
};

export const logOutUser = (dispatch) => {
  localStorage.removeItem("token");
  localStorage.removeItem("isAuth");
  localStorage.removeItem("userEmail");
  localStorage.removeItem("userRole");
  localStorage.removeItem("userId");
  dispatch(logOutUserAction());
  dispatch({ type: EMPTY_CART });
  dispatch({ type: EMPTY_WISHLIST });
};

// --------------------------------------------------------------------------------------------

// Wishlist page actionObj --------------------------------------------------------------------

const getWishRequestAction = () => {
  return {
    type: GET_WISHLIST_REQUEST,
  };
};
const getWishSuccessAction = (payload) => {
  return {
    type: GET_WISHLIST_SUCCESS,
    payload,
  };
};
const getWishFailureAction = () => {
  return {
    type: GET_WISHLIST_FAILURE,
  };
};
const addWishAction = (payload) => {
  return {
    type: ADD_TO_WISHLIST,
    payload,
  };
};
const removeWishAction = (payload) => {
  return {
    type: REMOVE_FROM_WISHLIST,
    payload,
  };
};

// wishlist page dispatch function
export const getWishList = (userId) => (dispatch) => {
  dispatch(getWishRequestAction());
  axios
    .get(`${mainUrl}/wishlist`, {  // Lowercase endpoint
      headers: {
        authorization: `Bearer ${localStorage.getItem('token')}`, // Set the Authorization header with the token
        userid: parseInt(userId),  // MySQL uses lowercase userid header and integer ID
      },
    })
    .then((res) => dispatch(getWishSuccessAction(res.data)))
    .catch(() => dispatch(getWishFailureAction()));
};

export const removeWish = (id) => (dispatch) => {
  dispatch(getWishRequestAction());
  axios
    .delete(`${mainUrl}/wishlist/${id}`)  // Lowercase endpoint
    .then((res) => dispatch(removeWishAction(id)))
    .catch(() => dispatch(getWishFailureAction()));
};

export const addWish = (newWish, userId) => (dispatch) => {
  newWish = { ...newWish, productId: newWish.id, userId };  // Use id instead of _id for MySQL

  dispatch(getWishRequestAction());
  axios
    .post(`${mainUrl}/wishlist`, newWish)  // Lowercase endpoint
    .then((res) => dispatch(addWishAction(res.data)));
};

// ----------------------------------------------------------------------------

// Debouncing action obj -------------------------------------------------

const debouncingAction = (payload) => {
  return {
    type: GET_DEBOUNCING_SUCCESS,
    payload,
  };
};

const resetDebouncingAction = () => {
  return {
    type: SET_DEBOUNCING_RESET,
  };
};

// Debouncing Function  ------------------------------------------------

export const debouncingFunction = (searchQuery) => (dispatch) => {
  dispatch(resetDebouncingAction());
  axios
    .get(`${mainUrl}/products?q=${searchQuery}&_page=1&_limit=10`)
    .then((res) => {
      dispatch(debouncingAction(res.data.data));
    })
    .catch((error) => { });
};

export const resetDebouncing = (dispatch) => {
  dispatch(resetDebouncingAction());
};

// -----------------------------------------------------------------

// Product Feedback & Ratings Actions

const getProductFeedbackRequestAction = () => {
  return {
    type: "GET_PRODUCT_FEEDBACK_REQUEST",
  };
};

const getProductFeedbackSuccessAction = (payload) => {
  return {
    type: "GET_PRODUCT_FEEDBACK_SUCCESS",
    payload,
  };
};

const getProductFeedbackFailureAction = () => {
  return {
    type: "GET_PRODUCT_FEEDBACK_FAILURE",
  };
};

export const getProductFeedback = (productId) => (dispatch) => {
  dispatch(getProductFeedbackRequestAction());
  axios
    .get(`${mainUrl}/reviews?productId=${productId}`, {
      headers: {
        authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })
    .then((res) => dispatch(getProductFeedbackSuccessAction(res.data)))
    .catch(() => dispatch(getProductFeedbackFailureAction()));
};

export const postProductFeedback = (feedbackData) => (dispatch) => {
  axios
    .post(`${mainUrl}/reviews`, feedbackData, {
      headers: {
        authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })
    .then((res) => {
      dispatch({
        type: "POST_PRODUCT_FEEDBACK",
        payload: res.data,
      });
    })
    .catch((error) => console.error("Error posting feedback:", error));
};

// -----------------------------------------------------------------

// Admin Dashboard Analytics Actions

const getDashboardAnalyticsRequestAction = () => {
  return {
    type: "GET_DASHBOARD_ANALYTICS_REQUEST",
  };
};

const getDashboardAnalyticsSuccessAction = (payload) => {
  return {
    type: "GET_DASHBOARD_ANALYTICS_SUCCESS",
    payload,
  };
};

const getDashboardAnalyticsFailureAction = () => {
  return {
    type: "GET_DASHBOARD_ANALYTICS_FAILURE",
  };
};

export const getDashboardAnalytics = () => (dispatch) => {
  dispatch(getDashboardAnalyticsRequestAction());
  axios
    .get(`${mainUrl}/analytics/dashboard`, {
      headers: {
        authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })
    .then((res) => dispatch(getDashboardAnalyticsSuccessAction(res.data)))
    .catch(() => dispatch(getDashboardAnalyticsFailureAction()));
};

export const getAdminFeedback = () => async (dispatch) => {
  try {
    const res = await axios.get(`${mainUrl}/analytics/feedback`, {
      headers: { authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    dispatch({ type: 'GET_ADMIN_FEEDBACK_SUCCESS', payload: res.data });
    return res.data;
  } catch (err) {
    dispatch({ type: 'GET_ADMIN_FEEDBACK_FAILURE' });
    return null;
  }
};

export const verifyReview = (reviewId) => async (dispatch) => {
  try {
    const res = await axios.patch(`${mainUrl}/reviews/${reviewId}/verify`, {}, {
      headers: { authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    dispatch({ type: 'VERIFY_REVIEW_SUCCESS', payload: reviewId });
    return res.data;
  } catch (err) {
    return null;
  }
};

export const getAdminOrders = () => async (dispatch) => {
  try {
    const res = await axios.get(`${mainUrl}/orders?limit=100`, {
      headers: { authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    return res.data.orders;
  } catch (err) {
    return null;
  }
};

export const updateOrderStatus = (orderId, status) => async (dispatch) => {
  try {
    const res = await axios.put(`${mainUrl}/orders/${orderId}/status`, { status }, {
      headers: { authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    dispatch({ type: 'UPDATE_ORDER_STATUS_SUCCESS', payload: res.data });
    return res.data;
  } catch (err) {
    return null;
  }
};

export const getOrderStats = () => async (dispatch) => {
  try {
    const res = await axios.get(`${mainUrl}/orders/stats/dashboard`, {
      headers: { authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    return res.data.stats;
  } catch (err) {
    return null;
  }
};

// -----------------------------------------------------------------

// Paymentpage Action object

const postNewAddressAction = (payload) => {
  return {
    type: POST_NEW_ADDRESS,
    payload,
  };
};

const postNewCardAction = (payload) => {
  return {
    type: POST_NEW_CARD,
    payload,
  };
};

export const postNewAddress = (payload) => (dispatch) => {
  dispatch(postNewAddressAction(payload));
};

export const postnewCard = (paylaod) => (dispatch) => {
  dispatch(postNewCardAction(paylaod));
};
