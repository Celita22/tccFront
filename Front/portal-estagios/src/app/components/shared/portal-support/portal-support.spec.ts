import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PortalSupport } from './portal-support';

describe('Portal support', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [PortalSupport], providers: [provideRouter([])] }));
  for (const role of ['student', 'company', 'admin'] as const) {
    it(`provides working support and navigation for ${role}`, () => {
      const fixture = TestBed.createComponent(PortalSupport);
      fixture.componentRef.setInput('role', role); fixture.detectChanges();
      const links = Array.from(fixture.nativeElement.querySelectorAll('.topic a')) as HTMLAnchorElement[];
      expect(links.length).toBe(4);
      expect(links.every(link => link.getAttribute('href')?.startsWith('/' + role + '/'))).toBe(true);
      const email = fixture.nativeElement.querySelector('.contact-button') as HTMLAnchorElement;
      expect(email.getAttribute('href')).toContain('mailto:nzoji.suporte@gmail.com?subject=');
      expect(fixture.nativeElement.querySelectorAll('details').length).toBeGreaterThan(0);
    });
  }
});
