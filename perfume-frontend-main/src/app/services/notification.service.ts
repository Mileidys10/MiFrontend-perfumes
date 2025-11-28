import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'NEW_ORDER' | 'PAYMENT_SUCCESS' | 'ORDER_CONFIRMED' | 'ORDER_SHIPPED' | 'ORDER_DELIVERED';
  isRead: boolean;
  createdAt: string;
  orderNumber?: string;
}

export interface NotificationResponse {
  status: string;
  data: Notification[];
  meta: {
    unreadCount: number;
    total: number;
    size: number;
    page: number;
    totalPages: number;
  };
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private baseUrl = environment.apiUrl || 'http://localhost:8080';
  private notifications: Notification[] = [];

  private notificationsSubject = new BehaviorSubject<Notification[]>(this.notifications);
  public notifications$ = this.notificationsSubject.asObservable();

  private unreadCountSubject = new BehaviorSubject<number>(0);
  public unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(private http: HttpClient) {
    console.log('🚀 NotificationService inicializado');
    console.log('🔗 Base URL configurada:', this.baseUrl);
  }

  // ========== MÉTODOS PRINCIPALES ==========

  loadNotifications(): void {
    console.log('🔄 Intentando cargar notificaciones...');
    console.log('🌐 URL del backend:', `${this.baseUrl}/api/notifications`);
    
    this.http.get<NotificationResponse>(`${this.baseUrl}/api/notifications`)
      .pipe(
        catchError(error => {
          console.error('❌ Error loading notifications:', error);
          console.error('❌ Status:', error.status);
          console.error('❌ Message:', error.message);
          return of({ status: 'error', data: [], meta: { unreadCount: 0, total: 0, size: 0, page: 0, totalPages: 0 }, timestamp: '' } as NotificationResponse);
        })
      )
      .subscribe((response: any) => {
        console.log('📥 Respuesta completa del backend:', response);
        if (response && response.data && Array.isArray(response.data)) {
          console.log('✅ Datos de notificaciones:', response.data);
          console.log('📊 Meta información:', response.meta);
          this.notifications = response.data;
          this.notificationsSubject.next([...this.notifications]);
          this.unreadCountSubject.next(response.meta?.unreadCount || 0);
        } else {
          console.log('⚠ No hay datos en la respuesta o respuesta inválida');
          this.notificationsSubject.next([]);
          this.unreadCountSubject.next(0);
        }
      });
  }

  getNotifications(): Notification[] {
    return this.notifications;
  }

  markAsRead(id: number): Observable<any> {
    return this.http.patch(`${this.baseUrl}/api/notifications/${id}/read`, {})
      .pipe(
        map(() => {
          const notification = this.notifications.find(n => n.id === id);
          if (notification) {
            notification.isRead = true;
            this.notificationsSubject.next([...this.notifications]);
            this.updateUnreadCount();
          }
        }),
        catchError(error => {
          console.error('Error marking notification as read:', error);
          return [];
        })
      );
  }

  markAllAsRead(): Observable<any> {
    return this.http.patch(`${this.baseUrl}/api/notifications/read-all`, {})
      .pipe(
        map(() => {
          this.notifications.forEach(n => n.isRead = true);
          this.notificationsSubject.next([...this.notifications]);
          this.unreadCountSubject.next(0);
        }),
        catchError(error => {
          console.error('Error marking all notifications as read:', error);
          return [];
        })
      );
  }

  deleteNotification(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/api/notifications/${id}`)
      .pipe(
        map(() => {
          this.notifications = this.notifications.filter(n => n.id !== id);
          this.notificationsSubject.next([...this.notifications]);
          this.updateUnreadCount();
        }),
        catchError(error => {
          console.error('Error deleting notification:', error);
          return [];
        })
      );
  }

  // ========== MÉTODOS UTILITARIOS ==========

  getUnreadCount(): number {
    return this.notifications.filter(n => !n.isRead).length;
  }

  private updateUnreadCount(): void {
    this.unreadCountSubject.next(this.getUnreadCount());
  }

  getNotificationIcon(type: string): string {
    const iconMap: { [key: string]: string } = {
      'NEW_ORDER': 'bag-add-outline',
      'PAYMENT_SUCCESS': 'card-outline',
      'ORDER_CONFIRMED': 'checkmark-circle-outline',
      'ORDER_SHIPPED': 'car-outline',
      'ORDER_DELIVERED': 'cube-outline'
    };
    return iconMap[type] || 'notifications-outline';
  }

  getNotificationColor(type: string): string {
    const colorMap: { [key: string]: string } = {
      'NEW_ORDER': 'primary',
      'PAYMENT_SUCCESS': 'success',
      'ORDER_CONFIRMED': 'tertiary',
      'ORDER_SHIPPED': 'warning',
      'ORDER_DELIVERED': 'success'
    };
    return colorMap[type] || 'medium';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) {
      return 'Ahora mismo';
    } else if (diffInMinutes < 60) {
      return `Hace ${diffInMinutes} min`;
    } else if (diffInHours < 24) {
      return `Hace ${diffInHours} h`;
    } else if (diffInDays < 7) {
      return `Hace ${diffInDays} d`;
    } else {
      return date.toLocaleDateString();
    }
  }

  refreshNotifications(): void {
    console.log('🔄 Refrescando notificaciones manualmente...');
    this.loadNotifications();
  }
}