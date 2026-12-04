import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WpTagSelectorComponent } from './wp-tag-selector.component';
import { TagItem } from './wp-tag-selector.component';

const mockTags: TagItem[] = [
  { id: 1, name: 'Tag One', slug: 'tag-one' },
  { id: 2, name: 'Tag Two', slug: 'tag-two' },
];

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
    fixture.componentRef.setInput('availableTags', mockTags);
    component._newTagInput.set('one');
    fixture.detectChanges();
    expect(component.filteredTags().length).toBe(1);
    expect(component.filteredTags()[0].name).toBe('Tag One');
  });

  it('should exclude selected tags from filtered', () => {
    fixture.componentRef.setInput('availableTags', mockTags);
    fixture.componentRef.setInput('selectedTagIds', [1]);
    fixture.detectChanges();
    expect(component.filteredTags().length).toBe(1);
    expect(component.filteredTags()[0].id).toBe(2);
  });

  it('should emit toggleTag event', () => {
    const spy = jest.spyOn(component.toggleTag, 'emit');
    component.toggleTag.emit(1);
    expect(spy).toHaveBeenCalledWith(1);
  });

  it('should emit createTag event', () => {
    component._newTagInput.set('new-tag');
    const spy = jest.spyOn(component.createTag, 'emit');
    component.onEnterKey();
    expect(spy).toHaveBeenCalledWith('new-tag');
  });
});
