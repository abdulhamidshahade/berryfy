'use server';

import { revalidatePath } from 'next/cache';
import { redirect, unstable_rethrow } from 'next/navigation';
import { PaymentService } from '../services/payment/service';
import { IPaymentService } from '../services/payment/interface';
import {
  CreateStripePaymentIntentRequest,
  PaymentStatus,
} from '../../types/payment';
import { savePaymentBillingData } from '../utils/payment-storage';

const paymentService: IPaymentService = new PaymentService();

export async function createStripePaymentIntent(request: CreateStripePaymentIntentRequest) {
  try {
    if (
      request.payerName &&
      request.payerEmail &&
      request.billingAddress1 &&
      request.billingCity &&
      request.billingState &&
      request.billingPostalCode
    ) {
      await savePaymentBillingData({
        payerName: request.payerName,
        payerEmail: request.payerEmail,
        billingAddress1: request.billingAddress1,
        billingAddress2: request.billingAddress2 || '',
        billingCity: request.billingCity,
        billingState: request.billingState,
        billingPostalCode: request.billingPostalCode,
        billingCountry: request.billingCountry || 'US',
      });
    }

    return await paymentService.createStripePaymentIntent(request);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error creating Stripe payment intent:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to initialize payment"
    );
  }
}

export async function confirmStripePayment(paymentIntentId: string) {
  try {
    const result = await paymentService.confirmStripePayment(paymentIntentId);
    if (result.success) {
      revalidatePath("/payment");
      revalidatePath("/orders");
      revalidatePath("/profile/payments");
    }
    return result;
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error confirming Stripe payment:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to verify payment"
    );
  }
}

export async function getMyPayments(page: number = 1, pageSize: number = 10) {
  try {
    return await paymentService.getMyPayments(page, pageSize);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error getting my payments:", error);
    throw new Error("Failed to fetch payments");
  }
}

export async function getPaymentById(id: number) {
  try {
    return await paymentService.getPaymentById(id);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error getting payment by ID:", error);
    throw new Error("Failed to fetch payment");
  }
}

export async function getPaymentByTransactionId(transactionId: string) {
  try {
    return await paymentService.getPaymentByTransactionId(transactionId);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error getting payment by transaction ID:", error);
    throw new Error("Failed to fetch payment");
  }
}

export async function getPaymentByOrderId(orderId: number) {
  try {
    return await paymentService.getPaymentByOrderId(orderId);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error getting payment by order ID:", error);
    throw new Error("Failed to fetch payment");
  }
}

export async function getAllPayments() {
  try {
    return await paymentService.getAllPayments();
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error getting all payments:", error);
    throw new Error("Failed to fetch payments");
  }
}

export async function getPaginatedPayments(page: number = 1, pageSize: number = 50) {
  try {
    return await paymentService.getPaginatedPayments(page, pageSize);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error getting paginated payments:", error);
    throw new Error("Failed to fetch payments");
  }
}

export async function getPaymentsByStatus(status: PaymentStatus) {
  try {
    return await paymentService.getPaymentsByStatus(status);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error getting payments by status:", error);
    throw new Error("Failed to fetch payments by status");
  }
}

export async function getPaymentsByDateRange(startDate: string, endDate: string) {
  try {
    return await paymentService.getPaymentsByDateRange(startDate, endDate);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error getting payments by date range:", error);
    throw new Error("Failed to fetch payments by date range");
  }
}

export async function updatePaymentStatus(formData: FormData) {
  try {
    const id = parseInt(formData.get("id") as string);
    const status = parseInt(formData.get("status") as string) as PaymentStatus;
    const notes = formData.get("notes") as string;

    const result = await paymentService.updatePaymentStatus(id, { status, notes: notes || undefined });

    if (result.success) {
      revalidatePath("/admin/payments");
      redirect("/admin/payments?success=status_updated");
    } else {
      throw new Error(result.message || "Failed to update payment status");
    }
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof Error && error.message === "NEXT_REDIRECT") {
      throw error;
    }
    console.error("Error updating payment status:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to update payment status"
    );
  }
}

export async function refundPayment(formData: FormData) {
  try {
    const id = parseInt(formData.get("id") as string);
    const refundAmount = formData.get("refundAmount") ? parseFloat(formData.get("refundAmount") as string) : undefined;
    const reason = formData.get("reason") as string;

    const result = await paymentService.refundPayment(id, { refundAmount, reason: reason || undefined });

    if (result.success) {
      revalidatePath("/admin/payments");
      redirect("/admin/payments?success=status_updated");
    } else {
      throw new Error(result.message || "Failed to refund payment");
    }
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof Error && error.message === "NEXT_REDIRECT") {
      throw error;
    }
    console.error("Error refunding payment:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to refund payment"
    );
  }
}

export async function deletePayment(formData: FormData) {
  try {
    const id = parseInt(formData.get("id") as string);

    const success = await paymentService.deletePayment(id);

    if (success) {
      revalidatePath("/admin/payments");
      redirect("/admin/payments?success=deleted");
    } else {
      throw new Error("Failed to delete payment");
    }
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof Error && error.message === "NEXT_REDIRECT") {
      throw error;
    }
    console.error("Error deleting payment:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to delete payment"
    );
  }
}

export async function searchPayments(formData: FormData) {
  try {
    const searchTerm = formData.get("searchTerm") as string;
    const page = formData.get("page") ? parseInt(formData.get("page") as string) : 1;
    const pageSize = formData.get("pageSize") ? parseInt(formData.get("pageSize") as string) : 50;

    return await paymentService.searchPayments({ searchTerm, page, pageSize });
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error searching payments:", error);
    throw new Error("Failed to search payments");
  }
}

export async function verifyPaymentWithProvider(transactionId: string) {
  try {
    const result = await paymentService.verifyPaymentWithProvider(transactionId);

    if (result.success) {
      revalidatePath("/admin/payments");
      redirect("/admin/payments?success=status_updated");
    } else {
      throw new Error(result.message || "Failed to verify payment");
    }
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error verifying payment:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to verify payment"
    );
  }
}

export async function getTotalPaymentCount() {
  try {
    return await paymentService.getTotalPaymentCount();
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error getting total payment count:", error);
    throw new Error("Failed to fetch payment count");
  }
}

export async function getTotalAmountByDateRange(startDate: string, endDate: string) {
  try {
    return await paymentService.getTotalAmountByDateRange(startDate, endDate);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error getting total amount by date range:", error);
    throw new Error("Failed to fetch total amount");
  }
}
