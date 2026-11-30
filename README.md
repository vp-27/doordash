# DoorDash Grocery presentation demo

Open `index.html` in a browser to run the demo offline. For Vercel, import the project root as a static site or run `vercel --prod` from this folder. The included `vercel.json` selects the Other preset and serves the static files directly. The demo uses local assets and has no backend or payment flow. [Vercel static project configuration](https://vercel.com/docs/project-configuration/vercel-json)

## Run of show

Allow about 75 seconds for the live demo within the team’s 10–15 minutes. Open the demo at its base URL. Move through the current experience and the two phases with the slider. The same cart carries across the presentation views.

1. **Current experience.** Type `bananas` and press Enter. Add the ShopRite banana bunch. Show the stockout risk in the cart and point out the nearby stores the customer could browse, including the existing DashMart.
2. **Phase 1 (short term).** DoorDash proposes moving the bananas from ShopRite to Costco and shows the revised ETA. Approve the plan to show both stores in the cart.
3. **Phase 2 (long term).** The pilot adds the same banana bunch to DashMart inventory. Approve the DashMart plan and use **Review checkout** to show the planned sources. **Place demo order** ends the simulation.
4. **Compare alternatives.** Select **Auto-route** to show the automatic Costco assignment and discuss the loss of store choice and loyalty benefits. Then select **Expand DashMart first** to show the cost of committing to inventory and facilities before validating demand.

In PowerPoint, keep the recommendation and trade-off visible on each slide. Hyperlink an **Open grocery demo** button on slide 13 to the deployed base URL. Put that URL in the notes on both slides. A direct link ending in `?stage=phase-2` opens the Phase 2 screen with a fresh cart. For the live walkthrough, use the same tab so the basket carries across phases.

## Draft notes for PowerPoint

### Slide 13 — Pilot advance basket planning

Our first recommendation addresses the reliability and profitable growth issues on slide 3. DoorDash already offers search across merchants, lets customers add products from nearby stores before checkout, and matches grocery orders with an opted-in shopper. We propose having DoorDash evaluate the whole basket before dispatch. The system would prefer a viable one-store order, flag likely stockouts, and propose a nearby backup only if the expected benefit justifies the stop. In the demo, the shopper would pick up the same banana bunch at Costco and the remaining items at ShopRite. The customer sees the source and revised delivery estimate and can approve or keep the original store. Live rollout would depend on inventory freshness, matching pack sizes, and retailer eligibility. [DoorDash multi-store ordering](https://about.doordash.com/en-us/news/doordash-features-to-shop-and-save), [DoorDash grocery shopper matching](https://help.doordash.com/en-us/consumers/article/doordash-customer-grocery-orders)

Start in dense delivery zones with participating retailers and compare performance with similar orders using the current flow. Measure complete-order rate, missing-item refunds, extra shopping and driving time, and contribution per order. Expand only where the reliability gain justifies the incremental fulfillment cost. An alternative is to assign the store and route automatically through one checkout. It saves a decision. Customers lose the ability to choose a preferred store, earn its loyalty rewards where eligible, or reject a longer route. Retaining approval protects the customer’s choice while giving DoorDash an opportunity to learn which plans customers accept.

### Slide 14 — Expand DashMart where the pilot supports it

The Phase 1 pilot would reveal which items repeatedly go unfilled, where demand clusters, and how much backup stops cost. During months 1–3, collect those signals by item and area. During months 4–8, compare underserved markets and assess costs to stock the recurring items at an existing DashMart or open a new location. During months 9–12, prioritize only inventory and locations with evidence of reliable demand and a credible contribution after labor, rent, inventory carrying costs, and spoilage. The banana at DashMart illustrates the consequence for the customer. Actual stocking should follow the volume and economics of each item. [DoorDash on DashMart fulfillment](https://about.doordash.com/en-us/news/doordash-unveils-dashmart-fulfillment-services)

Opening DashMart locations first could improve direct inventory control sooner, but commits capital and labor before DoorDash has learned where retailer stockouts translate into sustained demand. The staged approach uses existing retailer ties and the Dasher network for the first phase, then adds DoorDash-managed inventory selectively. This connects the resource-based analysis to Porter’s strategic trade-off. Better reliability may reduce switching, while disciplined site selection limits fixed costs that could erode the economics of grocery expansion.

## Photos

Drop originals into the relevant folder under `assets/products/`. The storefront loads the selected product WebPs. Original uploads can keep their names. The DoorDash wordmark was supplied with the project. ShopRite, Costco, and ACME marks come from the supplied screenshots. The strategy panels reuse the PowerPoint’s paper texture and palette. [DashMart mark via Mochidoki](https://mochidoki.com/pages/store-locator)
