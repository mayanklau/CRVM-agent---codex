import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AeListingComponent } from './ae-listing.component';

describe('AeListingComponent', () => {
  let component: AeListingComponent;
  let fixture: ComponentFixture<AeListingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AeListingComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AeListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
