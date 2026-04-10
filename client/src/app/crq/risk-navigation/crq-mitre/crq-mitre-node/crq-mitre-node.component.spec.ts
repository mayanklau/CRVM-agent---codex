import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CrqMitreNodeComponent } from './crq-mitre-node.component';

describe('CrqMitreNodeComponent', () => {
  let component: CrqMitreNodeComponent;
  let fixture: ComponentFixture<CrqMitreNodeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CrqMitreNodeComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CrqMitreNodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
