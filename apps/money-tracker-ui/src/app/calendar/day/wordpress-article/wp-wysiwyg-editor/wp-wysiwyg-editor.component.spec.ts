import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WpWysiwygEditorComponent } from './wp-wysiwyg-editor.component';

describe('WpWysiwygEditorComponent', () => {
  let component: WpWysiwygEditorComponent;
  let fixture: ComponentFixture<WpWysiwygEditorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WpWysiwygEditorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WpWysiwygEditorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have an editor instance', () => {
    expect(component.editor).toBeTruthy();
  });
});
