import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddControlThreatComponent } from './add-control-threat.component';

describe('AddControlThreatComponent', () => {
  let component: AddControlThreatComponent;
  let fixture: ComponentFixture<AddControlThreatComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddControlThreatComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AddControlThreatComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
