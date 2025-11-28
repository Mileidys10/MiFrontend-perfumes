import { Component, EventEmitter, Output, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-image-upload',
  templateUrl: './image-upload.component.html',
  styleUrls: ['./image-upload.component.scss'],
  standalone: false
})
export class ImageUploadComponent {
  @Output() imageUploaded = new EventEmitter<File>(); 
  @ViewChild('fileInput') fileInput!: ElementRef;

  imageUrl: string | null = null;
  isUploading = false;

  constructor() {}

  
  openFileSelector(): void {
    this.fileInput.nativeElement.click();
  }

  
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      
      if (!file.type.startsWith('image/')) {
        alert('Por favor selecciona solo archivos de imagen');
        return;
      }

      
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imageUrl = e.target.result;
      };
      reader.readAsDataURL(file);
      
      
      this.imageUploaded.emit(file);
    }
  }

  
  changeImage(): void {
    this.openFileSelector();
  }

  
  removeImage(): void {
    this.imageUrl = null;
    this.imageUploaded.emit(null!); 
    
    this.fileInput.nativeElement.value = '';
  }
} 