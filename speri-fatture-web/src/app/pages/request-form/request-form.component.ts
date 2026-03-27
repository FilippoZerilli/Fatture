import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ApiService, InvoiceRequest } from '../../core/api.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-request-form',
  templateUrl: './request-form.component.html',
  styleUrls: ['./request-form.component.scss'],
})
export class RequestFormComponent implements OnInit {
  id?: string;
  model?: InvoiceRequest;
  loading = false;
  message?: string;
  error?: string;
  selectedFile?: File;

  form = this.fb.group({
    rifCommessa: [''],
    titolo: [''],
    rcPmRichiedente: [''],
    data: [''],

    clienteRagioneSociale: ['', Validators.required],
    clientePiva: [''],
    clienteCf: [''],
    clientePec: [''],
    clienteCodiceUnivocoSdi: [''],

    descrizione: ['', Validators.required],
    imponibile: [null as any, Validators.required],
  });

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private route: ActivatedRoute,
    public router: Router
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = id;
      this.load();
    }
  }

  private load() {
    this.loading = true;
    this.api.getRequest(this.id!).subscribe({
      next: (r) => {
        this.model = r;
        this.form.patchValue(r as any);
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  save() {
    this.message = undefined;
    this.error = undefined;
    if (this.form.invalid) return;

    const payload = this.form.value as any;

    this.loading = true;

    const req$ = this.id
      ? this.api.updateDraft(this.id, payload)
      : this.api.createDraft(payload);

    req$.subscribe({
      next: (r) => {
        this.loading = false;
        this.message = 'Salvato';
        if (!this.id) {
          this.router.navigate(['/requests', r.id]);
        } else {
          this.model = r;
        }
      },
      error: (e) => {
        this.loading = false;
        this.error = e?.error?.message ?? 'Errore salvataggio';
      },
    });
  }

  onFileChange(ev: any) {
    const f: File | undefined = ev?.target?.files?.[0];
    this.selectedFile = f;
  }

  uploadOda() {
    this.message = undefined;
    this.error = undefined;
    if (!this.id) {
      this.error = 'Salva prima la richiesta (serve un ID) prima di caricare ODA';
      return;
    }
    if (!this.selectedFile) {
      this.error = 'Seleziona un file ODA';
      return;
    }

    this.loading = true;
    this.api.uploadOda(this.id, this.selectedFile).subscribe({
      next: () => {
        this.loading = false;
        this.message = 'ODA caricato';
      },
      error: (e) => {
        this.loading = false;
        this.error = e?.error?.message ?? 'Errore upload';
      },
    });
  }

  submit() {
    this.message = undefined;
    this.error = undefined;
    if (!this.id) return;

    this.loading = true;
    this.api.submit(this.id).subscribe({
      next: (r) => {
        this.loading = false;
        this.model = r;
        this.message = 'Inviata';
      },
      error: (e) => {
        this.loading = false;
        this.error = e?.error?.message ?? 'Errore invio';
      },
    });
  }

  pdf() {
  if (!this.id) return;

  this.loading = true;
  this.api.downloadPdf(this.id).subscribe({
    next: (blob) => {
      this.loading = false;
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
      // opzionale: cleanup dopo un po'
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    },
    error: (e) => {
      this.loading = false;
      this.error = e?.error?.message ?? 'Errore PDF';
    },
  });
}
}