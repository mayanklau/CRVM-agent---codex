import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
/**
 * Theme provider service
 */
export class ThemeService {
  private readonly themeKey = 'appTheme';
  public themeSubject: BehaviorSubject<string>;
  themeIcon: string = 'pi pi-sun font-yellow value-text';
  themeTooltip: string = 'Light Theme';
  isDarkTheme = false;

  constructor() {
    this.themeSubject = new BehaviorSubject<string>(
      this.isDarkTheme ? 'dark-theme' : 'light-theme'
    );
    this.loadTheme();
  }

  getTheme(): Observable<string> {
    return this.themeSubject;
  }

  toggleTheme() {
    this.isDarkTheme = !this.isDarkTheme;
    this.themeIcon = this.isDarkTheme
      ? 'pi pi-sun font-yellow value-text'
      : 'pi pi-moon font-darkBlue value-text';
    this.themeTooltip = this.isDarkTheme ? 'Light Theme' : 'Dark Theme';
    this.updateTheme();
    this.saveTheme();
    this.themeSubject.next(this.isDarkTheme ? 'dark-theme' : 'light-theme');
  }

  private updateTheme() {
    const theme = this.isDarkTheme ? 'dark-theme' : 'light-theme';
    document.body.classList.remove('light-theme', 'dark-theme');
    document.body.classList.add(theme);
  }

  private saveTheme() {
    localStorage.setItem(this.themeKey, JSON.stringify(this.isDarkTheme));
  }

  private loadTheme() {
    const storedTheme = localStorage.getItem(this.themeKey);
    if (storedTheme !== null) {
      this.isDarkTheme = JSON.parse(storedTheme);
    } else {
      this.isDarkTheme = true;
      this.saveTheme();
    }
    this.updateTheme();
    this.themeSubject.next(this.isDarkTheme ? 'dark-theme' : 'light-theme');
  }
}
