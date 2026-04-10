import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DefenceMitreListComponent } from './defence-mitre-list.component';

describe('DefenceMitreListComponent', () => {
  let component: DefenceMitreListComponent;
  let fixture: ComponentFixture<DefenceMitreListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DefenceMitreListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DefenceMitreListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
