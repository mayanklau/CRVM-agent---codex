import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
@Pipe({ name: 'removeWhitespace' })
export class RemoveWhitespacePipe implements PipeTransform {
  transform(value: string): string {
    return value.replace(/\s+/g, '');
  }
}

@Pipe({
  name: 'titleFormat',
})
export class TitleFormatPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    return value
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}

@Pipe({
  name: 'durationFormat',
})
export class DurationFormatPipe implements PipeTransform {
  transform(seconds: number): string {
    if (typeof seconds !== 'number' || seconds < 0) return '00d, 00h, 00m';

    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    const pad = (num: number): string => num.toString().padStart(2, '0');

    return `${pad(days)}d, ${pad(hours)}h, ${pad(minutes)}m`;
  }
}

@Pipe({
  name: 'formatNumberShort'
})
export class FormatNumberShortPipe implements PipeTransform {
  transform(value: number | string | null | undefined): string {
    const num = Number(value);
    if (value === null || value === undefined || isNaN(num)) return '0';

    const absValue = Math.abs(num);

    if (absValue < 1) {
      return num.toFixed(6);
    }

    if (absValue >= 1_000_000_000) {
      return (num / 1_000_000_000).toFixed(2) + ' B';
    } else if (absValue >= 1_000_000) {
      return (num / 1_000_000).toFixed(2) + ' M';
    } else if (absValue >= 1_000) {
      return (num / 1_000).toFixed(2) + ' K';
    } else {
      return num.toString();
    }
  }
}

@Pipe({ name: 'slugify' })
export class SlugifyPipe implements PipeTransform {
  transform(value: string): string {
    return value?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || '';
  }
}

@Pipe({ name: 'highlight' })
export class HighlightPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}

  transform(text: string, search: string): SafeHtml {
    if (!search?.trim() || !text) {
      return text;
    }

    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const highlighted = text.replace(regex, '<mark>$1</mark>');
    return this.sanitizer.bypassSecurityTrustHtml(highlighted);
  }
}