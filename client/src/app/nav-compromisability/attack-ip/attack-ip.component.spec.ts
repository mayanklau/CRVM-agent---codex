import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttackIpComponent } from './attack-ip.component';

describe('AttackIpComponent', () => {
  let component: AttackIpComponent;
  let fixture: ComponentFixture<AttackIpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AttackIpComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AttackIpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
