import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ZoneSegregationComponent } from './zone-segregation.component';

describe('ZoneSegregationComponent', () => {
  let component: ZoneSegregationComponent;
  let fixture: ComponentFixture<ZoneSegregationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ZoneSegregationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ZoneSegregationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
