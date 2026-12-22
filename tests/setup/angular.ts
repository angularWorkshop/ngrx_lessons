// Angular in Vitest without the Angular CLI: templates are compiled at runtime (JIT),
// TestBed gets a browser testing platform, and every test starts with a fresh module.
import '@angular/compiler';
import { getTestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';

getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting());

afterEach(() => {
  getTestBed().resetTestingModule();
});
