import { getState, updateTheme } from '../store.js';
import { openSettings } from './bridgeInstall.js';

export function renderTopBar() {
  const state = getState();
  const topBar = document.getElementById('top-bar');
  const titles = { home: 'Home', creationKit: 'Creation Kit', xgen: 'xGEN' };
  topBar.className = 'top-bar';
  topBar.innerHTML = `
    <button class="icon-button" data-go-home aria-label="Go home">
      <span class="brandmark"><span class="brandmark__stack"><span class="brandmark__ghost brandmark__ghost--1">x</span><span class="brandmark__ghost brandmark__ghost--2">x</span><span class="brandmark__x">x</span></span><span class="brandmark__gen">.GEN</span></span>
    </button>
    <div class="page-title">${titles[state.app.currentPage] || 'x.GEN'}</div>
    <button class="theme-toggle" data-toggle-theme aria-label="Toggle theme">${state.settings.theme === 'dark' ? '☀' : '☾'}</button>
    <button class="icon-button" data-open-settings aria-label="Settings">⚙</button>
  `;
  topBar.querySelector('[data-go-home]').onclick = () => { window.location.hash = '#home'; };
  topBar.querySelector('[data-toggle-theme]').onclick = () => updateTheme(state.settings.theme === 'dark' ? 'light' : 'dark');
  topBar.querySelector('[data-open-settings]').onclick = () => openSettings();
}
