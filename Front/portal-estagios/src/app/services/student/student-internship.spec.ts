import { TestBed } from '@angular/core/testing';

import { StudentInternship } from './student-internship';

describe('StudentInternship', () => {
  let service: StudentInternship;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StudentInternship);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
