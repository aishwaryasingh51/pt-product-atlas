# ParkerTools Product Atlas

**Live site: https://aishwaryasingh51.github.io/pt-product-atlas/**

An unofficial learning guide to the product range sold by [ParkerTools](https://www.parkertools.co.uk/) (UK trade supplier of tools, fixings and site consumables), written for someone new to the trade who handles enquiries and purchase orders.

Browse the 13 ranges and 182 product types, see what each product is and what its specifications mean, decode an enquiry line such as `M12 x 75 HT bolts 8.8 BZP x 200`, and look up any range, product, variation, brand or trade term in the glossary.

**Not affiliated with or endorsed by ParkerTools.** Built only from publicly available information: category names and links from parkertools.co.uk (product photos are linked from that site, not copied), plus general trade knowledge written in our own words. Always check specs on the live site or with the supplier before ordering.

## Opening it
- **Online:** https://aishwaryasingh51.github.io/pt-product-atlas/
- **Offline:** download the repository and double-click `index.html`. Everything except the product photos works without internet.

## What is in it
- **Home:** map of all ranges
- **Product pages:** specs explained with examples, what to confirm before ordering, how it is sold, types, jargon
- **Brands:** what each brand makes and which products it appears in
- **Decode:** paste an enquiry or PO line and each part is explained
- **Glossary:** every range, product, variation, brand, trade term and alternative name, A–Z

Notes and "learned" ticks are saved in your own browser only.

## Editing content
Content lives in `data/groups/*.json`. After editing, rebuild and check:

    node scripts/build_catalogue.mjs
    node scripts/check.mjs
    node scripts/decoder-test.mjs

`check.mjs` validates the data; `decoder-test.mjs` runs realistic enquiry lines through the decoder.
