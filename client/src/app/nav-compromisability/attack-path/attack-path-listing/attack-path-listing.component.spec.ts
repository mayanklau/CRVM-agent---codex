import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttackPathListingComponent } from './attack-path-listing.component';

describe('AttackPathListingComponent', () => {
  let component: AttackPathListingComponent;
  let fixture: ComponentFixture<AttackPathListingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AttackPathListingComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AttackPathListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
