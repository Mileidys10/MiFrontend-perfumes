import { Component, Output, EventEmitter } from '@angular/core';
import { PopoverController } from '@ionic/angular';

@Component({
  selector: 'app-header-buttons',
  templateUrl: './header-buttons.component.html',
  styleUrls: ['./header-buttons.component.scss'],
  standalone: false
})
export class HeaderButtonsComponent {
  @Output() homeClicked = new EventEmitter<void>();
  @Output() cartClicked = new EventEmitter<void>();
  @Output() profileClicked = new EventEmitter<void>();
  @Output() ordersClicked = new EventEmitter<void>();
  @Output() logoutClicked = new EventEmitter<void>();

  constructor(private popoverCtrl: PopoverController) {}

  onHomeClick() {
    this.homeClicked.emit();
  }

  onCartClick() {
    this.cartClicked.emit();
  }

  async onProfileClick(event: Event) {
    const popover = await this.popoverCtrl.create({
      component: ProfileMenuComponent,
      event: event,
      translucent: true,
      cssClass: 'profile-menu-popover'
    });

    await popover.present();

    const { data } = await popover.onDidDismiss();
    
    if (data?.action === 'profile') {
      this.profileClicked.emit();
    } else if (data?.action === 'orders') {
      this.ordersClicked.emit();
    } else if (data?.action === 'logout') {
      this.logoutClicked.emit();
    }
  }

  onLogoutClick() {
    this.logoutClicked.emit();
  }
}

@Component({
  template: `
    <ion-list lines="none">
      <ion-item button (click)="selectOption('profile')">
        <ion-icon name="person-outline" slot="start"></ion-icon>
        <ion-label>Mi Perfil</ion-label>
      </ion-item>
      <ion-item button (click)="selectOption('orders')">
        <ion-icon name="bag-handle-outline" slot="start"></ion-icon>
        <ion-label>Mis Pedidos</ion-label>
      </ion-item>
      <ion-item button (click)="selectOption('logout')" color="danger">
        <ion-icon name="log-out-outline" slot="start"></ion-icon>
        <ion-label>Cerrar Sesión</ion-label>
      </ion-item>
    </ion-list>
  `,
  styles: [`
    ion-list {
      padding: 0;
      min-width: 180px;
    }
    ion-item {
      --padding-start: 12px;
      --padding-end: 12px;
    }
  `],
  standalone: false
})
export class ProfileMenuComponent {
  constructor(private popoverCtrl: PopoverController) {}

  selectOption(action: string) {
    this.popoverCtrl.dismiss({ action });
  }
}
