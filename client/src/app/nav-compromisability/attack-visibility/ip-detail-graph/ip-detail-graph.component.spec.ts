import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpDetailGraphComponent } from './ip-detail-graph.component';

describe('IpDetailGraphComponent', () => {
  let component: IpDetailGraphComponent;
  let fixture: ComponentFixture<IpDetailGraphComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [IpDetailGraphComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(IpDetailGraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
