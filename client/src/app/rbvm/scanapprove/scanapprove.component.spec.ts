import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScanapproveComponent } from './scanapprove.component';

describe('ScanapproveComponent', () => {
  let component: ScanapproveComponent;
  let fixture: ComponentFixture<ScanapproveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ScanapproveComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ScanapproveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
