import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { CheckoutService } from '../../services/checkout.service';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.page.html',
  styleUrls: ['./orders.page.scss'],
  standalone: false
})
export class OrdersPage implements OnInit {
  orders: any[] = [];
  page = 0;
  size = 10;
  loading = false;
  hasMore = true;

  constructor(
    private navCtrl: NavController,
    private checkoutService: CheckoutService
  ) { }

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders(event?: any) {
    if (this.loading || !this.hasMore) return;

    this.loading = true;
    this.checkoutService.getUserOrders(this.page, this.size).subscribe({
      next: (response: any) => {
        if (response.data && Array.isArray(response.data)) {
          this.orders = [...this.orders, ...response.data];
          this.hasMore = response.data.length === this.size;
          this.page++;
        } else {
          this.hasMore = false;
        }
        this.loading = false;
        if (event) {
          event.target.complete();
        }
      },
      error: (error) => {
        console.error('Error al cargar pedidos:', error);
        this.loading = false;
        this.hasMore = false;
        if (event) {
          event.target.complete();
        }
      }
    });
  }

  viewOrderDetail(orderNumber: string) {
    this.navCtrl.navigateForward(`/orders/${orderNumber}`);
  }

  getStatusColor(status: string): string {
    const statusColors: { [key: string]: string } = {
      'PENDING': 'warning',
      'CONFIRMED': 'success',
      'PROCESSING': 'primary',
      'SHIPPED': 'tertiary',
      'DELIVERED': 'success',
      'CANCELLED': 'danger'
    };
    return statusColors[status] || 'medium';
  }

  getStatusText(status: string): string {
    const statusTexts: { [key: string]: string } = {
      'PENDING': 'Pendiente',
      'CONFIRMED': 'Confirmado',
      'PROCESSING': 'Procesando',
      'SHIPPED': 'Enviado',
      'DELIVERED': 'Entregado',
      'CANCELLED': 'Cancelado'
    };
    return statusTexts[status] || status;
  }

  onHomeClick() {
    this.navCtrl.navigateRoot('/home');
  }

  onCartClick() {
    this.navCtrl.navigateForward('/cart');
  }

  onProfileClick() {
    this.navCtrl.navigateForward('/profile-client');
  }

  onLogoutClick() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    this.navCtrl.navigateRoot('/login');
  }
}
