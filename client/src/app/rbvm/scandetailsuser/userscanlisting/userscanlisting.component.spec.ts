import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserscanlistingComponent } from './userscanlisting.component';

describe('UserscanlistingComponent', () => {
  let component: UserscanlistingComponent;
  let fixture: ComponentFixture<UserscanlistingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserscanlistingComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UserscanlistingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
