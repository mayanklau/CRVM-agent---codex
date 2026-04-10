import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AtlasMitreComponent } from './atlas-mitre.component';

describe('AtlasMitreComponent', () => {
  let component: AtlasMitreComponent;
  let fixture: ComponentFixture<AtlasMitreComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AtlasMitreComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AtlasMitreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
