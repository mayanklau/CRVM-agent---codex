import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompromisabilityListComponent } from './compromisability-list.component';

describe('CompromisabilityListComponent', () => {
  let component: CompromisabilityListComponent;
  let fixture: ComponentFixture<CompromisabilityListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CompromisabilityListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompromisabilityListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
