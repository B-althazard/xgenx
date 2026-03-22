import { getState, updateSetting } from '../store.js';
import { showModal } from './modal.js';

export function showBridgeInstall() {
  showModal(`
    <div class="section">
      <div class="section__label">Bridge</div>
      <h2>Bridge Not Detected</h2>
      <p class="muted">The Venice Bridge UserScript is required to generate images.</p>
      <ol>
        <li>Install Violentmonkey</li>
        <li>Install the bridge userscript</li>
        <li>Keep Venice.ai open in a tab</li>
        <li>Press Generate again</li>
      </ol>
      <div class="button-row">
        <a class="button button--primary" href="https://violentmonkey.github.io/get-it/" target="_blank" rel="noreferrer">Install Violentmonkey</a>
        <a class="button" href="./userscript/xgen-venice-bridge.user.js" target="_blank" rel="noreferrer">Install Bridge Script</a>
        <button class="button" data-close-modal>Not now</button>
      </div>
    </div>
  `);
}

export function openSettings() {
  const state = getState();
  const { modal } = showModal(`
    <div class="settings-sheet">
      <div class="section__label">Settings</div>
      <h2>Appearance</h2>
      <div class="field-grid">
        <label>Theme<select data-setting="theme"><option value="dark">Dark</option><option value="light">Light</option></select></label>
      </div>
      <h2>Generation</h2>
      <div class="field-grid">
        <label>Default Model<select data-setting="selectedModel"><option value="chroma1-hd">Chroma1-HD</option></select></label>
        <label>Default Aspect Ratio<select data-setting="defaultAspectRatio"><option>2:3</option><option>1:1</option><option>3:2</option></select></label>
        <label>Realism Mode<select data-setting="realismMode"><option value="auto">Auto</option><option value="studio">Studio</option><option value="social">Social / Amateur</option><option value="editorial">Editorial</option></select></label>
        <label>Negative Prompt Mode<select data-setting="negativeMode"><option value="none">None</option><option value="minimal">Minimal</option><option value="repair">Repair</option></select></label>
      </div>
      <h2>Form Data</h2>
      <div class="field-grid">
        <label>Enable Addon File<select data-setting="addonEnabled"><option value="true">On</option><option value="false" selected>Off</option></select></label>
      </div>
      <h2>Bridge</h2>
      <div class="section status-banner ${state.app.bridgeDetected ? '' : 'status-banner--warning'}">
        <div>UserScript status: ${state.app.bridgeDetected ? '✓ Connected' : '⚠ Not detected'}</div>
        <button class="button" data-open-bridge>Open Bridge Install Guide</button>
      </div>
      <h2>Advanced</h2>
      <div class="button-row">
        <button class="button" data-reset-all>Reset All Local Data</button>
      </div>
      <div class="button-row" style="margin-top:16px;">
        <button class="button" data-close-modal>Close</button>
      </div>
    </div>
  `);
  modal.querySelectorAll('[data-setting]').forEach((select) => {
    select.value = state.settings[select.dataset.setting];
    select.onchange = () => updateSetting(select.dataset.setting, select.value);
  });
  modal.querySelector('[data-open-bridge]').onclick = showBridgeInstall;
}
