import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('resident flow has one assistance request and no channel-selection checkbox',()=>{assert.equal((html.match(/id="help"/g)||[]).length,1);assert.equal((html.match(/id="assisted"/g)||[]).length,0);assert.ok(html.includes('id="assistance-list"'));});
test('project background is absent from user navigation; contextual help remains accessible',()=>{assert.ok(!html.includes('id="about"'));assert.ok(!html.includes('data-tab="about"'));assert.ok(html.includes('<summary aria-label='));assert.ok(html.includes('class="skip-link"'));});
test('public noticeboard print excludes household assistance list',()=>{const css=readFileSync(new URL('../src/style.css',import.meta.url),'utf8');assert.ok(css.includes('body.print-board .assistance-panel{display:none!important}'));});

test('storage context is explained once beside reservations, not in the homepage introduction',()=>{assert.ok(!html.includes('Stored on this device'));assert.ok(!html.includes('Reservations saved on this device'));assert.equal((html.match(/Reservations are saved in this browser/g)||[]).length,1);});
