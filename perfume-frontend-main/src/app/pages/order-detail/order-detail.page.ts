import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavController, AlertController } from '@ionic/angular';
import { CheckoutService } from '../../services/checkout.service';

@Component({
  selector: 'app-order-detail',
  templateUrl: './order-detail.page.html',
  styleUrls: ['./order-detail.page.scss'],
  standalone: false
})
export class OrderDetailPage implements OnInit {
  order: any = null;
  loading = true;
  orderNumber: string = '';

  constructor(
    private route: ActivatedRoute,
    private navCtrl: NavController,
    private checkoutService: CheckoutService,
    private alertCtrl: AlertController
  ) { }

  ngOnInit() {
    this.orderNumber = this.route.snapshot.paramMap.get('orderNumber') || '';
    if (this.orderNumber) {
      this.loadOrder();
    }
  }

  loadOrder() {
    this.loading = true;
    this.checkoutService.getOrderByNumber(this.orderNumber).subscribe({
      next: (response: any) => {
        this.order = response.data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar orden:', error);
        this.loading = false;
        this.showError('No se pudo cargar el detalle del pedido');
      }
    });
  }

  async cancelOrder() {
    if (!this.order) return;

    const alert = await this.alertCtrl.create({
      header: 'Cancelar Pedido',
      message: '¿Estás seguro de que deseas cancelar este pedido?',
      buttons: [
        {
          text: 'No',
          role: 'cancel'
        },
        {
          text: 'Sí, Cancelar',
          role: 'destructive',
          handler: () => {
            this.confirmCancelOrder();
          }
        }
      ]
    });

    await alert.present();
  }

  confirmCancelOrder() {
    this.checkoutService.cancelOrder(this.order.orderId).subscribe({
      next: (response: any) => {
        this.order.status = 'CANCELLED';
        this.showSuccess('Pedido cancelado exitosamente');
      },
      error: (error) => {
        console.error('Error al cancelar orden:', error);
        this.showError('No se pudo cancelar el pedido');
      }
    });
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

  canCancelOrder(): boolean {
    if (!this.order) return false;
    const cancellableStatuses = ['PENDING', 'CONFIRMED'];
    return cancellableStatuses.includes(this.order.status);
  }

  async showError(message: string) {
    const alert = await this.alertCtrl.create({
      header: 'Error',
      message: message,
      buttons: ['OK']
    });
    await alert.present();
  }

  async showSuccess(message: string) {
    const alert = await this.alertCtrl.create({
      header: 'Éxito',
      message: message,
      buttons: ['OK']
    });
    await alert.present();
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

  onOrdersClick() {
    this.navCtrl.navigateForward('/orders');
  }

  onLogoutClick() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    this.navCtrl.navigateRoot('/login');
  }
}
