import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { HomeComponent } from './pages/home/home.component';
import { SigninComponent } from './pages/auth/signin/signin.component';
import { SignupComponent } from './pages/auth/signup/signup.component';
import { AdminLayoutComponent } from './pages/admin/admin-layout.component';
import { AdminDashboardComponent } from './pages/admin/dashboard/admin-dashboard.component';
import { AdminUsersComponent } from './pages/admin/users/admin-users.component';
import { AdminTracesComponent } from './pages/admin/traces/admin-traces.component';
import { AddAdminComponent } from './pages/admin/add-admin/add-admin.component';
import { FarmerLayoutComponent } from './pages/farmer/farmer-layout.component';
import { FarmerDashboardComponent } from './pages/farmer/dashboard/farmer-dashboard.component';
import { FarmerProfileComponent } from './pages/farmer/profile/farmer-profile.component';
import { FarmerCropsComponent } from './pages/farmer/crops/farmer-crops.component';
import { FarmerBatchesComponent } from './pages/farmer/batches/farmer-batches.component';
import { FarmerTraceComponent } from './pages/farmer/trace/farmer-trace.component';
import { DistributorLayoutComponent } from './pages/distributor/distributor-layout.component';
import { DistributorDashboardComponent } from './pages/distributor/dashboard/distributor-dashboard.component';
import { DistributorProfileComponent } from './pages/distributor/profile/distributor-profile.component';
import { DistributorTraceabilityComponent } from './pages/distributor/traceability/distributor-traceability.component';
import { ConsumerLayoutComponent } from './pages/consumer/consumer-layout.component';
import { ConsumerDashboardComponent } from './pages/consumer/dashboard/consumer-dashboard.component';
import { ConsumerProfileComponent } from './pages/consumer/profile/consumer-profile.component';
import { ConsumerTrackComponent } from './pages/consumer/track/consumer-track.component';
import { CartComponent } from './pages/consumer/cart/cart.component';
import { OrdersComponent } from './pages/consumer/orders/orders.component';

export const APP_ROUTES: Routes = [
  { path: '', component: HomeComponent, pathMatch: 'full' },
  { path: 'signup', component: SignupComponent },
  { path: 'signin', component: SigninComponent },
  
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    data: { roles: ['Admin'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'users', component: AdminUsersComponent },
      { path: 'traces', component: AdminTracesComponent },
      { path: 'add-admin', component: AddAdminComponent },
    ],
  },
  {
    path: 'farmer',
    component: FarmerLayoutComponent,
    canActivate: [authGuard],
    data: { roles: ['Farmer'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: FarmerDashboardComponent },
      { path: 'profile', component: FarmerProfileComponent },
      { path: 'crops', component: FarmerCropsComponent },
      { path: 'batches', component: FarmerBatchesComponent },
      { path: 'traceability', component: FarmerTraceComponent },
    ],
  },
  {
    path: 'distributor',
    component: DistributorLayoutComponent,
    canActivate: [authGuard],
    data: { roles: ['Distributor'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DistributorDashboardComponent },
      { path: 'profile', component: DistributorProfileComponent },
      { path: 'traceability', component: DistributorTraceabilityComponent },
    ],
  },
  {
    path: 'consumer',
    component: ConsumerLayoutComponent,
    canActivate: [authGuard],
    data: { roles: ['Consumer'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: ConsumerDashboardComponent },
      { path: 'profile', component: ConsumerProfileComponent },
      { path: 'track', component: ConsumerTrackComponent },
      { path: 'cart', component: CartComponent },
      { path: 'orders', component: OrdersComponent },
    ],
  },

  { path: '**', redirectTo: '' }
];
