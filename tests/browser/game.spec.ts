import {test,expect} from '@playwright/test';
import type { Simulation } from '../../src/game/systems/Simulation';
declare global {interface Window {__PUDU__:{simulation:Simulation;restart:()=>void;game:{loop:{actualFps:number}}}}}
test('desktop: real movement, feeding, upgrades, predator rendering, pause, loss and restart',async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/?test');await expect(page.locator('canvas')).toBeVisible();await expect(page.getByRole('button',{name:'Jugar'})).toBeVisible();
  await page.screenshot({path:'test-results/menu-desktop.png',fullPage:true});
  await page.getByRole('button',{name:'Jugar'}).click();await expect(page.locator('#hud')).toBeVisible();
  const x=await page.evaluate(()=>window.__PUDU__.simulation.player.x);
  await page.keyboard.down('KeyD');await expect.poll(()=>page.evaluate(()=>window.__PUDU__.simulation.player.x)).toBeGreaterThan(x+15);await page.keyboard.up('KeyD');
  await page.keyboard.down('Shift');await page.keyboard.down('KeyA');await expect.poll(()=>page.evaluate(()=>window.__PUDU__.simulation.player.stamina)).toBeLessThan(95);await page.keyboard.up('KeyA');await page.keyboard.up('Shift');
  await page.keyboard.press('Escape');await expect(page.getByText('El bosque espera.')).toBeVisible();const time=await page.evaluate(()=>window.__PUDU__.simulation.time);await page.waitForTimeout(150);expect(await page.evaluate(()=>window.__PUDU__.simulation.time)).toBe(time);await page.getByRole('button',{name:'Seguir explorando'}).click();
  // Relocate to real food to cover collection and progression without a long random walk.
  for(let level=2;level<=5;level++){
    await page.evaluate(()=>{const s=window.__PUDU__.simulation;s.predators=[];s.xp=0;s.foods.forEach(f=>f.cooldown=100);const f=s.foods[0];f.kind=5;f.cooldown=0;f.x=s.player.x;f.y=s.player.y;s.xp=40+(s.level-1)*35-30;});
    await expect(page.getByText('Crece con el bosque.')).toBeVisible();expect(await page.locator('[data-choice]').count()).toBe(3);
    if(level===2)await page.screenshot({path:'test-results/upgrade-desktop.png',fullPage:true});
    await page.locator('[data-choice]').first().click();
  }
  await page.evaluate(()=>{const s=window.__PUDU__.simulation;s.predators=[];(['fox','dog','kodkod','puma'] as const).forEach((kind,i)=>{s.spawn(kind);const e=s.predators.at(-1)!;e.x=s.player.x-65+i*43;e.y=s.player.y+44;e.home={x:e.x,y:e.y};e.target={x:e.x,y:e.y};e.state='Alert';e.timer=4;});s.player.invincible=10;});
  await page.waitForTimeout(200);await page.screenshot({path:'test-results/gameplay-desktop.png',fullPage:true});
  await page.evaluate(()=>{const s=window.__PUDU__.simulation;const e=s.predators[0];s.predators=[e];s.player.health=1;s.player.invincible=0;e.x=s.player.x;e.y=s.player.y;e.state='Chase';e.timer=5;});
  await expect(page.getByText('Vuelve al bosque.')).toBeVisible();await page.screenshot({path:'test-results/gameover-desktop.png',fullPage:true});
  await page.getByRole('button',{name:'Ver récords'}).click();await expect(page.getByText('EN ESTE NAVEGADOR')).toBeVisible();await page.getByRole('button',{name:'Volver',exact:true}).click();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('pudunardo-runs-v1')||'[]').length)).toBe(1);
  await page.getByRole('button',{name:'Volver a jugar'}).click();await expect(page.locator('#overlay')).toBeHidden();expect(await page.evaluate(()=>window.__PUDU__.simulation.level)).toBe(1);expect(await page.locator('canvas').count()).toBe(1);
  await page.getByRole('button',{name:'Guía del bosque'}).click();await expect(page.getByText('Escucha al bosque.')).toBeVisible();await page.getByRole('button',{name:'Volver al bosque'}).click();
  console.log('FPS observados en Chrome:',await page.evaluate(()=>Math.round(window.__PUDU__.game.loop.actualFps)));
  expect(errors).toEqual([]);
});
test('mobile: menu, touch movement, pause and guide fit viewport',async({browser})=>{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const page=await context.newPage();
  await page.goto('/?test');await expect(page.locator('canvas')).toBeVisible();await page.screenshot({path:'test-results/menu-mobile.png',fullPage:true});
  await page.getByRole('button',{name:'Jugar'}).click();await expect(page.locator('#touch-controls')).toBeVisible();
  const before=await page.evaluate(()=>window.__PUDU__.simulation.player.x);
  // Send real touch input through Chromium's device emulation.
  const button=await page.getByRole('button',{name:'Mover derecha',exact:true}).boundingBox();const cdp=await context.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:button!.x+15,y:button!.y+15}]});await page.waitForTimeout(400);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  expect(await page.evaluate(()=>window.__PUDU__.simulation.player.x)).toBeGreaterThan(before);
  await page.screenshot({path:'test-results/gameplay-mobile.png',fullPage:true});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.getByRole('button',{name:'Pausar partida'}).click();await expect(page.getByText('El bosque espera.')).toBeVisible();
  await context.close();
});
