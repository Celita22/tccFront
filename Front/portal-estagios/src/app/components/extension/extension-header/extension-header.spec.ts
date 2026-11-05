import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtensionHeader } from './extension-header';

describe('ExtensionHeader', () => {
  let component: ExtensionHeader;
  let fixture: ComponentFixture<ExtensionHeader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExtensionHeader]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExtensionHeader);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
