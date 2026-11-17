import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Profile } from './profile';
import { ExtensionProfile } from '../../../services/extension/extension-profile';
const account = { id: 4, name: 'Ana Manuel', email: 'ana@nzoji.test', role: 'EXTENSION', accountStatus: 'ACTIVE', emailVerified: true };
describe('Extension profile', () => {
  let http: HttpTestingController;
  const url = 'http://localhost:8080/api/users/me';
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Profile], providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => { http.verify(); sessionStorage.removeItem('nzoji_user'); });
  function setup() {
    const fixture = TestBed.createComponent(Profile); fixture.detectChanges();
    http.expectOne(url).flush(account);
    return fixture.componentInstance;
  }
  it('saves only a trimmed name and updates the shared header state', () => {
    sessionStorage.setItem('nzoji_user', JSON.stringify({ name: 'Ana', role: 'EXTENSION', mustChangePassword: false }));
    const page = setup(); page.form.controls.name.setValue('  Ana Silva  '); page.save();
    const request = http.expectOne(url);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ name: 'Ana Silva' });
    request.flush({ ...account, name: 'Ana Silva' });
    expect(page.saving()).toBe(false);
    expect(TestBed.inject(ExtensionProfile).current()?.name).toBe('Ana Silva');
    expect(JSON.parse(sessionStorage.getItem('nzoji_user')!).mustChangePassword).toBe(false);
    expect(page.form.pristine).toBe(true);
  });
  it('rejects a whitespace name without sending a request', () => {
    const page = setup(); page.form.controls.name.setValue('  '); page.save();
    http.expectNone(url); expect(page.form.invalid).toBe(true);
  });
  it('keeps entered changes when saving fails', () => {
    const page = setup(); page.form.controls.name.setValue('Novo nome'); page.save();
    http.expectOne(url).flush({}, { status: 500, statusText: 'Error' });
    expect(page.form.getRawValue().name).toBe('Novo nome');
    expect(page.error()).toBeTruthy(); expect(page.saving()).toBe(false);
  });
});
