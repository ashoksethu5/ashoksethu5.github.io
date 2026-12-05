# Squarespace main page

Self-contained HTML for the RefinishPro job scheduler **main board**. Drop it into Squarespace without running Next.js.

## Drop into Squarespace

1. In Squarespace, edit the page (or add a blank page for `/jobscheduler`).
2. Add a **Code** block. Turn **Markdown** off if that toggle exists.
3. Open `squarespace/main-page.html` and copy everything between `<!-- SQUARESPACE START -->` and `<!-- SQUARESPACE END -->`.
4. Paste it into the Code block and save.

If the board renders without buttons working, Squarespace stripped the script. Then:

1. Keep the `<style>` and `<div id="rp-scheduler">…</div>` in the Code block.
2. Copy the `<script>…</script>` into **Settings → Developer Tools → Code Injection → Footer**.

Also add this to **Code Injection → Header** so fonts load if the script cannot inject them:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;1,600&family=Source+Sans+3:wght@400;500;600;700&display=swap" rel="stylesheet">
```

## What this embed does

The main board only: revenue KPIs, today’s shop/field work, unscheduled jobs, at-risk delivery dates, the Mon–Fri calendar, **Run estimator**, and **New L1 quote**. Sample Detroit jobs load on first visit. Data stays in this browser’s local storage.

Click a job to change its L1–L5 state. Complete (L5 + all paid) jobs stay frozen.

## Preview locally

Open `squarespace/main-page.html` in a browser, or with the Next app running visit `/squarespace-main.html`.
