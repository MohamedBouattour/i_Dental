import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
    {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
    },
    {
        path: 'cases',
        loadComponent: () => import('./pages/cases/cases.component').then(m => m.CasesComponent)
    },
    {
        path: 'new-case',
        loadComponent: () => import('./pages/new-case/new-case.component').then(m => m.NewCaseComponent)
    },
    {
        path: 'case/:id',
        loadComponent: () => import('./pages/case-detail/case-detail.component').then(m => m.CaseDetailComponent)
    },
    {
        path: 'reports',
        loadComponent: () => import('./pages/reports/reports.component').then(m => m.ReportsComponent)
    },
    { path: '**', redirectTo: '/dashboard' }
];
