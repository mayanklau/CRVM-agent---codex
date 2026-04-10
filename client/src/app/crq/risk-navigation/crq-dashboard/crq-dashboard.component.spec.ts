import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CrqDashboardComponent } from './crq-dashboard.component';

describe('CrqDashboardComponent', () => {
  let component: CrqDashboardComponent;
  let fixture: ComponentFixture<CrqDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CrqDashboardComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CrqDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
