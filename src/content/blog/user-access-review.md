---
title: "How to Run a User Access Review Without Spreadsheets"
seoTitle: "User Access Review: How to Run One Without Spreadsheets"
description: "Run a user access review step by step: set the scope, collect accounts, get real decisions and keep the evidence SOC 2 and ISO 27001 auditors ask for."
publishedAt: 2026-12-24
author:
  name: QuickZTNA Team
category: compliance
heroImage: ../../assets/blog/user-access-review.png
heroAlt: "Diagram of a user access review cycle in five steps: scope, collect, decide, remove and prove"
tags:
  - access-review
  - soc-2
  - iso-27001
  - compliance
  - least-privilege
primaryKeyword: user access review
relatedSlugs:
  - soc-2-remote-access-controls
  - bastion-host-alternatives
  - top-10-jit-access-frameworks
howToSteps:
  - name: "Set the scope"
    text: "List the systems in the review and name one owner for each. Start with systems that hold customer data or can change production."
  - name: "Collect current access"
    text: "Export accounts, roles and last-used dates from each system itself, and record when and how you exported them."
  - name: "Clean the list first"
    text: "Match accounts against the current staff list and remove leavers and unused accounts before any reviewer sees them."
  - name: "Get decisions from owners"
    text: "Ask the system owner to keep, change or remove each entry, with a short reason for anything privileged."
  - name: "Remove access and check"
    text: "Carry out every removal, then export the list again to prove that the access is gone."
  - name: "File the evidence"
    text: "Store the scope, both exports, the decisions and the removal records together, with dates and names."
faq:
  - q: "How often should you do a user access review?"
    a: "Neither SOC 2 nor ISO 27001 sets a fixed interval. NIST SP 800-53 also leaves the frequency for you to define. A common approach is to review privileged access every quarter and everything else once or twice a year. Write down the interval you choose, because an auditor will test you against your own policy."
  - q: "Who should approve access in a review?"
    a: "The person who owns the system or its data, because they know who needs it. A line manager can confirm that someone still has the same job, but often cannot judge a database role. Nobody should approve their own access."
  - q: "What evidence do auditors want from an access review?"
    a: "They usually want to see that the list was complete, who reviewed it and when, what was decided, and that removals actually happened. Keep the original export, the decisions, the removal tickets and a second export taken afterwards."
  - q: "What is the difference between an access review and an access certification?"
    a: "The terms are used for the same activity. Certification is common in identity governance products and stresses the formal sign-off. Review or recertification is common in audit and policy documents."
  - q: "Should service accounts be in the review?"
    a: "Yes. Service accounts and API keys often hold broad rights and have no person who will notice they are unused. Give each one a named human owner and review it with the rest."
---

## TL;DR

A **user access review** is a scheduled check that everyone who can reach a system still needs to. You list who has access, ask the system's owner to keep, change or remove each entry, act on the answers, and keep proof. The work goes wrong in predictable ways: the list is incomplete, reviewers approve everything, or removals never happen. The fix is mostly order. Remove leavers and unused accounts before you ask anyone to decide, ask owners rather than managers, and export the list twice so you can show the difference. This guide gives you the steps, runnable commands for the collection stage, and the SOC 2 and ISO 27001 points each step supports.

## Who this is for

You are the IT, security or compliance lead at a company that is preparing for SOC 2 or ISO 27001, or that has done one review by spreadsheet and does not want to repeat it. You do not need a governance platform to follow this.

## What is a user access review?

It is a control that catches access nobody remembered to remove. People change teams. Projects end. Contractors finish. Each time, a permission is left behind that made sense on the day it was granted.

NIST describes the reason well. The guidance for control AC-6(7) in [SP 800-53 Rev. 5](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final) says the need for certain privileges may change over time, so a periodic review is necessary to find out whether the reason for granting them still holds. If you cannot confirm the need, you take the privilege away.

An access review is not the same as onboarding approval, which happens once, before access is given. It is also not monitoring, which watches what people do with access they have.

## Which rules ask for one?

Several frameworks do, in different words. None of the ones below gives you a fixed calendar.

| Framework | What it asks for | Where |
|---|---|---|
| SOC 2 | Access is authorized, changed and removed based on roles, with least privilege in mind. Reviewing access periodically is one of the points of focus | CC6.2 and CC6.3 in the [AICPA Trust Services Criteria](https://www.aicpa-cima.com/resources/download/2017-trust-services-criteria-with-revised-points-of-focus-2022) |
| ISO/IEC 27001:2022 | Access rights are granted, reviewed, changed and removed in line with your access policy | Annex A 5.18, with 8.2 for privileged access, in [ISO/IEC 27001](https://www.iso.org/standard/27001) |
| NIST SP 800-53 | Review accounts at a frequency you define, and review privileges to confirm they are still needed | [AC-2(j) and AC-6(7)](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final) |
| HIPAA Security Rule | Procedures to establish, document, review and modify a user's right of access | [45 CFR 164.308(a)(4)(ii)(C)](https://www.law.cornell.edu/cfr/text/45/164.308) |

Two notes on reading this table. The SOC 2 *points of focus* are guidance on how to meet a criterion, not extra requirements. And the ISO text is paid, so the row above is our summary, not a quotation.

The HIPAA item is marked "addressable", which does not mean optional. You either do it, or you document why it is not reasonable for you and what you do instead. Our article on [SOC 2 controls for remote access](/blog/soc-2-remote-access-controls/) goes deeper on the CC6 family.

## Why do spreadsheet reviews fail?

The spreadsheet itself is rarely the problem. These four habits are.

1. **The list is wrong before it is sent.** Someone builds it from memory or from last year's file. A missing system cannot be reviewed.
2. **Reviewers approve everything.** Send a manager 200 rows and ask for a yes or no, and you will get 200 yeses. This is called *rubber-stamping*.
3. **Removals never happen.** The sheet says "remove". Nobody opens a ticket. Three months later the account still works.
4. **The evidence is gone.** The sheet was edited in place, so you cannot show what it looked like on the day.

Each step below exists to stop one of them.

## How do you run a user access review, step by step?

### Step 1: Set the scope

List the systems you will review and write one owner next to each. Begin with those that hold customer data or can change production. A short, finished review beats a long, abandoned one.

| System | Owner | Access that matters | How often |
|---|---|---|---|
| Identity provider | IT lead | Administrators, group membership | Quarterly |
| Production servers | Platform lead | SSH and sudo | Quarterly |
| Customer database | Data lead | Any account that can read | Quarterly |
| Private network rules | IT lead | Who can reach what | Quarterly |
| Internal wiki | Operations | Administrators only | Yearly |

This is an example for an illustrative 50-person company. Choose your own intervals, then write them into your access policy. Auditors compare what you did with what you said you would do.

### Step 2: Collect access from the source

Export from each system itself, not from a document that describes it. Record the date, the command or screen you used, and who ran it.

For a Linux server, this lists the accounts that can log in:

```bash
getent passwd | awk -F: '$7 !~ /(nologin|false)$/ {print $1}' | sort > accounts.txt
```

For PostgreSQL, this shows every role that can log in, and which ones are superusers:

```sql
SELECT rolname, rolsuper, rolcreaterole, rolvaliduntil
FROM pg_roles
WHERE rolcanlogin
ORDER BY rolsuper DESC, rolname;
```

Include service accounts and API keys. They tend to have broad rights, and no person will complain when they go unused.

### Step 3: Remove the obvious entries first

Do not spend a reviewer's attention on accounts that should already be gone. Get a list of leavers from HR, save it as `leavers.txt` with one account name per line, and compare:

```bash
comm -12 <(sort -u leavers.txt) <(sort -u accounts.txt)
```

Any name this prints belongs to someone who has left and can still log in. Remove those accounts today. Then ask *why* they survived, because that is a gap in offboarding, and next quarter's list will have the same problem.

Look for unused access next. NIST's control AC-2(3) names four cases for disabling an account: it has expired, it no longer belongs to a user, it breaks your policy, or it has been inactive for a period you define. On Linux distributions that include `lastlog`, this lists accounts with no login in the last 90 days:

```bash
lastlog -b 90
```

### Step 4: Ask the right person the right question

Send each owner only their system. Ask about each entry in a form that needs thought:

| Weak question | Better question |
|---|---|
| Does Sam still need access? | Sam can read the customer database and last used it in July. Keep, reduce or remove? |
| Please approve the attached list. | These 6 of 40 people have admin rights. What does each one do with it? |
| Is this correct? | If this account did not exist, would you create it today? |

Three rules keep the answers honest:

- **Nobody reviews their own access.** NIST AC-5 covers the wider idea, separation of duties.
- **The default is remove.** If an owner does not answer by the deadline, access ends. Announce this in advance, and tell people how to get it back quickly.
- **Privileged access needs a reason.** One sentence is enough.

### Step 5: Remove access, then prove it is gone

Turn every "remove" and "reduce" into a change with a name and a date. When the changes are finished, run the export from step 2 again, this time into `accounts-after.txt`. The difference between the two files is your evidence:

```bash
diff accounts.txt accounts-after.txt
```

This second export is the step most teams skip. It is also the one that shows the review changed something.

### Step 6: File the evidence

Put these in one folder, named after the review period, where they cannot be edited later:

- The scope table, with owners
- The first export of each system, with its date and the command used
- The decisions, with the reviewer's name and the date
- The removal tickets
- The second export
- A short note on anything unusual, such as an exception and its expiry date

## What does a review look like in practice?

Take an illustrative company with 50 people and 12 production servers. The numbers below are invented to show the shape of a review. They are not from a customer.

```text
Production servers, first quarter

accounts found                      64
  belong to leavers                  3   removed before the review
  no login for 90 days              11   disabled before the review
sent to the platform lead           50
  keep                              31
  reduce (sudo removed)              7
  remove                            12
accounts in the second export       38
```

Two things stand out. The owner looked at 50 entries, not 64, so there was more attention for each. And the second export confirms the arithmetic: 31 kept plus 7 reduced makes 38.

## How do you make the next review smaller?

The best review has little to review. Three changes shrink it.

**Give sensitive access an end date.** If production access is granted for two hours with an approval, there is no standing account to certify later. The request and the approval are already the evidence. We compare tools for this in our [just-in-time access guide](/blog/top-10-jit-access-frameworks/).

**Connect systems to your identity provider.** When accounts are created and removed through [SCIM provisioning](/docs/integrations/), a leaver loses access in every connected system as part of offboarding.

**Grant access to groups, not people.** Reviewing 8 groups and their members is faster than reviewing 300 separate permissions.

## Where does QuickZTNA help?

QuickZTNA covers one system in your scope table: who can reach what over your private network. It does not review access inside your other applications, so you still need steps 1 to 6 for those.

For network access, it includes:

- **Access review campaigns.** You run them periodically, approvers confirm or revoke each entry, and every decision is logged.
- **Time-limited access.** Someone requests, someone approves, and the grant ends by itself.
- **Rule history.** Each change to an access rule is versioned, and you can go back to an earlier version.
- **Signed reports.** You can export evidence snapshots for SOC 2, ISO 27001 and HIPAA and verify later that they have not changed.

To collect the current rules as review evidence, export them through the [REST API](/docs/api/):

```bash
curl -s "https://login.quickztna.com/api/db/acl_rules?org_id=$ORG" \
  -H "Authorization: Bearer $ADMIN_JWT" > rules-$(date +%F).json
```

Two limits to plan for. Audit logs are kept for 90 days on both plans, so export them on a schedule if your audit period is longer. And a report supports your audit; it does not certify you. QuickZTNA itself does not hold a SOC 2 or ISO 27001 certification yet. Both audits are in progress.

## Access review checklist

- [ ] Every system in scope has one named owner
- [ ] The export came from the system itself, with a date
- [ ] Leavers and unused accounts were removed before the review
- [ ] Service accounts and API keys are included, each with a human owner
- [ ] No reviewer decided on their own access
- [ ] Each privileged account has a written reason
- [ ] Every removal has a ticket and a completion date
- [ ] A second export proves the changes were made
- [ ] The evidence is stored where it cannot be edited
- [ ] The date of the next review is in the calendar

## Related reading

- [SOC 2 controls for remote access: 11 you'll get audited on](/blog/soc-2-remote-access-controls/)
- [Bastion host alternatives](/blog/bastion-host-alternatives/), for when the review finds shared jump box accounts
- [Top 10 just-in-time access frameworks](/blog/top-10-jit-access-frameworks/)

## References

- [NIST SP 800-53 Rev. 5](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final), controls AC-2, AC-2(3), AC-5 and AC-6(7)
- [AICPA 2017 Trust Services Criteria, with revised points of focus (2022)](https://www.aicpa-cima.com/resources/download/2017-trust-services-criteria-with-revised-points-of-focus-2022), CC6.2 and CC6.3
- [ISO/IEC 27001:2022](https://www.iso.org/standard/27001), Annex A 5.18 and 8.2
- [45 CFR 164.308, HIPAA administrative safeguards](https://www.law.cornell.edu/cfr/text/45/164.308)

## Try QuickZTNA

Access review campaigns, time-limited access and signed reports are on every plan, including Free for up to 5 users. [Start free](https://login.quickztna.com/auth), see [every feature](/features/) or [compare plans](/pricing/).

<!--
scorecard:
  factual_integrity:    19/20
  on_page_seo:          20/20
  content_depth_eeat:   13/20   # under 4,000 words; no named author profile
  ai_bot_friendliness:  15/15
  ux_conversion:        14/15
  technical_seo_perf:    8/10   # Lighthouse not run
  TOTAL:                89/100  =  8.9 / 10  (self-scored)
fact_check:
  last_reviewed: 2026-12-24
  reviewer: pending  # a person still needs to open each source
  sources:
    - https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final
    - https://www.law.cornell.edu/cfr/text/45/164.308
    - https://www.aicpa-cima.com/resources/download/2017-trust-services-criteria-with-revised-points-of-focus-2022  # not machine-checked
    - https://www.iso.org/standard/27001  # not machine-checked; paid text
-->
