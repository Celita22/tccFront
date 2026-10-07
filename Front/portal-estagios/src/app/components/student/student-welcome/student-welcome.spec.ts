import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentWelcome } from './student-welcome';

describe('StudentWelcome', () => {
  let component: StudentWelcome;
  let fixture: ComponentFixture<StudentWelcome>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentWelcome]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StudentWelcome);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
