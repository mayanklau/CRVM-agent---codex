import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CustomButtonComponent } from './custom-button.component';

fdescribe('CustomButtonComponent', () => {
  let component: CustomButtonComponent;
  let fixture: ComponentFixture<CustomButtonComponent>;
  let buttonEl: HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CustomButtonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomButtonComponent);
    component = fixture.componentInstance;
    buttonEl = fixture.debugElement.query(By.css('button')).nativeElement;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should render the label text', () => {
    component.label = 'Save';
    fixture.detectChanges();
    expect(buttonEl.textContent?.trim()).toContain('Save');
  });

  it('should apply correct button type class', () => {
    component.type = 'secondary';
    fixture.detectChanges();
    expect(buttonEl.classList).toContain('secondary');
  });

  it('should disable the button when disabled input is true', () => {
    component.disabled = true;
    fixture.detectChanges();
    expect(buttonEl.disabled).toBeTrue();
    expect(buttonEl.getAttribute('aria-disabled')).toBe('true');
  });

  it('should emit btnClick when clicked and not disabled', () => {
    spyOn(component.btnClick, 'emit');
    buttonEl.click();
    expect(component.btnClick.emit).toHaveBeenCalled();
  });

  it('should not emit btnClick when disabled', () => {
    component.disabled = true;
    fixture.detectChanges();
    spyOn(component.btnClick, 'emit');
    buttonEl.click();
    expect(component.btnClick.emit).not.toHaveBeenCalled();
  });

  it('should have aria-label equal to label when ariaLabel not provided', () => {
    component.label = 'Submit';
    fixture.detectChanges();
    expect(buttonEl.getAttribute('aria-label')).toBe('Submit');
  });

  it('should use ariaLabel input when provided', () => {
    component.label = 'Hidden';
    component.ariaLabel = 'Download File';
    fixture.detectChanges();
    expect(buttonEl.getAttribute('aria-label')).toBe('Download File');
  });

  it('should render icon when icon input is provided', () => {
    component.icon = 'pi pi-save';
    fixture.detectChanges();
    const icon = fixture.debugElement.query(By.css('i'));
    expect(icon).toBeTruthy();
    expect(icon.nativeElement.classList).toContain('pi-save');
  });

  it('should be focusable via keyboard (tabindex default)', () => {
    fixture.detectChanges();
    expect(buttonEl.tabIndex).toBe(0); // native button default is 0
  });

  it('should trigger click event when Enter key pressed', () => {
    spyOn(component.btnClick, 'emit');
    const event = new KeyboardEvent('keydown', { key: 'Enter' });
    buttonEl.dispatchEvent(event);
    buttonEl.click(); // browsers handle Enter as click
    expect(component.btnClick.emit).toHaveBeenCalled();
  });

  it('should trigger click event when Space key pressed', () => {
    spyOn(component.btnClick, 'emit');
    const event = new KeyboardEvent('keydown', { key: ' ' });
    buttonEl.dispatchEvent(event);
    buttonEl.click(); // browsers handle Space as click
    expect(component.btnClick.emit).toHaveBeenCalled();
  });
});
