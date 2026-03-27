import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { RequestsListComponent } from './pages/requests-list/requests-list.component';
import { RequestFormComponent } from './pages/request-form/request-form.component';
import { AuthGuard } from './core/auth.guard';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', pathMatch: 'full', redirectTo: 'requests' },

  { path: 'requests', canActivate: [AuthGuard], component: RequestsListComponent },
  { path: 'requests/new', canActivate: [AuthGuard], component: RequestFormComponent },
  { path: 'requests/:id', canActivate: [AuthGuard], component: RequestFormComponent },

  { path: '**', redirectTo: 'requests' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}