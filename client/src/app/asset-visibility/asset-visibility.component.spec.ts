import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssetVisibilityComponent } from './asset-visibility.component';

describe('AssetVisibilityComponent', () => {
  let component: AssetVisibilityComponent;
  let fixture: ComponentFixture<AssetVisibilityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AssetVisibilityComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AssetVisibilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
