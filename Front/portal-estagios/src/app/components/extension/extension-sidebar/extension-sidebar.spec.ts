import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtensionSidebar } from './extension-sidebar';

describe('ExtensionSidebar', () => {
  let component: ExtensionSidebar;
  let fixture: ComponentFixture<ExtensionSidebar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExtensionSidebar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExtensionSidebar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
