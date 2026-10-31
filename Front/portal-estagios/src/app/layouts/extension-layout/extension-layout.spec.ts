import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtensionLayout } from './extension-layout';

describe('ExtensionLayout', () => {
  let component: ExtensionLayout;
  let fixture: ComponentFixture<ExtensionLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [ExtensionLayout]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExtensionLayout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
