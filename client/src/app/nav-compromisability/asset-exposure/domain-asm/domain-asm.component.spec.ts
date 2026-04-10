import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DomainAsmComponent } from './domain-asm.component';

describe('DomainAsmComponent', () => {
  let component: DomainAsmComponent;
  let fixture: ComponentFixture<DomainAsmComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DomainAsmComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DomainAsmComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
