import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ZoneSeparationComponent } from './zone-separation.component';

describe('ZoneSeparationComponent', () => {
  let component: ZoneSeparationComponent;
  let fixture: ComponentFixture<ZoneSeparationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ZoneSeparationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ZoneSeparationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
