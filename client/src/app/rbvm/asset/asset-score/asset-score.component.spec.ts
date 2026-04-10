import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssetScoreComponent } from './asset-score.component';

describe('AssetScoreComponent', () => {
  let component: AssetScoreComponent;
  let fixture: ComponentFixture<AssetScoreComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AssetScoreComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AssetScoreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
