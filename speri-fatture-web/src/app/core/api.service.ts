import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export type RequestStatus = 'BOZZA' | 'INVIATA' | 'APPROVATA' | 'FATTURATA' | 'RESPINTA';

export interface InvoiceRequest {
  id: string;
  progressivo: number;
  status: RequestStatus;
  rifCommessa?: string;
  titolo?: string;
  rcPmRichiedente?: string;
  data?: string;

  clienteRagioneSociale?: string;
  clientePiva?: string;
  clienteCf?: string;
  clientePec?: string;
  clienteCodiceUnivocoSdi?: string;

  descrizione?: string;
  imponibile?: number;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  downloadPdf(id: string) {
    return this.http.get(`${this.base}/requests/${id}/pdf`, {
      responseType: 'blob',
    });
  }

  listRequests() {
    return this.http.get<InvoiceRequest[]>(`${this.base}/requests`);
  }

  getRequest(id: string) {
    return this.http.get<InvoiceRequest>(`${this.base}/requests/${id}`);
  }

  createDraft(payload: Partial<InvoiceRequest>) {
    return this.http.post<InvoiceRequest>(`${this.base}/requests`, payload);
  }

  updateDraft(id: string, payload: Partial<InvoiceRequest>) {
    return this.http.patch<InvoiceRequest>(`${this.base}/requests/${id}`, payload);
  }

  submit(id: string) {
    return this.http.post<InvoiceRequest>(`${this.base}/requests/${id}/submit`, {});
  }

  approve(id: string) {
    return this.http.post<InvoiceRequest>(`${this.base}/requests/${id}/approve`, {});
  }

  uploadOda(requestId: string, file: File) {
    const form = new FormData();
    form.append('file', file);
    return this.http.post(`${this.base}/requests/${requestId}/attachments`, form);
  }
   

  pdfUrl(id: string) {
    return `${this.base}/requests/${id}/pdf`;
  }
}