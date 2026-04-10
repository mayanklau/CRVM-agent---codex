import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RbvmLayoutComponent } from './rbvm-layout.component';

describe('RbvmLayoutComponent', () => {
  let component: RbvmLayoutComponent;
  let fixture: ComponentFixture<RbvmLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RbvmLayoutComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RbvmLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
