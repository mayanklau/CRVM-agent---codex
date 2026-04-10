import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CxoViewComponent } from './cxo-view.component';

describe('CxoViewComponent', () => {
  let component: CxoViewComponent;
  let fixture: ComponentFixture<CxoViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CxoViewComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CxoViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
