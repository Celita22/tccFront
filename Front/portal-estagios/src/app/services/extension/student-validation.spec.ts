import { TestBed } from '@angular/core/testing';

import { StudentValidation } from './student-validation';

describe('StudentValidation', () => {
  let service: StudentValidation;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StudentValidation);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
