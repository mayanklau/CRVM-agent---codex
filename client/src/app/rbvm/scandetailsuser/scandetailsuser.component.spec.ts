import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScandetailsuserComponent } from './scandetailsuser.component';

describe('ScandetailsuserComponent', () => {
  let component: ScandetailsuserComponent;
  let fixture: ComponentFixture<ScandetailsuserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ScandetailsuserComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ScandetailsuserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
