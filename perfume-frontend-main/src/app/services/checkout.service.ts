import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ShippingAddress {
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  phone: string;
  email: string;
}

export interface CheckoutRequest {
  items: Array<{
    perfumeId: number;
    quantity: number;
  }>;
  shippingAddress: string;
  billingAddress: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: string;
}

export interface OrderResponse {
  status: string;
  message: string;
  data: {
    orderId: number;
    orderNumber: string;
    status: string;
    subtotal: number;
    tax: number;
    shipping: number;
    total: number;
    paymentUrl?: string;
    clientSecret?: string;
    items: any[];
    createdAt: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class CheckoutService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  processOrder(checkoutData: CheckoutRequest): Observable<OrderResponse> {
    const url = `${this.baseUrl}/api/orders/checkout`;
    const headers = this.getHeaders();
    
    console.log('Sending checkout data:', checkoutData);
    
    return this.http.post<OrderResponse>(url, checkoutData, { headers }).pipe(
      map(response => {
        console.log('Checkout response:', response);
        return response;
      })
    );
  }

  getOrderByNumber(orderNumber: string): Observable<any> {
    const url = `${this.baseUrl}/api/orders/${orderNumber}`;
    const headers = this.getHeaders();
    
    return this.http.get(url, { headers });
  }

  getUserOrders(page: number = 0, size: number = 10): Observable<any> {
    const url = `${this.baseUrl}/api/orders/my-orders?page=${page}&size=${size}`;
    const headers = this.getHeaders();
    
    return this.http.get(url, { headers });
  }

  cancelOrder(orderId: number): Observable<any> {
    const url = `${this.baseUrl}/api/orders/${orderId}/cancel`;
    const headers = this.getHeaders();
    
    return this.http.post(url, {}, { headers });
  }

  simulatePayment(orderData: any): Observable<any> {
    const url = `${this.baseUrl}/api/orders/simulate-payment`;
    const headers = this.getHeaders();
    
    console.log('🔵 Llamando a simulate-payment:');
    console.log('  URL:', url);
    console.log('  Data:', orderData);
    console.log('  Headers:', headers);
    
    return this.http.post(url, orderData, { headers }).pipe(
      map(response => {
        console.log('🟢 Respuesta de simulate-payment:', response);
        return response;
      })
    );
  }

  calculateShipping(address: ShippingAddress): Observable<{ shipping: number; tax: number }> {
    const shipping = 50; 
    const tax = 0.16; 
    
    return new Observable(observer => {
      setTimeout(() => {
        observer.next({ shipping, tax });
        observer.complete();
      }, 500);
    });
  }

  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }
}
