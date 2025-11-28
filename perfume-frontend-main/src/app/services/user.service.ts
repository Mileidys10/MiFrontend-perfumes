import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('authToken');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  requestUpdateEmail(newEmail: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/api/user/request-update-email?newEmail=${encodeURIComponent(newEmail)}`,
      {},
      { headers: this.getHeaders() }
    );
  }

  confirmUpdateEmail(code: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/api/user/confirm-update-email?code=${code}`,
      {},
      { headers: this.getHeaders() }
    );
  }
}
