import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  protected baseUrl = environment.apiUrl.replace(/\/+$/, ''); // Remove barra final se houver

  constructor(protected http: HttpClient) {}

  protected getHeaders(isFormData: boolean = false): HttpHeaders {
    if (isFormData) {
      return new HttpHeaders();
    }
    return new HttpHeaders({ 'Content-Type': 'application/json' });
  }

  private buildUrl(endpoint: string): string {
    const cleanEndpoint = endpoint.replace(/^\/+/, ''); // Remove barra inicial se houver
    return `${this.baseUrl}/${cleanEndpoint}`;
  }

  get<T>(endpoint: string): Observable<T> {
    return this.http.get<T>(this.buildUrl(endpoint), { headers: this.getHeaders() });
  }

  getById<T>(endpoint: string, id: number | string): Observable<T> {
    return this.http.get<T>(this.buildUrl(`${endpoint}/${id}`), { headers: this.getHeaders() });
  }

  post<T>(endpoint: string, data: any): Observable<T> {
    const isFormData = data instanceof FormData;
    return this.http.post<T>(this.buildUrl(endpoint), data, { headers: this.getHeaders(isFormData) });
  }

  put<T>(endpoint: string, id: number | string, data: any): Observable<T> {
    const isFormData = data instanceof FormData;
    return this.http.put<T>(this.buildUrl(`${endpoint}/${id}`), data, { headers: this.getHeaders(isFormData) });
  }

  patch<T>(endpoint: string, id: number | string, data: any): Observable<T> {
    const isFormData = data instanceof FormData;
    return this.http.patch<T>(this.buildUrl(`${endpoint}/${id}`), data, { headers: this.getHeaders(isFormData) });
  }

  delete<T>(endpoint: string, id: number | string): Observable<T> {
    return this.http.delete<T>(this.buildUrl(`${endpoint}/${id}`), { headers: this.getHeaders() });
  }

  deleteWithUrl<T>(fullUrl: string): Observable<T> {
    return this.http.delete<T>(this.buildUrl(fullUrl));
  }
}