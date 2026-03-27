import { Component, OnInit } from '@angular/core';
import { ApiService, InvoiceRequest } from '../../core/api.service';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-requests-list',
  templateUrl: './requests-list.component.html',
})
export class RequestsListComponent implements OnInit {
  items: InvoiceRequest[] = [];
  loading = false;

  constructor(private api: ApiService, private router: Router, private auth: AuthService) {}

  ngOnInit() {
    this.refresh();
  }

  refresh() {
    this.loading = true;
    this.api.listRequests().subscribe({
      next: (r) => {
        this.items = r;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  open(id: string) {
    this.router.navigate(['/requests', id]);
  }

  createNew() {
    this.router.navigate(['/requests/new']);
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}