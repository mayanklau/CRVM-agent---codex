import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DefendNodeComponent } from './defend-node.component';

describe('DefendNodeComponent', () => {
  let component: DefendNodeComponent;
  let fixture: ComponentFixture<DefendNodeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DefendNodeComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DefendNodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
