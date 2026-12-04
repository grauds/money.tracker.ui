import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WpToolbarComponent } from './wp-toolbar.component';
import { ToolbarFormatEvent } from './wp-toolbar.component';

describe('WpToolbarComponent', () => {
  let component: WpToolbarComponent;
  let fixture: ComponentFixture<WpToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WpToolbarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WpToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit format event on execFormat', () => {
    const formatSpy = jest.spyOn(component.format, 'emit');
    component.execFormat('bold');
    expect(formatSpy).toHaveBeenCalledWith({ command: 'bold' });
  });

  it('should emit format event with value', () => {
    const formatSpy = jest.spyOn(component.format, 'emit');
    component.execFormat('formatBlock', 'H3');
    expect(formatSpy).toHaveBeenCalledWith({ command: 'formatBlock', value: 'H3' });
  });

  it('should emit cancel event', () => {
    const cancelSpy = jest.spyOn(component.cancel, 'emit');
    component.cancel.emit();
    expect(cancelSpy).toHaveBeenCalled();
  });

  it('should emit save event', () => {
    const saveSpy = jest.spyOn(component.save, 'emit');
    component.save.emit();
    expect(saveSpy).toHaveBeenCalled();
  });

  it('should show remove button when selectedMedia is set', () => {
    fixture.componentRef.setInput('selectedMedia', {} as HTMLElement);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('.tool-btn.danger');
    expect(btn).toBeTruthy();
  });

  it('should hide remove button when selectedMedia is null', () => {
    fixture.componentRef.setInput('selectedMedia', null);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('.tool-btn.danger');
    expect(btn).toBeFalsy();
  });
});
