import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TargettedVictimsComponent } from './targetted-victims.component';

describe('TargettedVictimsComponent', () => {
  let component: TargettedVictimsComponent;
  let fixture: ComponentFixture<TargettedVictimsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TargettedVictimsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TargettedVictimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
