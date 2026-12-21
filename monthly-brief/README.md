# Monthly documentation review

[Build a report](https://lattivane.com/brief/en) · [Русская версия](https://lattivane.com/brief/ru)

1. Select networks and a review question. Under Monthly review, save a JSON baseline locally. Keep a copy of the selection link.
2. After a dataset update, reopen the link and choose the previous JSON file. The browser compares network labels and source URLs. The file stays local.
3. Check each highlighted source manually. The same URL can contain revised content. A stage change takes precedence over a simultaneous URL change. Selection changes are separate from rollout changes.
4. Save the new baseline. A repeated snapshot date alone is not evidence of a recent review.

Run `node test.cjs` with Node 18 or later. No dependencies or network. A useful first contribution is a fixture showing a renamed ticker with the old and new labels preserved as separate records. Please keep examples synthetic.

## Monthly team research template

Period and snapshot dates · networks in scope · releases since previous check · dated public source for each claim · account type and deployment environment · remaining vendor questions · reviewer and next check date.

Do not infer safety from the stage. A report request is nonbinding. No recurring payment is enabled.
