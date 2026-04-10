import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class PlatformIconsService {
  private platformIconMap: { [key: string]: string } = {
    Linux: 'assets/icons/linuxPlatform.svg',
    Internal: 'assets/icons/internal.svg',
    MacOS: 'assets/icons/mac.svg',
    Windows: 'assets/icons/windows.svg',
  };

  getPlatformIcon(platform: string): string {
    return this.platformIconMap[platform] || 'assets/icons/circle.svg';
  }
}
