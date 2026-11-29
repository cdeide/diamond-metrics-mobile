const { chromium } = require('playwright');
const fs = require('node:fs');
(async () => {
  const {createGamePreviewSlate} = await import(process.cwd()+'/src/services/game-preview.js');
  const slate = createGamePreviewSlate();
  const team = (id, city, name, abbreviation, league, division) => ({id:String(id),city,name,abbreviation,league,division,logo_url:'https://www.mlbstatic.com/team-logos/'+id+'.svg'});
  const teams = [team(112,'Chicago','Cubs','CHC','National','Central'),team(136,'Seattle','Mariners','SEA','American','West'),team(111,'Boston','Red Sox','BOS','American','East'),team(119,'Los Angeles','Dodgers','LAD','National','West')];
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    const page = await browser.newPage({viewport:{width:430,height:820},deviceScaleFactor:1.5,colorScheme:'dark'});
    page.setDefaultTimeout(20000);
    await page.addInitScript(() => {
      localStorage.setItem('@diamond-metrics/auth-preferences-v1',JSON.stringify({setupComplete:true,mode:'guest'}));
    });
    await page.route('http://localhost:8000/**', async route => {
      const path=new URL(route.request().url()).pathname;
      let data;
      if(path.startsWith('/games')) data=slate;
      else if(path==='/teams/') data=teams;
      else if(path==='/teams/112') data=teams[0];
      else if(path==='/teams/112/roster') data=[{id:'demo-1',first_name:'Sample',last_name:'Hitter',position:'OF',batting_stats:{season:2026,games_played:89,home_runs:16,ops:.832}},{id:'demo-2',first_name:'Sample',last_name:'Pitcher',position:'P',pitching_stats:{season:2026,games_played:20,strikeouts:94,era:3.21}}];
      else data=[];
      await route.fulfill({json:data,headers:{'access-control-allow-origin':'*'}});
    });
    await page.goto('http://localhost:8091');
    await page.getByText('Chicago Cubs',{exact:true}).first().waitFor();
    await page.evaluate(()=>document.fonts.ready);
    await page.waitForTimeout(1500);
    fs.mkdirSync('screens',{recursive:true});
    await page.screenshot({path:'screens/scoreboard.png'});
    await page.getByText('Chicago Cubs',{exact:true}).first().click();
    await page.getByText('The identity. The talent. The numbers.').waitFor();
    await page.waitForTimeout(750);
    await page.screenshot({path:'screens/team-profile.png'});
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
