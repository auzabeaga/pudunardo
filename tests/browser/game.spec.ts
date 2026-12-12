import { expect, test } from '@playwright/test';
import type Phaser from 'phaser';
import type { Campaign } from '../../src/game/systems/Campaign';

declare global {
  interface Window { __PUDU__:{campaign:Campaign;mode:string;action(name:string):void;game:Phaser.Game} }
}

test('menu, cinematic, movement, pause and checkpoint reload',async({page})=>{
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/?playtest');
  await expect(page.locator('canvas')).toBeVisible();
  await page.screenshot({path:'test-results/pudunardo-menu.png'});
  await page.getByRole('button',{name:'Nueva partida'}).click();
  await expect(page.locator('#caption')).toContainText('En algún rincón');
  await expect.poll(()=>page.evaluate(()=>window.__PUDU__.game.textures.get('pudunardo-sheet').getFrameNames().length)).toBe(60);
  await page.screenshot({path:'test-results/pudunardo-prologo.png'});
  await page.getByRole('button',{name:'Omitir prólogo'}).click();
  await expect(page.locator('#hud')).toBeVisible();
  await page.keyboard.down('Space');
  await page.waitForFunction(()=>window.__PUDU__.campaign.player.y<270);
  await page.keyboard.up('Space');
  const getSpriteFrame=()=>page.evaluate(()=>{
    const scene=window.__PUDU__.game.scene.getScene('platform');
    const sprite=scene.children.list.find(object=>(object as Phaser.GameObjects.Image).texture?.key==='pudunardo-sheet') as Phaser.GameObjects.Image;
    return Number(sprite?.frame.name);
  });
  await page.keyboard.down('KeyS');
  await expect.poll(getSpriteFrame).toBe(27);
  await page.screenshot({path:'test-results/pudunardo-agachado.png'});
  await page.keyboard.down('KeyA');
  await expect.poll(getSpriteFrame).toBe(33);
  await page.keyboard.up('KeyA');
  await page.keyboard.up('KeyS');
  await page.keyboard.down('KeyD');
  await expect.poll(()=>page.evaluate(()=>window.__PUDU__.campaign.player.x)).toBeGreaterThan(125);
  await page.keyboard.up('KeyD');
  await page.screenshot({path:'test-results/pudunardo-bosque.png'});
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading',{name:'El bosque espera'})).toBeVisible();
  await page.getByRole('button',{name:'Bitácora del Bosque'}).click();
  await expect(page.locator('.journal-entry img').first()).toHaveAttribute('src',/pudunardo-portrait/);
  await page.getByRole('button',{name:'Volver',exact:true}).click();
  await page.getByRole('button',{name:'Ajustes'}).click();
  await page.getByRole('button',{name:'Cambiar tecla: Interactuar'}).click();
  await page.keyboard.press('KeyF');
  await expect(page.getByRole('button',{name:'Cambiar tecla: Interactuar'})).toHaveText('F');
  await page.getByRole('button',{name:'Volver',exact:true}).click();
  await page.getByRole('button',{name:'Continuar',exact:true}).click();
  await page.evaluate(()=>{const p=window.__PUDU__.campaign.player;p.x=1058;p.y=296;p.vy=0;p.vx=0;});
  await page.keyboard.press('KeyF');
  await expect.poll(()=>page.evaluate(()=>window.__PUDU__.campaign.checkpoint?.id)).toBe('roots');
  await page.reload();
  await page.getByRole('button',{name:'Continuar',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>Math.round(window.__PUDU__.campaign.player.x))).toBe(1058);
  expect(errors).toEqual([]);
});

test('fox fight HUD, real headbutt input, transition, retry and completion',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('pudunardo.platform.progress.v1',JSON.stringify({
    checkpoint:'clearing',foxDefeated:false,completed:false,discoveries:['pudu'],
  })));
  await page.goto('/?playtest');
  await expect(page.locator('canvas')).toBeVisible();
  await page.getByRole('button',{name:'Continuar',exact:true}).click();
  await page.keyboard.down('KeyD');
  await expect(page.locator('#boss')).toBeVisible();
  await page.keyboard.up('KeyD');
  await page.waitForFunction(()=>window.__PUDU__.campaign.boss?.state==='tell',undefined,{timeout:12000});
  await page.screenshot({path:'test-results/pudunardo-zorro.png'});
  // Prepare a visible vulnerability window at fighting range; the attack still goes through real keys.
  await page.evaluate(()=>{
    const {player,boss}=window.__PUDU__.campaign;
    Object.assign(boss!,{state:'recover',timer:5,x:3808,vx:0,health:8});
    Object.assign(player,{x:3770,y:310,vx:0,vy:0,facing:1});
  });
  await page.keyboard.down('KeyJ');
  await page.waitForTimeout(570);
  await page.keyboard.up('KeyJ');
  await expect.poll(()=>page.evaluate(()=>window.__PUDU__.campaign.boss?.health)).toBe(6);
  await expect.poll(()=>page.evaluate(()=>window.__PUDU__.campaign.boss?.phase)).toBe(1);
  await page.evaluate(()=>{window.__PUDU__.campaign.player.health=0;});
  await expect(page.getByRole('heading',{name:'Volver al refugio'})).toBeVisible();
  await page.getByRole('button',{name:'Reintentar'}).click();
  await expect.poll(()=>page.evaluate(()=>window.__PUDU__.campaign.player.x)).toBe(3480);
  await page.evaluate(()=>{
    const campaign=window.__PUDU__.campaign;
    campaign.bossDefeated=true;
    campaign.player.x=4175;
  });
  await expect(page.getByRole('heading',{name:'Más allá del claro'})).toBeVisible();
  await page.getByRole('button',{name:'Ir al capítulo 2'}).click();
  await expect(page.locator('#hud')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__PUDU__.campaign.number)).toBe(2);
  await page.keyboard.down('KeyD');
  await expect.poll(()=>page.evaluate(()=>window.__PUDU__.campaign.player.x)).toBeGreaterThan(120);
  await page.keyboard.up('KeyD');
  await page.screenshot({path:'test-results/pudunardo-lluvia.png'});
});

test('chapter three has a friendly guide and completes the story on touch screens',async({browser})=>{
  const context=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
  try {
    const page=await context.newPage();
    const errors:string[]=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.addInitScript(()=>localStorage.setItem('pudunardo.platform.progress.v2',JSON.stringify({
      level:2,checkpoint:'guardian-den',bossDefeated:true,chapterCleared:true,discoveries:['pudu','puma'],
    })));
    await page.goto('/?playtest');
    await page.getByRole('button',{name:'Continuar',exact:true}).tap();
    await expect(page.locator('#hud')).toBeVisible();
    await expect.poll(()=>page.evaluate(()=>window.__PUDU__.campaign.number)).toBe(3);
    const right=page.getByRole('button',{name:'Mover a la derecha'});
    await expect(right).toBeVisible();
    expect(await right.evaluate(button=>button.dispatchEvent(new Event('contextmenu',{bubbles:true,cancelable:true})))).toBe(false);
    const bounds=(await right.boundingBox())!;
    const cdp=await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:bounds.x+bounds.width/2,y:bounds.y+bounds.height/2}]});
    await expect.poll(()=>page.evaluate(()=>window.__PUDU__.campaign.player.x)).toBeGreaterThan(130);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await expect.poll(()=>page.evaluate(()=>window.__PUDU__.campaign.guide?.joined)).toBe(true);
    await page.screenshot({path:'test-results/pudunardo-miga-movil.png'});
    await page.getByRole('button',{name:'Pantalla completa',exact:true}).tap();
    await expect(page.getByRole('button',{name:'Salir de pantalla completa'})).toBeVisible();
    await page.getByRole('button',{name:'Salir de pantalla completa'}).tap();
    await page.evaluate(()=>{
      const campaign=window.__PUDU__.campaign;
      campaign.bossDefeated=true;
      Object.assign(campaign.player,{x:campaign.level.exit+1,y:310,vx:0,vy:0});
    });
    await page.getByRole('button',{name:'Omitir desenlace'}).tap();
    await expect(page.getByRole('heading',{name:'De vuelta en casa'})).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('the complete cinematic reaches the forest with the network offline after loading',async({page,context})=>{
  test.setTimeout(65000);
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/?playtest');
  await expect(page.locator('canvas')).toBeVisible();
  await context.setOffline(true);
  await page.getByRole('button',{name:'Nueva partida'}).click();
  await expect(page.locator('#caption')).toContainText('Pero aquella noche',{timeout:30000});
  await expect(page.locator('#caption')).toContainText('Al amanecer',{timeout:18000});
  await expect(page.locator('#hud')).toBeVisible({timeout:12000});
  await page.keyboard.down('KeyD');
  await expect.poll(()=>page.evaluate(()=>window.__PUDU__.campaign.player.x)).toBeGreaterThan(105);
  await page.keyboard.up('KeyD');
  expect(errors).toEqual([]);
});
