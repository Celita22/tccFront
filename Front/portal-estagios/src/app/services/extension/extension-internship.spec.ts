import { TestBed } from '@angular/core/testing';

import { ExtensionInternship } from './extension-internship';

describe('ExtensionInternship', () => {
  let service: ExtensionInternship;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ExtensionInternship);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
