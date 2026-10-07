import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileProgress } from './profile-progress';

describe('ProfileProgress', () => {
  let component: ProfileProgress;
  let fixture: ComponentFixture<ProfileProgress>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileProgress]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProfileProgress);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
