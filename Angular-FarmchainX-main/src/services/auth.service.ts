import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { User, UserRole } from '../models/user.model';
import { DataService } from './data.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private router = inject(Router);
  private dataService = inject(DataService);
  
  private users = signal<User[]>([]);
  currentUser = signal<User | null>(null);
  
  isLoggedIn = computed(() => !!this.currentUser());
  currentRole = computed(() => this.currentUser()?.role);

  constructor() {
    // Add a default admin user
    const adminUser: User = { 
      id: 'admin0', 
      username: 'admin', 
      email: 'admin@farmchainx.com', 
      passwordHash: 'admin123', // In a real app, hash this
      role: 'Admin' 
    };
    this.users.set([adminUser]);
  }

  signUp(newUser: Omit<User, 'id' | 'passwordHash'> & { password: string }): boolean {
    const existingUser = this.users().find(u => u.email === newUser.email);
    if (existingUser) {
      alert('User with this email already exists.');
      return false;
    }
    const user: User = {
      id: `${newUser.role.toLowerCase()}${this.users().length}`,
      username: newUser.username,
      email: newUser.email,
      passwordHash: newUser.password, // Store hashed password
      role: newUser.role,
    };
    this.users.update(users => [...users, user]);
    return true;
  }

  signIn(email: string, password: string):boolean {
    const user = this.users().find(u => u.email === email && u.passwordHash === password);
    if (user) {
      if (user.isBlocked) {
        alert('Your account has been blocked by an administrator.');
        return false;
      }
      this.currentUser.set(user);
      this.navigateToDashboard(user.role);
      return true;
    }
    alert('Invalid credentials');
    return false;
  }

  signOut() {
    this.currentUser.set(null);
    this.router.navigate(['/']);
  }

  navigateToDashboard(role: UserRole) {
    switch (role) {
      case 'Admin': this.router.navigate(['/admin']); break;
      case 'Farmer': this.router.navigate(['/farmer']); break;
      case 'Distributor': this.router.navigate(['/distributor']); break;
      case 'Consumer': this.router.navigate(['/consumer']); break;
      default: this.router.navigate(['/']); break;
    }
  }

  // Admin functions
  getAllUsers() {
    return this.users;
  }
  
  toggleUserBlock(userId: string) {
    this.users.update(users => users.map(u => 
        u.id === userId ? { ...u, isBlocked: !u.isBlocked } : u
    ));
  }

  removeUser(userId: string) {
    this.users.update(users => users.filter(u => u.id !== userId));
    this.dataService.cleanupDataForUser(userId);
  }
}
