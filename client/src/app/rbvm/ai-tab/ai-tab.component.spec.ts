import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiTabComponent } from './ai-tab.component';

describe('AiTabComponent', () => {
  let component: AiTabComponent;
  let fixture: ComponentFixture<AiTabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AiTabComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AiTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
