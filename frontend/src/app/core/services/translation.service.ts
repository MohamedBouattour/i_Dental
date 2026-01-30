import { Injectable, signal, computed } from '@angular/core';
import { TRANSLATIONS } from '../data/translations';

@Injectable({
    providedIn: 'root'
})
export class TranslationService {
    private currentLang = signal<'en' | 'fr'>(this.getInitialLang());

    // Public signal for components to react to language changes
    public readonly lang = this.currentLang.asReadonly();

    // Signal containing the current translation dictionary
    public readonly t = computed(() => TRANSLATIONS[this.currentLang()]);

    private getInitialLang(): 'en' | 'fr' {
        const saved = localStorage.getItem('app-lang');
        return (saved === 'en' || saved === 'fr') ? saved : 'en';
    }

    toggleLanguage() {
        const newLang = this.currentLang() === 'en' ? 'fr' : 'en';
        this.setLanguage(newLang);
    }

    setLanguage(lang: 'en' | 'fr') {
        this.currentLang.set(lang);
        localStorage.setItem('app-lang', lang);
    }

    // Helper to get nested keys (mainly for the pipe)
    get(key: string): string {
        const keys = key.split('.');
        let value: any = this.t();

        for (const k of keys) {
            if (value && value[k]) {
                value = value[k];
            } else {
                return key; // Fallback to key if not found
            }
        }
        return value as string;
    }
}
