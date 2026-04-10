import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserRiskNotificationComponent } from './user-risk-notification.component';

describe('UserRiskNotificationComponent', () => {
  let component: UserRiskNotificationComponent;
  let fixture: ComponentFixture<UserRiskNotificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserRiskNotificationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UserRiskNotificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
