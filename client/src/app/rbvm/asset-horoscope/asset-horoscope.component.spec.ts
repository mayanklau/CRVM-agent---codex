import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssetHoroscopeComponent } from './asset-horoscope.component';

describe('AssetHoroscopeComponent', () => {
  let component: AssetHoroscopeComponent;
  let fixture: ComponentFixture<AssetHoroscopeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AssetHoroscopeComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AssetHoroscopeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
