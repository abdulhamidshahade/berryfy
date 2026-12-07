import {
  CartDto,
  AddToCartDto,
  UpdateCartItemDto,
  ApplyCouponDto,
  CheckoutRequest,
  CheckoutResponse,
} from "../../../types/cart";
import { ICartService } from "./interface";
import { ResponseDto } from "../../../types/responseDto";
import { apiRequest } from "../../utils/api";
import { cookies } from "next/headers";

import { API_URLS } from "../../config/api-config";

const API_BASE = API_URLS.carts;

export class CartService implements ICartService {
  async getCurrent(): Promise<CartDto> {
    console.log("CartService.getCurrent called - fetching current cart");

    const url = `${API_BASE}/current`;
    console.log("Making API call to:", url);

    try {
      const json: ResponseDto<CartDto> = await apiRequest(url, {
        requireAuth: true,
      });

      console.log("Cart API response:", json);

      if (!json.isSuccess || !json.data) {
        console.error("Cart API returned unsuccessful response:", json);
        return json.data;
      }

      console.log("Retrieved current cart:", json.data);
      return json.data;
    } catch (error) {
      console.error("Failed to fetch current cart:", error);
      throw new Error("Failed to fetch cart");
    }
  }

  async getByUserId(): Promise<CartDto> {
    console.log("CartService.getBySessionId called with sessionId:");

    const url = `${API_BASE}/user-id`;
    console.log("Making API call to:", url);

    try {
      const json: ResponseDto<CartDto> = await apiRequest(url, {
        requireAuth: true,
      });

      console.log("Cart API response:", json);

      if (!json.isSuccess || !json.data) {
        console.error("Cart API returned unsuccessful response:", json);

        // if (json.statusCode === 404) {
        //   return null;
        // }
        return json.data;
      }

      console.log("Retrieved cart:", json.data);
      return json.data;
    } catch (error) {
      console.error("Failed to fetch cart by id:", error);
      throw new Error("Failed to fetch cart");
    }
  }
  async getById(id: number): Promise<CartDto> {
    try {
      const json: ResponseDto<CartDto> = await apiRequest(`${API_BASE}/${id}`, {
      });

      if (!json.isSuccess || !json.data) {
        throw new Error(json.statusMessage || "Failed to fetch cart");
      }
      return json.data;
    } catch (error) {
      console.error("Failed to fetch cart by id:", error);
      throw new Error("Failed to fetch cart");
    }
  }

  async getBySessionId(sessionId: string): Promise<CartDto | null> {
    if (!sessionId) {
      return null;
    }

    const url = `${API_BASE}/session-id`;

    try {
      const json: ResponseDto<CartDto> = await apiRequest(url, {
        headers: {
          "X-Session-Id": sessionId,
        },
      });

      if (!json || !json.isSuccess || !json.data) {
        return null;
      }

      return json.data;
    } catch (error) {
      console.error("Failed to fetch cart by session:", error);
      return null;
    }
  }

  async create(): Promise<CartDto> {
    const cookieStore = await cookies();
    const authToken = cookieStore.get("auth_token")?.value;
    const token = cookieStore.get("cart_session")?.value;

    const options: any = {
      method: "POST",
    };

    if (authToken) {
      options.requireAuth = true;
    } else if (token) {
      options.headers = {
        "X-Session-Id": token ?? "",
      };
    } else {
      options.requireAuth = true;
    }

    try {
      const json: ResponseDto<CartDto> = await apiRequest(
        `${API_BASE}/create`,

        options
      );

      if (!json.isSuccess || !json.data) {
        throw new Error(json.statusMessage || "Failed to create cart");
      }
      return json.data;
    } catch (error) {
      console.error("Failed to create cart:", error);
      throw new Error("Failed to create cart");
    }
  }

  async addItem(data: AddToCartDto): Promise<CartDto> {
    const cookieStore = await cookies();
    const authToken = cookieStore.get("auth_token")?.value;
    const token = cookieStore.get("cart_session")?.value;

    const options: any = {
      method: "POST",
      body: JSON.stringify(data),
    };

    if (authToken) {
      options.requireAuth = true;
    } else if (token) {
      options.headers = {
        "X-Session-Id": token ?? "",
      };
    } else {
      options.requireAuth = true;
    }

    try {
      const json: ResponseDto<CartDto> = await apiRequest(
        `${API_BASE}/add-item`,

        options
      );

      if (!json.isSuccess || !json.data) {
        throw new Error(json.statusMessage || "Failed to add item to cart");
      }
      return json.data;
    } catch (error) {
      console.error("Failed to add item to cart:", error);
      throw new Error("Failed to add item to cart");
    }
  }

  async updateItemQuantity(
    cartId: number,
    data: UpdateCartItemDto
  ): Promise<CartDto> {
    const requestBody = {
      cartId: cartId,
      productId: data.productId,
      quantity: data.quantity,
      userId: data.userId,
      sessionId: data.sessionId,
    };

    var cookie = await cookies();
    const authToken = cookie.get("auth_token")?.value;
    var token = cookie.get("cart_session")?.value;

    const options: any = {
      method: "PUT",
      body: JSON.stringify(requestBody),
    };

    if (authToken) {
      options.requireAuth = true;
    } else if (token) {
      options.headers = {
        "X-Session-Id": token ?? "",
      };
    } else {
      options.requireAuth = true;
    }

    try {
      const json: ResponseDto<CartDto> = await apiRequest(
        `${API_BASE}/${cartId}/update`,
        options
      );

      if (!json.isSuccess || !json.data) {
        throw new Error(json.statusMessage || "Failed to update item quantity");
      }
      return json.data;
    } catch (error) {
      console.error("Failed to update item quantity:", error);
      throw new Error("Failed to update item quantity");
    }
  }

  async removeItem(cartId: number, productId: number): Promise<boolean> {
    const cookie = await cookies();
    const authToken = cookie.get("auth_token")?.value;
    var token = cookie.get("cart_session")?.value;

    const options: any = {
      method: "DELETE",
    };

    if (authToken) {
      options.requireAuth = true;
    } else if (token) {
      options.headers = {
        "X-Session-Id": token ?? "",
      };
    } else {
      options.requireAuth = true;
    }

    try {
      const response: ResponseDto<boolean> = await apiRequest(
        `${API_BASE}/${cartId}/remove/${productId}`,

        options
      );

      if (!response.isSuccess) {
        throw new Error(
          `Failed to remove item from cart: ${response.statusMessage}`
        );
      }

      return Boolean(response.isSuccess);
    } catch (error) {
      console.error("Failed to remove item from cart:", error);
      throw new Error("Failed to remove item from cart");
    }
  }

  async clearCart(cartId: number): Promise<boolean> {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("cart_session")?.value;

    const options: any = {
      method: "DELETE",
      requireAuth: true,
    };

    if (sessionToken) {
      options.headers = {
        "X-Session-Id": sessionToken,
      };
    }

    try {
      const response: ResponseDto<boolean> = await apiRequest(
        `${API_BASE}/${cartId}/clear`,
        options
      );

      if (!response.isSuccess) {
        throw new Error(`Failed to clear cart: ${response.statusMessage}`);
      }

      return true;
    } catch (error) {
      console.error("Failed to clear cart:", error);
      throw new Error("Failed to clear cart");
    }
  }

  async completeCart(cartId: number): Promise<boolean> {
    try {
      const json: ResponseDto<boolean> = await apiRequest(
        `${API_BASE}/${cartId}/complete`,
        {
          method: "POST",
          requireAuth: true,
        }
      );

      if (!json.isSuccess) {
        throw new Error(json.statusMessage || "Failed to complete cart");
      }
      return json.data || false;
    } catch (error) {
      console.error("Failed to complete cart:", error);
      throw new Error("Failed to complete cart");
    }
  }

  async applyCoupon(cartId: number, data: ApplyCouponDto): Promise<CartDto> {
    try {
      const json: ResponseDto<CartDto> = await apiRequest(
        `${API_BASE}/${cartId}/apply-coupon`,
        {
          method: "POST",
          body: JSON.stringify(data),
          requireAuth: true,
        }
      );

      if (!json.isSuccess || !json.data) {
        throw new Error(json.statusMessage || "Failed to apply coupon");
      }
      return json.data;
    } catch (error) {
      console.error("Failed to apply coupon:", error);
      throw new Error("Failed to apply coupon");
    }
  }

  async removeCoupon(cartId: number, couponId: number): Promise<CartDto> {
    try {
      const json: ResponseDto<CartDto> = await apiRequest(
        `${API_BASE}/${cartId}/remove-coupon/${couponId}`,
        {
          method: "DELETE",
          requireAuth: true,
        }
      );

      if (!json.isSuccess || !json.data) {
        throw new Error(json.statusMessage || "Failed to remove coupon");
      }
      return json.data;
    } catch (error) {
      console.error("Failed to remove coupon:", error);
      throw new Error("Failed to remove coupon");
    }
  }

  async checkout(
    cartId: number,
    data: CheckoutRequest
  ): Promise<CheckoutResponse> {
    const url = `${API_BASE}/${cartId}/checkout`;

    try {
      const json: ResponseDto<any>  = await apiRequest(url, {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify(data),
      });

      if (!json.isSuccess || !json.data) {
        throw new Error(json.statusMessage || "Failed to checkout");
      }

      return {
        id: json.data.id,
        orderNumber: json.data.orderNumber || json.data.referenceNumber || json.data.id.toString(),
        total: json.data.total,
        status: json.data.status,
      };
    } catch (error) {
      console.error("OrderService.checkout error:", error);
      throw error;
    }
  }
}