import { Component, OnInit, OnDestroy } from '@angular/core';
import { NotificationService, Notification } from '../../services/notification.service';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.page.html',
  styleUrls: ['./notifications.page.scss'],
  standalone: false
})
export class NotificationsPage implements OnInit, OnDestroy {
  notifications: Notification[] = [];
  filteredNotifications: Notification[] = [];
  unreadCount = 0;
  selectedFilter = 'all'; // all, unread, NEW_ORDER, PAYMENT_SUCCESS
  isLoading = false;
  
  private subscriptions: Subscription[] = [];

  filterOptions = [
    { value: 'all', label: 'Todas', icon: 'notifications-outline' },
    { value: 'unread', label: 'No leídas', icon: 'mail-unread-outline' },
    { value: 'NEW_ORDER', label: 'Nuevas Ventas', icon: 'bag-add-outline' },
    { value: 'PAYMENT_SUCCESS', label: 'Pagos', icon: 'card-outline' }
  ];

  constructor(private notificationService: NotificationService, private router: Router) {}

  ngOnInit() {
    console.log('📱 NotificationsPage inicializada');
    this.loadNotifications();
    
    // Suscribirse a las notificaciones
    const notificationsSub = this.notificationService.notifications$.subscribe(notifications => {
      console.log('📬 Notificaciones recibidas en componente:', notifications);
      this.notifications = notifications;
      this.applyFilter();
    });

    // Suscribirse al contador de no leídas
    const unreadSub = this.notificationService.unreadCount$.subscribe(count => {
      console.log('🔢 Contador no leídas:', count);
      this.unreadCount = count;
    });
    
    this.subscriptions.push(notificationsSub, unreadSub);
  }
  
  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  loadNotifications(): void {
    this.isLoading = true;
    this.notificationService.refreshNotifications();
    // La subscripción se encargará de actualizar los datos
    setTimeout(() => this.isLoading = false, 1000); // Simular loading
  }

  applyFilter(): void {
    switch (this.selectedFilter) {
      case 'unread':
        this.filteredNotifications = this.notifications.filter(n => !n.isRead);
        break;
      case 'NEW_ORDER':
      case 'PAYMENT_SUCCESS':
      case 'ORDER_CONFIRMED':
      case 'ORDER_SHIPPED':
      case 'ORDER_DELIVERED':
        this.filteredNotifications = this.notifications.filter(n => n.type === this.selectedFilter);
        break;
      case 'all':
      default:
        this.filteredNotifications = [...this.notifications];
    }
  }

  onFilterChange(filter: string): void {
    this.selectedFilter = filter;
    this.applyFilter();
  }

  markAsRead(notification: Notification): void {
    if (!notification.isRead) {
      this.notificationService.markAsRead(notification.id).subscribe({
        next: () => {},
        error: (error) => console.error('Error marking notification as read:', error)
      });
    }
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead().subscribe({
      next: () => {},
      error: (error) => console.error('Error marking all notifications as read:', error)
    });
  }

  deleteNotification(id: number, event: any): void {
    event.stopPropagation();
    if (confirm('¿Estás seguro de que deseas eliminar esta notificación?')) {
      this.notificationService.deleteNotification(id).subscribe({
        next: () => console.log('Notification deleted'),
        error: (error) => console.error('Error deleting notification:', error)
      });
    }
  }

  onRefresh(event: any): void {
    this.loadNotifications();
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }

  getNotificationIcon(type: string): string {
    return this.notificationService.getNotificationIcon(type);
  }

  getNotificationColor(type: string): string {
    return this.notificationService.getNotificationColor(type);
  }

  formatDate(dateString: string): string {
    return this.notificationService.formatDate(dateString);
  }

  onNotificationClick(notification: Notification): void {
    console.log('📬 Click en notificación:', notification.id);
    
    // Navegar a la página de detalle pasando los datos de la notificación
    this.router.navigate(['/notification-detail', notification.id], {
      state: { notification: notification }
    });
  }

  onBackClick() {
    this.router.navigate(['/home']);
  }
}