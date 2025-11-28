import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { NavController, ToastController, AlertController } from '@ionic/angular';
import { UserService } from '../../services/user.service';
import { FavoritesService } from '../../services/favorites.service';

@Component({
  standalone: false,
  selector: 'app-profile-client',
  templateUrl: './profile-client.page.html',
  styleUrls: ['./profile-client.page.scss'],
})
export class ProfileClientPage implements OnInit {

  constructor(
    private router: Router,
    private location: Location,
    private navCtrl: NavController,
    private toastController: ToastController,
    private alertController: AlertController,
    private userService: UserService,
    private favoritesService: FavoritesService
  ) { }

  ngOnInit() {
    this.loadUserData();
    this.loadFavorites();
  }

  profile = {
    name: '',
    email: '',
    role: ''
  };

  editing: boolean = false;
  private originalProfile: any = null;

  favoriteProducts: any[] = [];

  loadUserData() {
    const userData = localStorage.getItem('userData');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        this.profile = {
          name: user.name || user.username || '',
          email: user.email || '',
          role: user.role || 'CLIENTE'
        };
      } catch (error) {
        console.error('Error parsing user data:', error);
        this.showToast('Error al cargar los datos del usuario', 'danger');
      }
    }
  }

  goProfile() {
  }

  goHome() {
    this.navCtrl.navigateRoot('/home');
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

  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    this.router.navigate(['/login']);
  }

  save() {
    const userData = localStorage.getItem('userData');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        user.name = this.profile.name;
        localStorage.setItem('userData', JSON.stringify(user));
        this.showToast('Perfil actualizado correctamente', 'success');
        this.editing = false;
      } catch (error) {
        console.error('Error saving user data:', error);
        this.showToast('Error al guardar los datos', 'danger');
      }
    }
  }

  private async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      color: color,
      position: 'top'
    });
    await toast.present();
  }

  startEdit() {
    this.originalProfile = { ...this.profile };
    this.editing = true;
  }

  cancel() {
    if (this.originalProfile) {
      this.profile = { ...this.originalProfile };
    }
    this.editing = false;
  }

  onViewProduct(p: any) {
    this.navCtrl.navigateForward('/product-detail', {
      state: { product: p }
    });
  }

  loadFavorites() {
    this.favoritesService.getUserFavorites().subscribe({
      next: (favorites) => {
        this.favoriteProducts = favorites.map(fav => ({
          id: fav.perfumeId || fav.id,
          title: fav.name,
          description: fav.description,
          image: fav.imageUrl,
          price: fav.price,
          size: fav.sizeMl,
          stock: fav.stock,
          brand: fav.brandName,
          category: fav.categoryName
        }));
      },
      error: (error) => {
        console.error('Error al cargar favoritos:', error);
        this.showToast('Error al cargar productos favoritos', 'danger');
      }
    });
  }

  removeFavorite(productId: number) {
    this.favoritesService.removeFromFavorites(productId).subscribe({
      next: () => {
        this.favoriteProducts = this.favoriteProducts.filter(p => p.id !== productId);
        this.showToast('Producto eliminado de favoritos', 'success');
      },
      error: (error) => {
        console.error('Error al eliminar favorito:', error);
        this.showToast('Error al eliminar de favoritos', 'danger');
      }
    });
  }

  async changeEmail() {
    const alert = await this.alertController.create({
      header: 'Cambiar Correo Electrónico',
      message: 'Ingresa tu nuevo correo electrónico. Te enviaremos un código de verificación.',
      inputs: [
        {
          name: 'newEmail',
          type: 'email',
          placeholder: 'nuevo@correo.com'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Enviar Código',
          handler: (data) => {
            if (data.newEmail && this.isValidEmail(data.newEmail)) {
              this.requestEmailChange(data.newEmail);
              return true;
            } else {
              this.showToast('Por favor ingresa un correo válido', 'warning');
              return false;
            }
          }
        }
      ]
    });

    await alert.present();
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  requestEmailChange(email: string) {
    this.userService.requestUpdateEmail(email).subscribe({
      next: (response) => {
        console.log('Código OTP enviado:', response);
        this.showToast('Código enviado a tu nuevo correo', 'success');
        this.promptOtpCode(email);
      },
      error: (error) => {
        console.error('Error al solicitar cambio de email:', error);
        this.showToast('Error al enviar el código. Intenta de nuevo.', 'danger');
      }
    });
  }

  async promptOtpCode(newEmail: string) {
    const alert = await this.alertController.create({
      header: 'Verificar Código',
      message: `Ingresa el código de 6 dígitos que enviamos a ${newEmail}`,
      inputs: [
        {
          name: 'otpCode',
          type: 'text',
          placeholder: '000000',
          attributes: {
            maxlength: 6,
            inputmode: 'numeric'
          }
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Reenviar Código',
          handler: () => {
            this.requestEmailChange(newEmail);
            return false;
          }
        },
        {
          text: 'Verificar',
          handler: (data) => {
            if (data.otpCode && data.otpCode.length === 6) {
              this.confirmEmailChange(data.otpCode, newEmail);
              return true;
            } else {
              this.showToast('Por favor ingresa el código de 6 dígitos', 'warning');
              return false;
            }
          }
        }
      ]
    });

    await alert.present();
  }

  confirmEmailChange(code: string, newEmail: string) {
    this.userService.confirmUpdateEmail(code).subscribe({
      next: (response) => {
        console.log('Email actualizado:', response);
        this.profile.email = newEmail;
        
        const userData = localStorage.getItem('userData');
        if (userData) {
          const user = JSON.parse(userData);
          user.email = newEmail;
          localStorage.setItem('userData', JSON.stringify(user));
        }
        
        this.showToast('Correo electrónico actualizado correctamente', 'success');
      },
      error: (error) => {
        console.error('Error al confirmar código:', error);
        this.showToast('Código inválido o expirado. Intenta de nuevo.', 'danger');
        this.promptOtpCode(newEmail);
      }
    });
  }
}
