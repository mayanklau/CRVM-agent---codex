import { Injectable } from '@angular/core';
import { ConfirmationService } from 'primeng/api';
import { Subject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ConfirmLeaveService {
  constructor(private confirmation: ConfirmationService) {}

  ask(message: string): Observable<boolean> {
    const result$ = new Subject<boolean>();
    this.confirmation.confirm({
      key: 'leaveGuard',
      header: 'Leave assessment?',
      message,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Leave without saving',
      rejectLabel: 'Stay',
      acceptButtonStyleClass: 'p-button-sm p-button-danger',
      rejectButtonStyleClass: 'p-button-sm p-button-text',
      accept: () => { result$.next(true); result$.complete(); },
      reject: () => { result$.next(false); result$.complete(); }
    });
    return result$.asObservable();
  }
}
