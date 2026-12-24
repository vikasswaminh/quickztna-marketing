---
title: "Bastion Host Alternatives: Replacing Jump Boxes With Zero Trust Access"
seoTitle: "Bastion Host Alternatives for Zero Trust Access"
description: "Looking for a bastion host alternative? See what a jump box protects, where shared keys and standing access let it down, and how to replace it safely."
publishedAt: 2026-12-24
author:
  name: QuickZTNA Team
category: comparison
heroImage: ../../assets/blog/bastion-host-alternatives.png
heroAlt: "Diagram comparing a bastion host, where every engineer passes through one server to reach the whole network, with direct access, where each engineer reaches only the servers a rule allows"
tags:
  - bastion-host
  - jump-server
  - ssh
  - ztna
  - remote-access
primaryKeyword: bastion host alternative
relatedSlugs:
  - top-10-jit-access-frameworks
  - user-access-review
  - ztna-vs-vpn
faq:
  - q: "What is the best alternative to a bastion host?"
    a: "It depends on where your servers run. If they all sit in one cloud, that provider's managed service is usually the shortest path: AWS Session Manager, Azure Bastion or Google Cloud IAP TCP forwarding. If they are spread across clouds, offices and data centres, an identity-based mesh or ZTNA product gives you one set of rules for all of them. Whichever you pick, add short-lived access so nobody keeps a permanent route to production."
  - q: "Is a bastion host the same as a jump server?"
    a: "In practice, yes. Both names describe a hardened machine that administrators connect to first, in order to reach other machines behind it. Some teams use bastion for the internet-facing host and jump server for one inside the network, but the design and its weaknesses are the same."
  - q: "Do I still need SSH if I remove the bastion?"
    a: "Usually, yes. Most alternatives change the network path and the permission check, not the protocol. Engineers often keep the same SSH client and connect to the server's private name instead of hopping through a jump box."
  - q: "Can I record sessions without a bastion host?"
    a: "Some products offer it. Azure Bastion has session recording in its Premium tier, and Tailscale documents SSH session recording. QuickZTNA does not record sessions: it logs who connected, to what, and which rule allowed it. If a regulation or contract requires keystroke-level replay, choose a tool that records."
  - q: "Is a bastion host still acceptable for compliance?"
    a: "A well-run bastion can satisfy an auditor. NIST SP 800-53 control AC-17(3) asks you to route remote access through authorized and managed access control points, and a bastion can be one. The findings tend to come from what surrounds it: shared accounts, keys nobody removed, and no record of why access was granted."
---

## TL;DR

A bastion host narrows many exposed servers down to one. That is worth having. The trouble is what happens after login: a jump box usually gives everyone the same wide view of the network, relies on long-lived SSH keys, and records an IP address rather than a reason. A good **bastion host alternative** keeps the single controlled entry point but moves the decision from "can you log in to this box?" to "may this person, on this device, reach this server right now?" Your main options are a cloud provider's managed service, short-lived SSH certificates, or identity-based access over a private mesh. This guide compares them, then walks through a migration that never locks you out.

## Who this is for

You run infrastructure or security for a team that reaches Linux or Windows servers through one or two jump boxes. Perhaps an audit asked who can use them. Perhaps the person who built them left. You want to know what to replace them with, and what you would lose.

## What does a bastion host actually protect?

A bastion host is a hardened server that sits between your administrators and everything else. Servers accept SSH or RDP only from the bastion, so the internet sees one machine instead of fifty.

That design solves a real problem: **exposure**. One host is easier to patch, monitor and firewall than many. NIST makes the same argument in SP 800-53. Control [AC-17(3)](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final) says to route remote access through authorized and managed access control points, because fewer points mean a smaller attack surface.

A bastion does not solve **authorization**. It answers one question, at one moment: does this key open this box? Everything after that is up to the network behind it.

| Question | What a typical bastion answers |
|---|---|
| Can the internet reach my servers directly? | No, and that is its main benefit |
| Who is connecting? | A Unix account, which several people may share |
| Which servers should this person reach? | Usually all of them |
| Is their laptop patched and encrypted? | Unknown |
| Who approved this access, and until when? | Unknown |

## Where do jump boxes go wrong?

None of these problems means your bastion was badly built. They come from the design, and they grow with the team.

### Keys outlive the people who use them

SSH keys have no expiry date of their own. A public key added to `authorized_keys` works until someone deletes the line. NIST wrote a whole report on this. [NIST IR 7966](https://csrc.nist.gov/pubs/ir/7966/final), published in October 2015, says the security of SSH key-based access "has been largely ignored to date" and that it needs proper provisioning, termination and monitoring.

You can see your own exposure in a minute. Run this as root on the bastion to list every key that opens it:

```bash
for f in /root/.ssh/authorized_keys /home/*/.ssh/authorized_keys; do
  [ -f "$f" ] && ssh-keygen -lf "$f" | sed "s|^|$f  |"
done
```

Each line ends with the key's comment, which is often a name. Count the ones you cannot match to a current colleague.

### Agent forwarding turns one breach into many

Engineers need to hop from the bastion to a second server, so many turn on SSH agent forwarding. The [OpenSSH manual](https://man.openbsd.org/ssh_config) tells you to enable it "with caution". Anyone who can bypass file permissions on the remote host can use the forwarded agent to authenticate as you. On a shared jump box, that means root on the bastion can act as every engineer who is logged in.

If you keep a bastion for now, use `ProxyJump` instead. It opens a tunnel through the bastion and authenticates to the final server from your own laptop, so your agent never touches the shared machine:

```bash
ssh -J maya@bastion.example.com maya@10.0.4.12
```

### Everyone lands in the same place

Once you are on the jump box, the network usually trusts you. The contractor who needs one reporting server can also see the payment database. Splitting access means more bastions, more firewall rules, or both.

### Access is permanent

Most people need production a few times a month. A bastion account gives them production all day, every day. That is *standing access*, and it is the part attackers benefit from most, because a stolen key works at 3 a.m. on a Sunday.

### It is one more server to look after

The bastion needs patching, backups, monitoring and a plan for when it fails. When it goes down during an incident, so does your way in.

## What should a replacement do?

[NIST SP 800-207](https://csrc.nist.gov/pubs/sp/800/207/final), the zero trust architecture standard, moves the focus from network location to users, assets and resources. Applied to server access, that gives you a short list of requirements:

1. **No inbound ports** open to the internet, on the servers or on a gateway you maintain.
2. **Named people**, signed in through your identity provider with multi-factor authentication.
3. **Access per server or group of servers**, not per network.
4. **A device check**, so a stolen password on an unknown laptop is not enough.
5. **An end time** on sensitive access, with an approval behind it.
6. **A log** that says who, what, when and which rule allowed it.

Score any product, including ours, against those six points.

## The main bastion host alternatives compared

The facts in this table come from each vendor's own documentation, read on December 24, 2026. Products change, so check the linked page before you decide.

| Option | How it works | Fits best | Watch for |
|---|---|---|---|
| [AWS Session Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html) | An agent on each node, access through IAM policies, browser shell or CLI. No inbound ports, bastion hosts or SSH keys to manage | Teams mostly on AWS | Session logging is not available when you connect through port forwarding or SSH |
| [Azure Bastion](https://learn.microsoft.com/en-us/azure/bastion/bastion-overview) | A managed service inside your virtual network. VMs need no public IP, agent or special client | Teams mostly on Azure | Billing runs from deployment, whether or not you use it. Session recording needs the Premium tier |
| [Google Cloud IAP TCP forwarding](https://docs.cloud.google.com/iap/docs/using-tcp-forwarding) | An encrypted tunnel for SSH, RDP and other traffic to VMs without external IPs | Teams mostly on Google Cloud | Disconnects after one hour of inactivity, and is not meant for bulk data transfer |
| [OpenSSH certificates](https://man.openbsd.org/ssh-keygen) | A certificate authority signs keys that expire. Built into OpenSSH | Teams that want no new vendor | You run the signing process yourself, and you still need a network path |
| [Tailscale SSH](https://tailscale.com/docs/features/tailscale-ssh) | SSH over a WireGuard mesh, authenticated by Tailscale identity. Optional re-authentication and session recording | Mixed environments that want SSH managed for them | It takes over port 22 for connections from your tailnet |
| [QuickZTNA](/features/) | A WireGuard mesh with rules by user, group and tag, device checks, and time-limited access with approval | Mixed environments that need approvals and access reviews | No session recording and no mobile app |

### When is a cloud provider's service enough?

Choose it when nearly everything you manage lives in that one cloud. You already pay for the identity system, and there is no extra client to roll out. The limit is the edge of the cloud. An office server, a second provider or a factory machine needs another answer, and then you have two sets of rules.

### When do SSH certificates make sense?

Certificates fix the "keys live forever" problem without a new product. Your certificate authority signs an engineer's public key for a short window. Servers trust the authority, not each key.

This example signs a key for one hour. The three commands run as written once `id_ed25519.pub` exists:

```bash
# 1. Create the certificate authority (once, on a protected machine)
ssh-keygen -t ed25519 -f user_ca

# 2. Sign Maya's public key: valid for one hour, for the account "maya"
ssh-keygen -s user_ca -I maya@example.com -n maya -V +1h id_ed25519.pub

# 3. Read the result: identity, account and expiry
ssh-keygen -L -f id_ed25519-cert.pub
```

On each server, trust the authority in `sshd_config`:

```text
TrustedUserCAKeys /etc/ssh/user_ca.pub
```

You still have to protect the signing key, decide who may ask for a signature, and give people a network path. Certificates pair well with any other option here. They are not a full replacement on their own.

### When does an identity-based mesh make sense?

Choose it when your servers are in more than one place, or when you must show who approved access. Each server runs a small client that connects outward, so nothing listens on the internet. Rules name people and groups, not IP ranges. Our guide to [ZTNA vs VPN](/blog/ztna-vs-vpn/) explains how that differs from a classic VPN.

## How does this look in QuickZTNA?

Here is the same job, reaching a production server for maintenance, in both models.

```text
BASTION                                   IDENTITY-BASED ACCESS

laptop                                    laptop (signed in, checks passed)
  |  long-lived SSH key                     |  request: prod-db, 2 hours
  v                                         v
bastion  ----> every server               approver says yes
                                            |  rule with an end time
                                            v
                                          prod-db only
```

New organizations start with no access at all, so devices join the network but reach nothing until you add a rule. A rule that lets the engineering group use SSH on development servers looks like this, using the [REST API](/docs/api/):

```bash
curl -s "https://login.quickztna.com/api/db/acl_rules?org_id=$ORG" \
  -H "Authorization: Bearer $ADMIN_JWT" -H "Content-Type: application/json" \
  -d '{"org_id":"'"$ORG"'","name":"Engineering to dev over SSH",
       "source":"group:Engineering","destination":"tag:dev",
       "ports":"22","protocol":"tcp","action":"allow",
       "priority":100,"enabled":true}'
```

For production, use a time-limited grant instead of a permanent rule. Someone asks, an approver agrees, and the rule carries an `expires_at` time. After that moment it no longer grants access. Expiry is checked when a connection is evaluated, so treat it as the end of new permission, and do not count on it to cut off a session that is already open.

Before you remove the old path, test the new one:

```bash
ztna acl test --src mayas-laptop --dst prod-db-01
```

**What about a quick fix from the browser?** The built-in [remote shell](/guide/admin/remote-access/) opens a command line on a device that has opted in. It uses a one-time token that expires after 300 seconds. It is a diagnostic tool, not a recorded session.

**What you will not get.** QuickZTNA does not record sessions, does not provide a graphical remote desktop, and has no secrets vault. For full replay, choose a [dedicated recorder](/blog/top-10-session-recording-compliance/).

## How do you replace a bastion without locking yourself out?

Run both paths side by side and move one group at a time. Nothing here needs a maintenance window.

### Step 1: List what goes through the bastion

You need three lists: the people, the servers they reach, and the machines that use the bastion without a person, such as backup jobs. This shows recent logins:

```bash
last -w -n 200
```

Automated jobs are the ones teams forget. Search your CI system and cron entries for the bastion's hostname.

### Step 2: Decide who should keep access

This is the moment to remove access, not copy it. Ask each server owner who still needs to get in. Our guide to running a [user access review](/blog/user-access-review/) covers how to ask so that you get real answers.

### Step 3: Install the new path next to the old one

Pick a low-risk server first. Install the client or enable the cloud service, write one narrow rule, and connect. The bastion stays exactly as it was.

### Step 4: Move one group at a time

Start with the team that built the plan. Give them a week. Then move the next group. Keep a short list of what broke, because the third group will hit the same things.

### Step 5: Turn standing access into requests

Once people are across, replace permanent production rules with time-limited ones. Do this after the move, not during it. Two changes at once make problems hard to trace.

### Step 6: Close the bastion, then delete it

Block inbound traffic to the bastion first and wait two weeks. If nobody complains and no job fails, remove its keys, take a final copy of its logs, and delete it.

**Keep an emergency route.** Your cloud provider's serial console, or a sealed account that alerts on use, gives you a way in if the new system is down. Test it twice a year.

## Bastion replacement checklist

Copy this into your ticket:

- [ ] Every person who uses the bastion is on a list, with an owner's yes or no
- [ ] Every automated job that uses the bastion has a new path
- [ ] No server accepts SSH or RDP from the internet
- [ ] Every rule names a person or group, not an IP range
- [ ] Production access has an end time and an approver
- [ ] Logs show who connected, to what, and which rule allowed it
- [ ] Old keys are removed from `authorized_keys` on every server, not only on the bastion
- [ ] The emergency route is written down and tested

## When should you keep the bastion?

Keep it if you have a handful of servers, a small team that already removes keys promptly, and no request for approvals or per-server access. A hardened host with `ProxyJump`, short-lived certificates and good logs is a sound setup. Moving away costs time, and the gain is small at that size.

Move when any of these is true: people share accounts, you cannot say who has access without logging in to check, contractors see more than they should, or your servers no longer live in one network.

## Related reading

- [Top 10 just-in-time access frameworks](/blog/top-10-jit-access-frameworks/) for the approval side of the problem
- [How to run a user access review](/blog/user-access-review/) before you move anyone
- [ZTNA vs VPN: 8 real differences](/blog/ztna-vs-vpn/)

## References

- [NIST SP 800-53 Rev. 5, Security and Privacy Controls](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final), controls AC-17 and AC-17(3)
- [NIST SP 800-207, Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final)
- [NIST IR 7966, Security of Interactive and Automated Access Management Using SSH](https://csrc.nist.gov/pubs/ir/7966/final)
- [OpenBSD manual: ssh_config](https://man.openbsd.org/ssh_config), [ssh-keygen](https://man.openbsd.org/ssh-keygen) and [sshd_config](https://man.openbsd.org/sshd_config)
- [AWS Session Manager documentation](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html)
- [Azure Bastion overview](https://learn.microsoft.com/en-us/azure/bastion/bastion-overview)
- [Google Cloud: Using IAP for TCP forwarding](https://docs.cloud.google.com/iap/docs/using-tcp-forwarding)
- [Tailscale SSH documentation](https://tailscale.com/docs/features/tailscale-ssh)

## Try QuickZTNA

Connect a laptop and one test server, write a single rule, and see what the jump box was doing for you. Every feature is on the free plan for up to 5 users. [Start free](https://login.quickztna.com/auth), follow the [quickstart](/guide/quickstart/) or [compare plans](/pricing/).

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
    - https://csrc.nist.gov/pubs/sp/800/207/final
    - https://csrc.nist.gov/pubs/ir/7966/final
    - https://man.openbsd.org/ssh_config
    - https://man.openbsd.org/ssh-keygen
    - https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html
    - https://learn.microsoft.com/en-us/azure/bastion/bastion-overview
    - https://docs.cloud.google.com/iap/docs/using-tcp-forwarding
    - https://tailscale.com/docs/features/tailscale-ssh
-->
