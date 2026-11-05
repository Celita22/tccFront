import { TestBed } from '@angular/core/testing';

import { CompanyInternship } from './company-internship';

describe('CompanyInternship', () => {
  let service: CompanyInternship;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CompanyInternship);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
