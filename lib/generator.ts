import type { GeneratedComponent, DesignSystem } from './designSystemTypes';
import designSystemJson from './designSystem.json';

const ds = designSystemJson as DesignSystem;

/**
 * Component Generator Engine
 * 
 * Uses template-based generation with smart pattern matching to produce
 * Angular components that strictly adhere to the design system.
 * 
 * In a production environment, this would call an LLM API with carefully
 * crafted prompts. Here we simulate the generation pipeline with intelligent
 * template composition.
 */

interface ComponentPattern {
  keywords: string[];
  generate: (prompt: string, componentName: string) => GeneratedComponent;
}

function toClassName(name: string): string {
  return name.replace(/[^a-zA-Z0-9]/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('') + 'Component';
}

function toSelector(name: string): string {
  return 'app-' + name.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase().replace(/-+/g, '-').replace(/^-|-$/g, '');
}

function extractComponentName(prompt: string): string {
  const words = prompt.toLowerCase()
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .split(' ')
    .filter(w => !['a', 'an', 'the', 'with', 'and', 'or', 'create', 'build', 'make', 'generate', 'design'].includes(w))
    .slice(0, 3);
  return words.join('-') || 'custom-component';
}

// Pattern: Login / Auth Card
const loginCardPattern: ComponentPattern = {
  keywords: ['login', 'sign in', 'signin', 'auth', 'authentication'],
  generate: (prompt, name) => {
    const hasGlass = /glass|glassmorphism|frosted|blur/i.test(prompt);
    const hasDark = /dark/i.test(prompt);

    const bgClass = hasDark ? 'bg-neutral-900' : 'bg-neutral-50';
    const cardBg = hasGlass
      ? 'background: rgba(255, 255, 255, 0.15); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.2);'
      : `background: ${ds.tokens.colors.surface}; border: 1px solid ${ds.tokens.colors['neutral-200']};`;

    return {
      name,
      selector: toSelector(name),
      typescript: `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: '${toSelector(name)}',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './${name}.component.html',
  styleUrls: ['./${name}.component.scss']
})
export class ${toClassName(name)} {
  email = '';
  password = '';
  isLoading = false;
  showPassword = false;
  errorMessage = '';

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  async onSubmit(): Promise<void> {
    if (!this.email || !this.password) {
      this.errorMessage = 'Please fill in all fields';
      return;
    }
    this.isLoading = true;
    this.errorMessage = '';
    try {
      // API call would go here
      await new Promise(resolve => setTimeout(resolve, 1500));
      console.log('Login successful');
    } catch {
      this.errorMessage = 'Login failed. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }
}`,
      template: `<div class="login-container ${bgClass}">
  <div class="login-card">
    <div class="card-header">
      <div class="logo-wrapper">
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="${ds.tokens.colors.primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z"/>
          <path d="M2 17l10 5 10-5"/>
          <path d="M2 12l10 5 10-5"/>
        </svg>
      </div>
      <h1 class="card-title">Welcome back</h1>
      <p class="card-subtitle">Sign in to your account to continue</p>
    </div>

    <form (ngSubmit)="onSubmit()" class="login-form">
      <div *ngIf="errorMessage" class="error-alert" role="alert">
        <span>{{ errorMessage }}</span>
      </div>

      <div class="form-group">
        <label for="email" class="form-label">Email address</label>
        <input
          id="email"
          type="email"
          [(ngModel)]="email"
          name="email"
          placeholder="you{'@'}example.com"
          class="form-input"
          required
          aria-label="Email address"
        />
      </div>

      <div class="form-group">
        <label for="password" class="form-label">Password</label>
        <div class="password-wrapper">
          <input
            id="password"
            [type]="showPassword ? 'text' : 'password'"
            [(ngModel)]="password"
            name="password"
            placeholder="Enter your password"
            class="form-input"
            required
            aria-label="Password"
          />
          <button type="button" (click)="togglePassword()" class="toggle-password" aria-label="Toggle password visibility">
            {{ showPassword ? 'Hide' : 'Show' }}
          </button>
        </div>
      </div>

      <div class="form-options">
        <label class="remember-me">
          <input type="checkbox" class="checkbox" />
          <span>Remember me</span>
        </label>
        <a href="#" class="forgot-link">Forgot password?</a>
      </div>

      <button type="submit" class="submit-btn" [disabled]="isLoading">
        <span *ngIf="isLoading" class="spinner"></span>
        {{ isLoading ? 'Signing in...' : 'Sign in' }}
      </button>
    </form>

    <div class="card-footer">
      <p>Don't have an account? <a href="#" class="signup-link">Sign up</a></p>
    </div>
  </div>
</div>`,
      styles: `:host {
  display: block;
  font-family: ${ds.tokens.typography['font-family']};
}

.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: ${ds.tokens.spacing.lg};
}

.login-card {
  ${cardBg}
  border-radius: ${ds.tokens.borders['border-radius-lg']};
  box-shadow: ${ds.tokens.shadows['shadow-xl']};
  padding: ${ds.tokens.spacing['2xl']};
  width: 100%;
  max-width: 420px;
}

.card-header {
  text-align: center;
  margin-bottom: ${ds.tokens.spacing.lg};
}

.logo-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: ${ds.tokens.borders['border-radius-lg']};
  background: ${ds.tokens.colors.primary}15;
  margin-bottom: ${ds.tokens.spacing.md};
}

.card-title {
  font-size: ${ds.tokens.typography['font-size-2xl']};
  font-weight: ${ds.tokens.typography['font-weight-bold']};
  color: ${ds.tokens.colors['neutral-900']};
  margin: 0 0 ${ds.tokens.spacing.xs};
}

.card-subtitle {
  font-size: ${ds.tokens.typography['font-size-sm']};
  color: ${ds.tokens.colors['neutral-500']};
  margin: 0;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: ${ds.tokens.spacing.md};
}

.error-alert {
  padding: ${ds.tokens.spacing.sm} ${ds.tokens.spacing.md};
  background: ${ds.tokens.colors.error}10;
  border: 1px solid ${ds.tokens.colors.error}30;
  border-radius: ${ds.tokens.borders['border-radius-md']};
  color: ${ds.tokens.colors.error};
  font-size: ${ds.tokens.typography['font-size-sm']};
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: ${ds.tokens.spacing.xs};
}

.form-label {
  font-size: ${ds.tokens.typography['font-size-sm']};
  font-weight: ${ds.tokens.typography['font-weight-medium']};
  color: ${ds.tokens.colors['neutral-700']};
}

.form-input {
  padding: ${ds.tokens.spacing.sm} ${ds.tokens.spacing.md};
  border: ${ds.tokens.borders['border-width']} solid ${ds.tokens.borders['border-color']};
  border-radius: ${ds.tokens.borders['border-radius-md']};
  font-size: ${ds.tokens.typography['font-size-sm']};
  font-family: inherit;
  color: ${ds.tokens.colors['neutral-900']};
  background: ${ds.tokens.colors.white};
  transition: border-color ${ds.tokens.effects['transition-fast']},
              box-shadow ${ds.tokens.effects['transition-fast']};
  outline: none;
  width: 100%;
  box-sizing: border-box;
}

.form-input:focus {
  border-color: ${ds.tokens.colors.primary};
  box-shadow: 0 0 0 3px ${ds.tokens.colors.primary}20;
}

.form-input::placeholder {
  color: ${ds.tokens.colors['neutral-400']};
}

.password-wrapper {
  position: relative;
}

.password-wrapper .form-input {
  padding-right: 60px;
}

.toggle-password {
  position: absolute;
  right: ${ds.tokens.spacing.sm};
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: ${ds.tokens.colors.primary};
  font-size: ${ds.tokens.typography['font-size-xs']};
  font-weight: ${ds.tokens.typography['font-weight-medium']};
  cursor: pointer;
  padding: 2px 6px;
}

.form-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: ${ds.tokens.spacing.xs};
  font-size: ${ds.tokens.typography['font-size-sm']};
  color: ${ds.tokens.colors['neutral-600']};
  cursor: pointer;
}

.checkbox {
  accent-color: ${ds.tokens.colors.primary};
}

.forgot-link {
  font-size: ${ds.tokens.typography['font-size-sm']};
  color: ${ds.tokens.colors.primary};
  text-decoration: none;
  font-weight: ${ds.tokens.typography['font-weight-medium']};
}

.forgot-link:hover {
  color: ${ds.tokens.colors['primary-dark']};
}

.submit-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${ds.tokens.spacing.sm};
  padding: 10px ${ds.tokens.spacing.md};
  background: ${ds.tokens.colors.primary};
  color: ${ds.tokens.colors.white};
  border: none;
  border-radius: ${ds.tokens.borders['border-radius-md']};
  font-size: ${ds.tokens.typography['font-size-sm']};
  font-weight: ${ds.tokens.typography['font-weight-semibold']};
  font-family: inherit;
  cursor: pointer;
  transition: background ${ds.tokens.effects['transition-fast']};
  width: 100%;
}

.submit-btn:hover:not(:disabled) {
  background: ${ds.tokens.colors['primary-dark']};
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: ${ds.tokens.colors.white};
  border-radius: ${ds.tokens.borders['border-radius-full']};
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.card-footer {
  text-align: center;
  margin-top: ${ds.tokens.spacing.lg};
  font-size: ${ds.tokens.typography['font-size-sm']};
  color: ${ds.tokens.colors['neutral-500']};
}

.signup-link {
  color: ${ds.tokens.colors.primary};
  text-decoration: none;
  font-weight: ${ds.tokens.typography['font-weight-medium']};
}

.signup-link:hover {
  color: ${ds.tokens.colors['primary-dark']};
}`
    };
  }
};

// Pattern: Dashboard / Stats Card
const dashboardPattern: ComponentPattern = {
  keywords: ['dashboard', 'stats', 'analytics', 'metrics', 'overview', 'statistics'],
  generate: (_prompt, name) => ({
    name,
    selector: toSelector(name),
    typescript: `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface StatCard {
  title: string;
  value: string;
  change: number;
  icon: string;
  color: string;
}

@Component({
  selector: '${toSelector(name)}',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './${name}.component.html',
  styleUrls: ['./${name}.component.scss']
})
export class ${toClassName(name)} {
  stats: StatCard[] = [
    { title: 'Total Revenue', value: '$45,231', change: 12.5, icon: '💰', color: 'primary' },
    { title: 'Active Users', value: '2,338', change: -3.2, icon: '👥', color: 'accent' },
    { title: 'Conversion Rate', value: '12.8%', change: 8.1, icon: '📈', color: 'success' },
    { title: 'Avg. Session', value: '4m 32s', change: 2.4, icon: '⏱️', color: 'secondary' }
  ];

  getChangeClass(change: number): string {
    return change >= 0 ? 'positive' : 'negative';
  }

  getChangePrefix(change: number): string {
    return change >= 0 ? '+' : '';
  }
}`,
    template: `<div class="dashboard-container">
  <div class="dashboard-header">
    <h1 class="dashboard-title">Dashboard Overview</h1>
    <p class="dashboard-subtitle">Track your key metrics and performance indicators</p>
  </div>

  <div class="stats-grid">
    <div *ngFor="let stat of stats" class="stat-card" [ngClass]="'stat-' + stat.color">
      <div class="stat-header">
        <span class="stat-icon">{{ stat.icon }}</span>
        <span class="stat-change" [ngClass]="getChangeClass(stat.change)">
          {{ getChangePrefix(stat.change) }}{{ stat.change }}%
        </span>
      </div>
      <div class="stat-value">{{ stat.value }}</div>
      <div class="stat-title">{{ stat.title }}</div>
    </div>
  </div>

  <div class="chart-section">
    <div class="chart-card">
      <h2 class="chart-title">Revenue Over Time</h2>
      <div class="chart-placeholder">
        <div class="bar-chart">
          <div class="bar" style="height: 60%"><span class="bar-label">Mon</span></div>
          <div class="bar" style="height: 80%"><span class="bar-label">Tue</span></div>
          <div class="bar" style="height: 45%"><span class="bar-label">Wed</span></div>
          <div class="bar" style="height: 90%"><span class="bar-label">Thu</span></div>
          <div class="bar" style="height: 70%"><span class="bar-label">Fri</span></div>
          <div class="bar" style="height: 55%"><span class="bar-label">Sat</span></div>
          <div class="bar" style="height: 35%"><span class="bar-label">Sun</span></div>
        </div>
      </div>
    </div>
  </div>
</div>`,
    styles: `:host {
  display: block;
  font-family: ${ds.tokens.typography['font-family']};
}

.dashboard-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: ${ds.tokens.spacing['2xl']};
}

.dashboard-header {
  margin-bottom: ${ds.tokens.spacing.xl};
}

.dashboard-title {
  font-size: ${ds.tokens.typography['font-size-3xl']};
  font-weight: ${ds.tokens.typography['font-weight-bold']};
  color: ${ds.tokens.colors['neutral-900']};
  margin: 0 0 ${ds.tokens.spacing.xs};
}

.dashboard-subtitle {
  font-size: ${ds.tokens.typography['font-size-base']};
  color: ${ds.tokens.colors['neutral-500']};
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: ${ds.tokens.spacing.lg};
  margin-bottom: ${ds.tokens.spacing.xl};
}

.stat-card {
  background: ${ds.tokens.colors.surface};
  border: 1px solid ${ds.tokens.colors['neutral-200']};
  border-radius: ${ds.tokens.borders['border-radius-lg']};
  padding: ${ds.tokens.spacing.lg};
  transition: box-shadow ${ds.tokens.effects['transition-fast']};
}

.stat-card:hover {
  box-shadow: ${ds.tokens.shadows['shadow-lg']};
}

.stat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${ds.tokens.spacing.md};
}

.stat-icon {
  font-size: 1.5rem;
}

.stat-change {
  font-size: ${ds.tokens.typography['font-size-sm']};
  font-weight: ${ds.tokens.typography['font-weight-medium']};
  padding: 2px 8px;
  border-radius: ${ds.tokens.borders['border-radius-full']};
}

.stat-change.positive {
  color: ${ds.tokens.colors.success};
  background: ${ds.tokens.colors.success}15;
}

.stat-change.negative {
  color: ${ds.tokens.colors.error};
  background: ${ds.tokens.colors.error}15;
}

.stat-value {
  font-size: ${ds.tokens.typography['font-size-2xl']};
  font-weight: ${ds.tokens.typography['font-weight-bold']};
  color: ${ds.tokens.colors['neutral-900']};
  margin-bottom: ${ds.tokens.spacing.xs};
}

.stat-title {
  font-size: ${ds.tokens.typography['font-size-sm']};
  color: ${ds.tokens.colors['neutral-500']};
}

.stat-primary { border-top: 3px solid ${ds.tokens.colors.primary}; }
.stat-accent { border-top: 3px solid ${ds.tokens.colors.accent}; }
.stat-success { border-top: 3px solid ${ds.tokens.colors.success}; }
.stat-secondary { border-top: 3px solid ${ds.tokens.colors.secondary}; }

.chart-section { margin-top: ${ds.tokens.spacing.lg}; }

.chart-card {
  background: ${ds.tokens.colors.surface};
  border: 1px solid ${ds.tokens.colors['neutral-200']};
  border-radius: ${ds.tokens.borders['border-radius-lg']};
  padding: ${ds.tokens.spacing.lg};
}

.chart-title {
  font-size: ${ds.tokens.typography['font-size-lg']};
  font-weight: ${ds.tokens.typography['font-weight-semibold']};
  color: ${ds.tokens.colors['neutral-900']};
  margin: 0 0 ${ds.tokens.spacing.lg};
}

.bar-chart {
  display: flex;
  align-items: flex-end;
  gap: ${ds.tokens.spacing.md};
  height: 200px;
  padding: ${ds.tokens.spacing.md} 0;
}

.bar {
  flex: 1;
  background: linear-gradient(to top, ${ds.tokens.colors.primary}, ${ds.tokens.colors['primary-light']});
  border-radius: ${ds.tokens.borders['border-radius-sm']} ${ds.tokens.borders['border-radius-sm']} 0 0;
  position: relative;
  transition: opacity ${ds.tokens.effects['transition-fast']};
  min-width: 30px;
}

.bar:hover { opacity: 0.8; }

.bar-label {
  position: absolute;
  bottom: -24px;
  left: 50%;
  transform: translateX(-50%);
  font-size: ${ds.tokens.typography['font-size-xs']};
  color: ${ds.tokens.colors['neutral-500']};
}`
  })
};

// Pattern: Profile Card
const profilePattern: ComponentPattern = {
  keywords: ['profile', 'user card', 'avatar', 'user profile', 'account'],
  generate: (_prompt, name) => ({
    name,
    selector: toSelector(name),
    typescript: `import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: '${toSelector(name)}',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './${name}.component.html',
  styleUrls: ['./${name}.component.scss']
})
export class ${toClassName(name)} {
  @Input() userName = 'Sarah Johnson';
  @Input() userRole = 'Senior Product Designer';
  @Input() userBio = 'Passionate about creating beautiful and intuitive user experiences. 8+ years of experience in product design.';
  @Input() userAvatar = '';
  @Input() stats = [
    { label: 'Projects', value: '142' },
    { label: 'Followers', value: '8.2K' },
    { label: 'Following', value: '312' }
  ];

  isFollowing = false;

  toggleFollow(): void {
    this.isFollowing = !this.isFollowing;
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }
}`,
    template: `<div class="profile-card">
  <div class="profile-cover"></div>
  <div class="profile-content">
    <div class="avatar-wrapper">
      <div class="avatar" *ngIf="!userAvatar">{{ getInitials(userName) }}</div>
      <img *ngIf="userAvatar" [src]="userAvatar" [alt]="userName + ' avatar'" class="avatar-img" />
      <div class="status-indicator"></div>
    </div>
    <h2 class="user-name">{{ userName }}</h2>
    <p class="user-role">{{ userRole }}</p>
    <p class="user-bio">{{ userBio }}</p>

    <div class="stats-row">
      <div *ngFor="let stat of stats" class="stat-item">
        <span class="stat-value">{{ stat.value }}</span>
        <span class="stat-label">{{ stat.label }}</span>
      </div>
    </div>

    <div class="actions">
      <button class="btn-primary" (click)="toggleFollow()" [ngClass]="{ 'following': isFollowing }">
        {{ isFollowing ? 'Following' : 'Follow' }}
      </button>
      <button class="btn-secondary">Message</button>
    </div>
  </div>
</div>`,
    styles: `:host {
  display: block;
  font-family: ${ds.tokens.typography['font-family']};
}

.profile-card {
  background: ${ds.tokens.colors.surface};
  border: 1px solid ${ds.tokens.colors['neutral-200']};
  border-radius: ${ds.tokens.borders['border-radius-xl']};
  overflow: hidden;
  max-width: 380px;
  box-shadow: ${ds.tokens.shadows['shadow-lg']};
}

.profile-cover {
  height: 120px;
  background: linear-gradient(135deg, ${ds.tokens.colors.primary}, ${ds.tokens.colors.secondary});
}

.profile-content {
  padding: 0 ${ds.tokens.spacing.lg} ${ds.tokens.spacing.lg};
  text-align: center;
}

.avatar-wrapper {
  position: relative;
  display: inline-block;
  margin-top: -48px;
}

.avatar {
  width: 96px;
  height: 96px;
  border-radius: ${ds.tokens.borders['border-radius-full']};
  background: ${ds.tokens.colors.primary};
  color: ${ds.tokens.colors.white};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${ds.tokens.typography['font-size-2xl']};
  font-weight: ${ds.tokens.typography['font-weight-bold']};
  border: 4px solid ${ds.tokens.colors.white};
}

.avatar-img {
  width: 96px;
  height: 96px;
  border-radius: ${ds.tokens.borders['border-radius-full']};
  object-fit: cover;
  border: 4px solid ${ds.tokens.colors.white};
}

.status-indicator {
  position: absolute;
  bottom: 4px;
  right: 4px;
  width: 16px;
  height: 16px;
  background: ${ds.tokens.colors.success};
  border-radius: ${ds.tokens.borders['border-radius-full']};
  border: 3px solid ${ds.tokens.colors.white};
}

.user-name {
  font-size: ${ds.tokens.typography['font-size-xl']};
  font-weight: ${ds.tokens.typography['font-weight-bold']};
  color: ${ds.tokens.colors['neutral-900']};
  margin: ${ds.tokens.spacing.md} 0 ${ds.tokens.spacing.xs};
}

.user-role {
  font-size: ${ds.tokens.typography['font-size-sm']};
  color: ${ds.tokens.colors.primary};
  font-weight: ${ds.tokens.typography['font-weight-medium']};
  margin: 0 0 ${ds.tokens.spacing.sm};
}

.user-bio {
  font-size: ${ds.tokens.typography['font-size-sm']};
  color: ${ds.tokens.colors['neutral-500']};
  line-height: ${ds.tokens.typography['line-height-relaxed']};
  margin: 0 0 ${ds.tokens.spacing.lg};
}

.stats-row {
  display: flex;
  justify-content: center;
  gap: ${ds.tokens.spacing.xl};
  padding: ${ds.tokens.spacing.md} 0;
  border-top: 1px solid ${ds.tokens.colors['neutral-200']};
  border-bottom: 1px solid ${ds.tokens.colors['neutral-200']};
  margin-bottom: ${ds.tokens.spacing.lg};
}

.stat-item { text-align: center; }

.stat-value {
  display: block;
  font-size: ${ds.tokens.typography['font-size-lg']};
  font-weight: ${ds.tokens.typography['font-weight-bold']};
  color: ${ds.tokens.colors['neutral-900']};
}

.stat-label {
  font-size: ${ds.tokens.typography['font-size-xs']};
  color: ${ds.tokens.colors['neutral-500']};
}

.actions {
  display: flex;
  gap: ${ds.tokens.spacing.sm};
}

.btn-primary {
  flex: 1;
  padding: ${ds.tokens.spacing.sm} ${ds.tokens.spacing.md};
  background: ${ds.tokens.colors.primary};
  color: ${ds.tokens.colors.white};
  border: none;
  border-radius: ${ds.tokens.borders['border-radius-md']};
  font-size: ${ds.tokens.typography['font-size-sm']};
  font-weight: ${ds.tokens.typography['font-weight-semibold']};
  cursor: pointer;
  transition: background ${ds.tokens.effects['transition-fast']};
  font-family: inherit;
}

.btn-primary:hover { background: ${ds.tokens.colors['primary-dark']}; }
.btn-primary.following {
  background: ${ds.tokens.colors['neutral-100']};
  color: ${ds.tokens.colors['neutral-700']};
}

.btn-secondary {
  flex: 1;
  padding: ${ds.tokens.spacing.sm} ${ds.tokens.spacing.md};
  background: transparent;
  color: ${ds.tokens.colors['neutral-700']};
  border: 1px solid ${ds.tokens.colors['neutral-300']};
  border-radius: ${ds.tokens.borders['border-radius-md']};
  font-size: ${ds.tokens.typography['font-size-sm']};
  font-weight: ${ds.tokens.typography['font-weight-medium']};
  cursor: pointer;
  transition: background ${ds.tokens.effects['transition-fast']};
  font-family: inherit;
}

.btn-secondary:hover { background: ${ds.tokens.colors['neutral-50']}; }`
  })
};

// Pattern: Navigation / Navbar
const navPattern: ComponentPattern = {
  keywords: ['nav', 'navbar', 'navigation', 'header', 'menu', 'sidebar'],
  generate: (_prompt, name) => ({
    name,
    selector: toSelector(name),
    typescript: `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  active?: boolean;
}

@Component({
  selector: '${toSelector(name)}',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './${name}.component.html',
  styleUrls: ['./${name}.component.scss']
})
export class ${toClassName(name)} {
  navItems: NavItem[] = [
    { label: 'Dashboard', icon: '📊', route: '/dashboard', active: true },
    { label: 'Projects', icon: '📁', route: '/projects' },
    { label: 'Analytics', icon: '📈', route: '/analytics' },
    { label: 'Messages', icon: '💬', route: '/messages' },
    { label: 'Settings', icon: '⚙️', route: '/settings' }
  ];

  isMobileMenuOpen = false;

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  setActive(item: NavItem): void {
    this.navItems.forEach(n => n.active = false);
    item.active = true;
  }
}`,
    template: `<nav class="navbar" role="navigation" aria-label="Main navigation">
  <div class="nav-container">
    <div class="nav-brand">
      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="${ds.tokens.colors.primary}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/>
        <line x1="12" y1="22" x2="12" y2="15.5"/>
        <polyline points="22 8.5 12 15.5 2 8.5"/>
      </svg>
      <span class="brand-text">Architect</span>
    </div>

    <div class="nav-links" [ngClass]="{ 'mobile-open': isMobileMenuOpen }">
      <a *ngFor="let item of navItems"
         [href]="item.route"
         class="nav-link"
         [ngClass]="{ 'active': item.active }"
         (click)="setActive(item)"
         [attr.aria-current]="item.active ? 'page' : null">
        <span class="nav-icon">{{ item.icon }}</span>
        <span class="nav-label">{{ item.label }}</span>
      </a>
    </div>

    <div class="nav-actions">
      <button class="notification-btn" aria-label="Notifications">
        🔔
        <span class="notification-badge">3</span>
      </button>
      <div class="user-avatar" aria-label="User menu">JD</div>
    </div>

    <button class="mobile-toggle" (click)="toggleMobileMenu()" aria-label="Toggle menu">
      {{ isMobileMenuOpen ? '✕' : '☰' }}
    </button>
  </div>
</nav>`,
    styles: `:host {
  display: block;
  font-family: ${ds.tokens.typography['font-family']};
}

.navbar {
  background: ${ds.tokens.colors.surface};
  border-bottom: 1px solid ${ds.tokens.colors['neutral-200']};
  box-shadow: ${ds.tokens.shadows['shadow-sm']};
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  padding: 0 ${ds.tokens.spacing.lg};
  height: 64px;
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: ${ds.tokens.spacing.sm};
  margin-right: ${ds.tokens.spacing.xl};
}

.brand-text {
  font-size: ${ds.tokens.typography['font-size-lg']};
  font-weight: ${ds.tokens.typography['font-weight-bold']};
  color: ${ds.tokens.colors['neutral-900']};
}

.nav-links {
  display: flex;
  align-items: center;
  gap: ${ds.tokens.spacing.xs};
  flex: 1;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: ${ds.tokens.spacing.xs};
  padding: ${ds.tokens.spacing.sm} ${ds.tokens.spacing.md};
  border-radius: ${ds.tokens.borders['border-radius-md']};
  text-decoration: none;
  color: ${ds.tokens.colors['neutral-600']};
  font-size: ${ds.tokens.typography['font-size-sm']};
  font-weight: ${ds.tokens.typography['font-weight-medium']};
  transition: all ${ds.tokens.effects['transition-fast']};
}

.nav-link:hover {
  background: ${ds.tokens.colors['neutral-100']};
  color: ${ds.tokens.colors['neutral-900']};
}

.nav-link.active {
  background: ${ds.tokens.colors.primary}10;
  color: ${ds.tokens.colors.primary};
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: ${ds.tokens.spacing.md};
}

.notification-btn {
  position: relative;
  background: none;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  padding: ${ds.tokens.spacing.xs};
}

.notification-badge {
  position: absolute;
  top: -2px;
  right: -4px;
  background: ${ds.tokens.colors.error};
  color: ${ds.tokens.colors.white};
  font-size: 10px;
  font-weight: ${ds.tokens.typography['font-weight-bold']};
  width: 18px;
  height: 18px;
  border-radius: ${ds.tokens.borders['border-radius-full']};
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: ${ds.tokens.borders['border-radius-full']};
  background: ${ds.tokens.colors.primary};
  color: ${ds.tokens.colors.white};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${ds.tokens.typography['font-size-sm']};
  font-weight: ${ds.tokens.typography['font-weight-semibold']};
  cursor: pointer;
}

.mobile-toggle {
  display: none;
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
}

@media (max-width: 768px) {
  .nav-links { display: none; }
  .nav-links.mobile-open {
    display: flex;
    flex-direction: column;
    position: absolute;
    top: 64px;
    left: 0;
    right: 0;
    background: ${ds.tokens.colors.surface};
    padding: ${ds.tokens.spacing.md};
    border-bottom: 1px solid ${ds.tokens.colors['neutral-200']};
    box-shadow: ${ds.tokens.shadows['shadow-lg']};
  }
  .nav-actions { display: none; }
  .mobile-toggle { display: block; margin-left: auto; }
}`
  })
};

// Pattern: Pricing / Plan Card
const pricingPattern: ComponentPattern = {
  keywords: ['pricing', 'plan', 'subscription', 'tier', 'package'],
  generate: (_prompt, name) => ({
    name,
    selector: toSelector(name),
    typescript: `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface PricingPlan {
  name: string;
  price: number;
  period: string;
  description: string;
  features: string[];
  isPopular: boolean;
  ctaText: string;
}

@Component({
  selector: '${toSelector(name)}',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './${name}.component.html',
  styleUrls: ['./${name}.component.scss']
})
export class ${toClassName(name)} {
  plans: PricingPlan[] = [
    {
      name: 'Starter',
      price: 9,
      period: 'month',
      description: 'Perfect for individuals',
      features: ['5 Projects', '10GB Storage', 'Email Support', 'Basic Analytics'],
      isPopular: false,
      ctaText: 'Get Started'
    },
    {
      name: 'Professional',
      price: 29,
      period: 'month',
      description: 'Best for growing teams',
      features: ['Unlimited Projects', '100GB Storage', 'Priority Support', 'Advanced Analytics', 'Team Collaboration', 'Custom Integrations'],
      isPopular: true,
      ctaText: 'Start Free Trial'
    },
    {
      name: 'Enterprise',
      price: 99,
      period: 'month',
      description: 'For large organizations',
      features: ['Everything in Pro', 'Unlimited Storage', '24/7 Support', 'Custom Reports', 'SSO & SAML', 'SLA Guarantee', 'Dedicated Manager'],
      isPopular: false,
      ctaText: 'Contact Sales'
    }
  ];

  isAnnual = false;

  toggleBilling(): void {
    this.isAnnual = !this.isAnnual;
  }

  getPrice(plan: PricingPlan): number {
    return this.isAnnual ? Math.floor(plan.price * 0.8) : plan.price;
  }
}`,
    template: `<div class="pricing-container">
  <div class="pricing-header">
    <h1 class="pricing-title">Simple, Transparent Pricing</h1>
    <p class="pricing-subtitle">Choose the plan that fits your needs</p>
    <div class="billing-toggle">
      <span [ngClass]="{ 'active': !isAnnual }">Monthly</span>
      <button class="toggle-switch" (click)="toggleBilling()" [ngClass]="{ 'annual': isAnnual }" aria-label="Toggle annual billing">
        <span class="toggle-knob"></span>
      </button>
      <span [ngClass]="{ 'active': isAnnual }">Annual <span class="save-badge">Save 20%</span></span>
    </div>
  </div>

  <div class="plans-grid">
    <div *ngFor="let plan of plans" class="plan-card" [ngClass]="{ 'popular': plan.isPopular }">
      <div *ngIf="plan.isPopular" class="popular-badge">Most Popular</div>
      <h3 class="plan-name">{{ plan.name }}</h3>
      <p class="plan-description">{{ plan.description }}</p>
      <div class="plan-price">
        <span class="currency">$</span>
        <span class="amount">{{ getPrice(plan) }}</span>
        <span class="period">/{{ plan.period }}</span>
      </div>
      <ul class="features-list">
        <li *ngFor="let feature of plan.features" class="feature-item">
          <span class="check-icon">✓</span>
          {{ feature }}
        </li>
      </ul>
      <button class="plan-cta" [ngClass]="{ 'primary': plan.isPopular }">{{ plan.ctaText }}</button>
    </div>
  </div>
</div>`,
    styles: `:host {
  display: block;
  font-family: ${ds.tokens.typography['font-family']};
}

.pricing-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: ${ds.tokens.spacing['3xl']} ${ds.tokens.spacing.lg};
}

.pricing-header {
  text-align: center;
  margin-bottom: ${ds.tokens.spacing['2xl']};
}

.pricing-title {
  font-size: ${ds.tokens.typography['font-size-3xl']};
  font-weight: ${ds.tokens.typography['font-weight-bold']};
  color: ${ds.tokens.colors['neutral-900']};
  margin: 0 0 ${ds.tokens.spacing.sm};
}

.pricing-subtitle {
  font-size: ${ds.tokens.typography['font-size-lg']};
  color: ${ds.tokens.colors['neutral-500']};
  margin: 0 0 ${ds.tokens.spacing.lg};
}

.billing-toggle {
  display: inline-flex;
  align-items: center;
  gap: ${ds.tokens.spacing.md};
  font-size: ${ds.tokens.typography['font-size-sm']};
  color: ${ds.tokens.colors['neutral-500']};
}

.billing-toggle .active {
  color: ${ds.tokens.colors['neutral-900']};
  font-weight: ${ds.tokens.typography['font-weight-semibold']};
}

.toggle-switch {
  width: 48px;
  height: 26px;
  border-radius: ${ds.tokens.borders['border-radius-full']};
  background: ${ds.tokens.colors['neutral-300']};
  border: none;
  cursor: pointer;
  position: relative;
  transition: background ${ds.tokens.effects['transition-fast']};
}

.toggle-switch.annual { background: ${ds.tokens.colors.primary}; }

.toggle-knob {
  width: 20px;
  height: 20px;
  border-radius: ${ds.tokens.borders['border-radius-full']};
  background: ${ds.tokens.colors.white};
  position: absolute;
  top: 3px;
  left: 3px;
  transition: transform ${ds.tokens.effects['transition-fast']};
}

.toggle-switch.annual .toggle-knob { transform: translateX(22px); }

.save-badge {
  background: ${ds.tokens.colors.success}15;
  color: ${ds.tokens.colors.success};
  font-size: ${ds.tokens.typography['font-size-xs']};
  font-weight: ${ds.tokens.typography['font-weight-semibold']};
  padding: 2px 8px;
  border-radius: ${ds.tokens.borders['border-radius-full']};
}

.plans-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: ${ds.tokens.spacing.lg};
  align-items: start;
}

.plan-card {
  background: ${ds.tokens.colors.surface};
  border: 1px solid ${ds.tokens.colors['neutral-200']};
  border-radius: ${ds.tokens.borders['border-radius-xl']};
  padding: ${ds.tokens.spacing.xl};
  position: relative;
  transition: box-shadow ${ds.tokens.effects['transition-fast']};
}

.plan-card:hover { box-shadow: ${ds.tokens.shadows['shadow-lg']}; }

.plan-card.popular {
  border-color: ${ds.tokens.colors.primary};
  box-shadow: ${ds.tokens.shadows['shadow-xl']};
}

.popular-badge {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  background: ${ds.tokens.colors.primary};
  color: ${ds.tokens.colors.white};
  font-size: ${ds.tokens.typography['font-size-xs']};
  font-weight: ${ds.tokens.typography['font-weight-semibold']};
  padding: 4px 16px;
  border-radius: ${ds.tokens.borders['border-radius-full']};
}

.plan-name {
  font-size: ${ds.tokens.typography['font-size-xl']};
  font-weight: ${ds.tokens.typography['font-weight-bold']};
  color: ${ds.tokens.colors['neutral-900']};
  margin: 0 0 ${ds.tokens.spacing.xs};
}

.plan-description {
  font-size: ${ds.tokens.typography['font-size-sm']};
  color: ${ds.tokens.colors['neutral-500']};
  margin: 0 0 ${ds.tokens.spacing.lg};
}

.plan-price {
  margin-bottom: ${ds.tokens.spacing.lg};
}

.currency {
  font-size: ${ds.tokens.typography['font-size-xl']};
  color: ${ds.tokens.colors['neutral-900']};
  vertical-align: top;
}

.amount {
  font-size: 3rem;
  font-weight: ${ds.tokens.typography['font-weight-bold']};
  color: ${ds.tokens.colors['neutral-900']};
  line-height: 1;
}

.period {
  font-size: ${ds.tokens.typography['font-size-sm']};
  color: ${ds.tokens.colors['neutral-500']};
}

.features-list {
  list-style: none;
  padding: 0;
  margin: 0 0 ${ds.tokens.spacing.lg};
}

.feature-item {
  display: flex;
  align-items: center;
  gap: ${ds.tokens.spacing.sm};
  padding: ${ds.tokens.spacing.sm} 0;
  font-size: ${ds.tokens.typography['font-size-sm']};
  color: ${ds.tokens.colors['neutral-700']};
}

.check-icon {
  color: ${ds.tokens.colors.success};
  font-weight: bold;
}

.plan-cta {
  width: 100%;
  padding: 10px;
  border-radius: ${ds.tokens.borders['border-radius-md']};
  font-size: ${ds.tokens.typography['font-size-sm']};
  font-weight: ${ds.tokens.typography['font-weight-semibold']};
  cursor: pointer;
  transition: all ${ds.tokens.effects['transition-fast']};
  border: 1px solid ${ds.tokens.colors['neutral-300']};
  background: ${ds.tokens.colors.white};
  color: ${ds.tokens.colors['neutral-700']};
  font-family: inherit;
}

.plan-cta:hover { background: ${ds.tokens.colors['neutral-50']}; }

.plan-cta.primary {
  background: ${ds.tokens.colors.primary};
  color: ${ds.tokens.colors.white};
  border-color: ${ds.tokens.colors.primary};
}

.plan-cta.primary:hover { background: ${ds.tokens.colors['primary-dark']}; }`
  })
};

// Pattern: Generic / Fallback
const genericPattern: ComponentPattern = {
  keywords: [],
  generate: (prompt, name) => {
    const hasButton = /button|btn|cta|action/i.test(prompt);
    const hasForm = /form|input|field|text|email/i.test(prompt);
    const hasCard = /card|box|panel|container/i.test(prompt);
    const hasTable = /table|list|grid|data/i.test(prompt);
    const hasGlass = /glass|glassmorphism|frosted|blur/i.test(prompt);
    const hasDark = /dark/i.test(prompt);

    const bgStyle = hasDark ? `background: ${ds.tokens.colors['neutral-900']}; color: ${ds.tokens.colors.white};` :
                    `background: ${ds.tokens.colors.surface};`;
    const cardStyle = hasGlass
      ? `${ds.tokens.effects.glassmorphism} border-radius: ${ds.tokens.borders['border-radius-lg']};`
      : `background: ${ds.tokens.colors.surface}; border: 1px solid ${ds.tokens.colors['neutral-200']}; border-radius: ${ds.tokens.borders['border-radius-lg']};`;

    let templateContent = `<div class="component-wrapper">
  <div class="component-card">
    <h2 class="component-title">${prompt}</h2>
    <p class="component-description">Auto-generated Angular component based on your description.</p>`;

    if (hasForm) {
      templateContent += `
    <form class="component-form">
      <div class="form-group">
        <label for="field1" class="form-label">Field Label</label>
        <input id="field1" type="text" class="form-input" placeholder="Enter value" aria-label="Field input" />
      </div>`;
    }

    if (hasButton) {
      templateContent += `
    <div class="button-group">
      <button class="btn-primary">Primary Action</button>
      <button class="btn-outline">Secondary</button>
    </div>`;
    }

    if (hasTable) {
      templateContent += `
    <div class="data-list">
      <div class="list-item" *ngFor="let i of [1,2,3,4,5]">
        <span class="item-label">Item {{ i }}</span>
        <span class="item-value">Value {{ i }}</span>
      </div>
    </div>`;
    }

    templateContent += hasForm ? `
    </form>
  </div>
</div>` : `
  </div>
</div>`;

    return {
      name,
      selector: toSelector(name),
      typescript: `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
${hasForm ? "import { FormsModule } from '@angular/forms';" : ''}

@Component({
  selector: '${toSelector(name)}',
  standalone: true,
  imports: [CommonModule${hasForm ? ', FormsModule' : ''}],
  templateUrl: './${name}.component.html',
  styleUrls: ['./${name}.component.scss']
})
export class ${toClassName(name)} {
  title = '${prompt}';
${hasForm ? `  formData: Record<string, string> = {};

  onSubmit(): void {
    console.log('Form submitted:', this.formData);
  }` : ''}
${hasTable ? `  items = Array.from({ length: 5 }, (_, i) => ({
    label: \`Item \${i + 1}\`,
    value: \`Value \${i + 1}\`
  }));` : ''}
}`,
      template: templateContent,
      styles: `:host {
  display: block;
  font-family: ${ds.tokens.typography['font-family']};
}

.component-wrapper {
  ${bgStyle}
  padding: ${ds.tokens.spacing['2xl']};
  min-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.component-card {
  ${cardStyle}
  ${hasCard ? `box-shadow: ${ds.tokens.shadows['shadow-xl']};` : `box-shadow: ${ds.tokens.shadows['shadow-md']};`}
  padding: ${ds.tokens.spacing.xl};
  max-width: 500px;
  width: 100%;
}

.component-title {
  font-size: ${ds.tokens.typography['font-size-2xl']};
  font-weight: ${ds.tokens.typography['font-weight-bold']};
  color: ${hasDark || hasGlass ? ds.tokens.colors.white : ds.tokens.colors['neutral-900']};
  margin: 0 0 ${ds.tokens.spacing.sm};
}

.component-description {
  font-size: ${ds.tokens.typography['font-size-sm']};
  color: ${hasDark || hasGlass ? 'rgba(255,255,255,0.7)' : ds.tokens.colors['neutral-500']};
  margin: 0 0 ${ds.tokens.spacing.lg};
  line-height: ${ds.tokens.typography['line-height-relaxed']};
}

${hasForm ? `.component-form {
  display: flex;
  flex-direction: column;
  gap: ${ds.tokens.spacing.md};
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: ${ds.tokens.spacing.xs};
}

.form-label {
  font-size: ${ds.tokens.typography['font-size-sm']};
  font-weight: ${ds.tokens.typography['font-weight-medium']};
  color: ${ds.tokens.colors['neutral-700']};
}

.form-input {
  padding: ${ds.tokens.spacing.sm} ${ds.tokens.spacing.md};
  border: ${ds.tokens.borders['border-width']} solid ${ds.tokens.borders['border-color']};
  border-radius: ${ds.tokens.borders['border-radius-md']};
  font-size: ${ds.tokens.typography['font-size-sm']};
  font-family: inherit;
  outline: none;
  transition: border-color ${ds.tokens.effects['transition-fast']};
}

.form-input:focus {
  border-color: ${ds.tokens.colors.primary};
  box-shadow: 0 0 0 3px ${ds.tokens.colors.primary}20;
}` : ''}

${hasButton ? `.button-group {
  display: flex;
  gap: ${ds.tokens.spacing.sm};
  margin-top: ${ds.tokens.spacing.md};
}

.btn-primary {
  padding: ${ds.tokens.spacing.sm} ${ds.tokens.spacing.lg};
  background: ${ds.tokens.colors.primary};
  color: ${ds.tokens.colors.white};
  border: none;
  border-radius: ${ds.tokens.borders['border-radius-md']};
  font-size: ${ds.tokens.typography['font-size-sm']};
  font-weight: ${ds.tokens.typography['font-weight-semibold']};
  cursor: pointer;
  transition: background ${ds.tokens.effects['transition-fast']};
  font-family: inherit;
}

.btn-primary:hover { background: ${ds.tokens.colors['primary-dark']}; }

.btn-outline {
  padding: ${ds.tokens.spacing.sm} ${ds.tokens.spacing.lg};
  background: transparent;
  color: ${ds.tokens.colors['neutral-700']};
  border: 1px solid ${ds.tokens.colors['neutral-300']};
  border-radius: ${ds.tokens.borders['border-radius-md']};
  font-size: ${ds.tokens.typography['font-size-sm']};
  font-weight: ${ds.tokens.typography['font-weight-medium']};
  cursor: pointer;
  transition: background ${ds.tokens.effects['transition-fast']};
  font-family: inherit;
}

.btn-outline:hover { background: ${ds.tokens.colors['neutral-100']}; }` : ''}

${hasTable ? `.data-list {
  border: 1px solid ${ds.tokens.colors['neutral-200']};
  border-radius: ${ds.tokens.borders['border-radius-md']};
  overflow: hidden;
}

.list-item {
  display: flex;
  justify-content: space-between;
  padding: ${ds.tokens.spacing.md};
  border-bottom: 1px solid ${ds.tokens.colors['neutral-200']};
  transition: background ${ds.tokens.effects['transition-fast']};
}

.list-item:last-child { border-bottom: none; }
.list-item:hover { background: ${ds.tokens.colors['neutral-50']}; }

.item-label {
  font-size: ${ds.tokens.typography['font-size-sm']};
  font-weight: ${ds.tokens.typography['font-weight-medium']};
  color: ${ds.tokens.colors['neutral-900']};
}

.item-value {
  font-size: ${ds.tokens.typography['font-size-sm']};
  color: ${ds.tokens.colors['neutral-500']};
}` : ''}`
    };
  }
};

const patterns: ComponentPattern[] = [
  loginCardPattern,
  dashboardPattern,
  profilePattern,
  navPattern,
  pricingPattern,
  genericPattern
];

/**
 * Generate an Angular component from a natural language prompt.
 * This simulates an LLM generation pipeline with template-based approach.
 */
export function generateComponent(prompt: string): GeneratedComponent {
  const normalizedPrompt = prompt.toLowerCase();
  const componentName = extractComponentName(prompt);

  // Find matching pattern
  for (const pattern of patterns) {
    if (pattern.keywords.length === 0) continue;
    if (pattern.keywords.some(kw => normalizedPrompt.includes(kw))) {
      return pattern.generate(prompt, componentName);
    }
  }

  // Fallback to generic pattern
  return genericPattern.generate(prompt, componentName);
}

/**
 * Apply a modification to an existing component based on a follow-up prompt.
 */
export function modifyComponent(component: GeneratedComponent, instruction: string): GeneratedComponent {
  const modified = { ...component };
  const lower = instruction.toLowerCase();

  // Apply common modifications
  if (lower.includes('round') || lower.includes('rounded')) {
    modified.styles = modified.styles.replace(
      /border-radius:\s*\d+px/g,
      `border-radius: ${ds.tokens.borders['border-radius-full']}`
    );
  }

  if (lower.includes('dark') || lower.includes('dark mode') || lower.includes('dark theme')) {
    modified.styles = modified.styles
      .replace(/background:\s*#ffffff/g, `background: ${ds.tokens.colors['neutral-900']}`)
      .replace(/color:\s*#171717/g, `color: ${ds.tokens.colors.white}`)
      .replace(/color:\s*#262626/g, `color: ${ds.tokens.colors['neutral-200']}`)
      .replace(/background:\s*#fafafa/g, `background: ${ds.tokens.colors['neutral-800']}`);
  }

  if (lower.includes('larger') || lower.includes('bigger') || lower.includes('increase size')) {
    modified.styles = modified.styles
      .replace(/max-width:\s*\d+px/g, 'max-width: 600px')
      .replace(/padding:\s*24px/g, `padding: ${ds.tokens.spacing.xl}`);
  }

  if (lower.includes('glass') || lower.includes('glassmorphism')) {
    modified.styles = modified.styles.replace(
      /background:\s*#ffffff;\s*border:\s*1px solid #e5e5e5;/g,
      `${ds.tokens.effects.glassmorphism}`
    );
  }

  if (lower.includes('shadow') || lower.includes('elevation')) {
    modified.styles = modified.styles.replace(
      /box-shadow:[^;]+;/g,
      `box-shadow: ${ds.tokens.shadows['shadow-xl']};`
    );
  }

  if (lower.includes('color') && lower.includes('secondary')) {
    modified.styles = modified.styles.replace(
      new RegExp(ds.tokens.colors.primary.replace('#', '\\#'), 'g'),
      ds.tokens.colors.secondary
    );
  }

  if (lower.includes('color') && lower.includes('accent')) {
    modified.styles = modified.styles.replace(
      new RegExp(ds.tokens.colors.primary.replace('#', '\\#'), 'g'),
      ds.tokens.colors.accent
    );
  }

  return modified;
}

/**
 * Apply self-correction fixes based on validation errors.
 */
export function selfCorrectComponent(component: GeneratedComponent, errorLog: string): GeneratedComponent {
  const corrected = { ...component };

  // Fix missing @Component decorator
  if (errorLog.includes('Missing @Component decorator')) {
    if (!corrected.typescript.includes('@Component')) {
      corrected.typescript = corrected.typescript.replace(
        'export class',
        `@Component({\n  selector: '${corrected.selector}',\n  standalone: true,\n  imports: [CommonModule],\n  templateUrl: './${corrected.name}.component.html',\n  styleUrls: ['./${corrected.name}.component.scss']\n})\nexport class`
      );
    }
  }

  // Fix missing import
  if (errorLog.includes("Missing import for Component")) {
    if (!corrected.typescript.includes("import { Component }")) {
      corrected.typescript = `import { Component } from '@angular/core';\nimport { CommonModule } from '@angular/common';\n\n${corrected.typescript}`;
    }
  }

  // Fix missing export
  if (errorLog.includes('Missing exported class')) {
    corrected.typescript = corrected.typescript.replace(/^class /m, 'export class ');
  }

  // Fix empty template
  if (errorLog.includes('Template is empty')) {
    corrected.template = `<div class="component-wrapper">\n  <p>Generated Component</p>\n</div>`;
  }

  // Fix non-compliant colors by mapping to nearest design token
  const nonCompliantMatch = errorLog.match(/Color '(#[0-9a-fA-F]+)' is not in the design system/g);
  if (nonCompliantMatch) {
    for (const match of nonCompliantMatch) {
      const colorMatch = match.match(/#[0-9a-fA-F]+/);
      if (colorMatch) {
        const badColor = colorMatch[0];
        const nearestColor = findNearestDesignColor(badColor);
        corrected.styles = corrected.styles.replace(new RegExp(badColor.replace('#', '\\#'), 'gi'), nearestColor);
        corrected.template = corrected.template.replace(new RegExp(badColor.replace('#', '\\#'), 'gi'), nearestColor);
      }
    }
  }

  return corrected;
}

function findNearestDesignColor(hex: string): string {
  const colors = Object.values(ds.tokens.colors);
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);

  let nearest = colors[0];
  let minDist = Infinity;

  for (const c of colors) {
    if (!c.startsWith('#')) continue;
    const cr = parseInt(c.slice(1, 3), 16);
    const cg = parseInt(c.slice(3, 5), 16);
    const cb = parseInt(c.slice(5, 7), 16);
    const dist = Math.sqrt((r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2);
    if (dist < minDist) {
      minDist = dist;
      nearest = c;
    }
  }

  return nearest;
}

/**
 * Build the generation prompt context for LLM integration.
 */
export function buildPromptContext(userPrompt: string): string {
  return `You are an Angular component generator. Generate a standalone Angular component strictly using these design tokens:

=== DESIGN SYSTEM ===
${JSON.stringify(ds.tokens, null, 2)}

=== COMPONENT PRESETS ===
${JSON.stringify(ds.components, null, 2)}

=== RULES ===
1. Use ONLY colors from the design system tokens
2. Use the specified font family: ${ds.tokens.typography['font-family']}
3. Use the specified border-radius values
4. Use the specified spacing scale
5. Follow Angular standalone component patterns
6. Include proper accessibility attributes (aria-labels, roles, alt text)
7. Output raw code only - no explanations or markdown

=== USER REQUEST ===
${userPrompt}

Generate:
1. TypeScript component file (.component.ts)
2. HTML template (.component.html)  
3. SCSS styles (.component.scss)

Output each section with clear delimiters.`;
}

export { ds as designSystem };
