import {
  Directive,
  ElementRef,
  EventEmitter,
  HostListener,
  Output,
} from '@angular/core';

@Directive({ selector: '[clickOutside]' })
export class ClickOutsideDirective {
  @Output() clickOutside = new EventEmitter<void>();

  constructor(private el: ElementRef) {}

  @HostListener('document:click', ['$event.target'])
    onClick(target: EventTarget | null): void {
    if (!target) return;
    const inside = this.el.nativeElement.contains(target as HTMLElement);
    if (!inside) {
        this.clickOutside.emit();
    }
  }
}