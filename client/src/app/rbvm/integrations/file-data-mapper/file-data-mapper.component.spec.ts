import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FileDataMapperComponent } from './file-data-mapper.component';

describe('FileDataMapperComponent', () => {
  let component: FileDataMapperComponent;
  let fixture: ComponentFixture<FileDataMapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FileDataMapperComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FileDataMapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
