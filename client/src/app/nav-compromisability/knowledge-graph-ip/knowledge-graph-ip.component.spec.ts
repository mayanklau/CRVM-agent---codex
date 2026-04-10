import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KnowledgeGraphIpComponent } from './knowledge-graph-ip.component';

describe('KnowledgeGraphIpComponent', () => {
  let component: KnowledgeGraphIpComponent;
  let fixture: ComponentFixture<KnowledgeGraphIpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [KnowledgeGraphIpComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(KnowledgeGraphIpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
