import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("a rota inicial mantém o protótipo disponível", async ({page}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", {name: "Seu repertório"})).toBeVisible();
});

for (const width of [320, 1280]) {
  test(`componentes e acessibilidade em ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 800});
    await page.goto("/design-system");
    const search = page.getByRole("searchbox");
    const cards = page.getByRole("button", {name: /músicas?/});
    await expect(cards).toHaveCount(3);
    await search.fill("acustico");
    await expect(cards).toHaveCount(1);
    await search.press("Tab");
    await page.keyboard.press("Tab");
    await expect(cards).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("listitem")).toHaveCount(2);
    await search.fill("zzz");
    await expect(page.getByText("Nenhuma playlist encontrada.")).toBeVisible();
    await page.getByRole("button",{name:"Restaurar exemplo"}).click();
    const more = page.getByRole("button",{name:"Aumentar fonte"});
    for (let i=0; i<10; i++) await more.click();
    await expect(more).toBeDisabled();
    await expect(page.getByRole("region",{name:/Trecho/})).toHaveCSS("font-size","40px");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const {violations} = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
    expect(violations.map(v=>[v.id, v.nodes.map(n=>n.target)])).toEqual([]);
  });
}
