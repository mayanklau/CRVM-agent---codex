import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SecurityControlMappingComponent } from './security-control-mapping.component';

describe('SecurityControlMappingComponent', () => {
  let component: SecurityControlMappingComponent;
  let fixture: ComponentFixture<SecurityControlMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SecurityControlMappingComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SecurityControlMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
