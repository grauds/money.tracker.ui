import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WpTagSelectorComponent } from './wp-tag-selector.component';
import { WordPressTag } from '@clematis-shared/model';

describe('WpTagSelectorComponent', () => {
  let component: WpTagSelectorComponent;
  let fixture: ComponentFixture<WpTagSelectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WpTagSelectorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WpTagSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should filter tags by query', () => {
    component.availableTags = [
      { id: 1, name: 'Tag One', slug: 'tag-one' },
      { id: 2, name: 'Tag Two', slug: 'tag-two' },
    ];
    component.newTagInputSignal.set('one');
    fixture.detectChanges();
    expect(component.filteredTags().length).toBe(1);
    expect(component.filteredTags()[0].name).toBe('Tag One');
  });

  it('should exclude selected tags from filtered', () => {
    component.availableTags = [
      { id: 1, name: 'Tag One', slug: 'tag-one' },
      { id: 2, name: 'Tag Two', slug: 'tag-two' },
    ];
    component.selectedTagIds = [1];
    fixture.detectChanges();
    expect(component.filteredTags().length).toBe(1);
    expect(component.filteredTags()[0].id).toBe(2);
  });

  it('should emit toggleTag event', () => {
    const spy = spyOn(component.toggleTag, 'emit');
    component.toggleTag.emit(1);
    expect(spy).toHaveBeenCalledWith(1);
  });

  it('should emit createTag event', () => {
    component.newTagInputSignal.set('new-tag');
    const spy = spyOn(component.createTag, 'emit');
    component.onEnterKey();
    expect(spy).toHaveBeenCalledWith('new-tag');
  });
});
