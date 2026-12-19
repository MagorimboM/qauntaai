# Quanta launch to-do

Tick a box with `[x]`. Work top to bottom: items 1 and 2 unblock the rest.

---

## 1. Bill of quantities: Download PDF (front end and back end)

**Back end (NestJS)**

- [x ] Choose how to build the PDF (for example `pdfkit`, or HTML to PDF with Puppeteer) and install it with `bun add`
- [x ] Add `GET /companies/:companyId/projects/:projectId/bill-of-quantities/pdf`
- [x ] Check the user may read this project (same guard as the takeoff endpoints)
- [ ] Build the PDF content:
  - [ ] Header: client name, building class, site class, wind class, address
  - [ ] Line items grouped by category (recipe, measurement, unit, location, notes)
  - [ ] Overall summary: materials, labour and overheads totalled with `aggregateQuantities`
  - [ ] Date generated, and company name or logo
- [ ] Return it as `application/pdf` with `Content-Disposition: attachment; filename="<project>-bill-of-quantities.pdf"`
- [ ] Test: empty takeoff, a line with no recipe, a long takeoff over several pages

**Front end (React)**

- [ ] Add `downloadBillOfQuantitiesPdf({ companyId, projectId })` to the takeoff `api.ts` (response type `blob`)
- [ ] Turn the Download PDF button on in `BillOfQuantsPage.tsx`, and remove its TODO and `disabled`
- [ ] Save unsaved edits before downloading, so the PDF matches the screen
- [ ] Show the loading overlay while the file builds, and handle a failure
- [ ] Trigger the browser download from the blob (object URL, then revoke it)

---

## 2. Upload document: uploaded documents don't show

- [ ] Find the cause: does `UploadModalComp` succeed, and does `getFiles` return the new file?
- [ ] Check the upload sends the right `documentType` (`projectDocument` is the only type the View documents modal lists now)
- [ ] After each successful upload, re-fetch the documents and show the new file's details (name, type, size, date uploaded)
- [ ] Give `UploadModalComp` an `onUploaded` callback, and have the page and `FileModalComp` reload on it
- [ ] Show success and error feedback after an upload
- [ ] Restyle `UploadModalComp` and `ViewFileModalComp` in the dark theme
- [ ] Test: upload, then open View documents straight away. Upload twice. Upload a file that is too big or the wrong type

> TODO from earlier: `getFiles` returns every file's full bytes in one response. Change it to send a link per document and load the file when it is opened.

---

## 3. Quantity takeoff header: project details

- [ ] **Back end:** return `clientName`, `buildingClass`, `siteClass`, `windClass` and `address` with the takeoff (or add a project details endpoint)
- [ ] **Front end:** add these fields to the response contract
- [ ] Fill `projectInfo` in `BillOfQuantsPage.tsx` from the response and delete `NO_PROJECT_INFO`
- [ ] Check the `Site class …` and `Wind class …` text, and the placeholders when a value is missing
- [ ] Test: a project with all fields, and one with some missing

---

## 4. Recipes

### 4a. Recipes created in the bill of quantities don't appear on the Recipes page

- [ ] Reproduce it: create a recipe from the add row, then open the Recipes page
- [ ] Find the cause. Check each of these:
  - [ ] Is it saved against the wrong scope (company or project)?
  - [ ] Does the Recipes list endpoint filter it out?
  - [ ] Is the Recipes page showing stale data because it doesn't re-fetch?
- [ ] Fix the endpoint or the page, then test both directions (create in the takeoff and see it in Recipes, and the reverse)

### 4b. Required class fields when creating a recipe

- [ ] **Back end:** add endpoints for the lists, and drive them from the database:
  - [ ] Categories
  - [ ] Building classes
  - [ ] Site classes
  - [ ] Wind classes
- [ ] **Back end:** make building class, site class and wind class **required** in the create-recipe validation (DTO), and reject a recipe without them
- [ ] **Front end:** replace the free-text fields with dropdowns that load from those endpoints, in both the Recipes page form and the takeoff `CreateRecipeModal`
- [ ] Mark the fields as required, with an error message when empty
- [ ] Category list comes from the back end, not a fixed list in the code
- [ ] Check that existing recipes without these values still open, and decide how to migrate them
- [ ] Check editing a recipe's classes too (needs a back-end edit)

> Also still open from earlier: `buildingClassNames` / `siteClassNames` on recipes, labour and overheads in the recipe response, and the Duplicate call.

---

## 5. Settings page: documents

- [ ] **View:** list the company's documents in the settings page
- [ ] **Read:** open a document and read it through (a viewer for PDF or text, not only a download)
- [ ] **Delete:** delete a document, with a confirm dialog
- [ ] **Replace:** upload a new file in place of an existing one (keep the same document entry, or delete and re-add it)
- [ ] Check permissions: who in the company may delete or replace documents
- [ ] Refresh the list after every delete or replace
- [ ] Test: delete one, replace one, then check the AI assistant no longer reads the deleted one

---

## 6. Before the team launch

- [ ] Run `tsc` and the linter over everything restyled (I only parse-checked)
- [ ] Look at every page in the browser: takeoff, recipes, dashboard, settings, sidebar, workspace switcher, AI assistant
- [ ] Put the logo files in `public/` and swap in the new `index.html`
- [ ] Delete the unused takeoff files (listed earlier)
- [ ] Commit on a branch such as `feat/dark-gold-ui-restyle` and open a pull request
