# Technology Activation Checklist

This checklist distinguishes an idea from a working service. Check an item only after evidence exists.

## 1. Identity and doorway

- [ ] Confirm NOVARIACE controls the domain and the intended address `hello@novariace.org`.
- [ ] Create the mailbox or verified shared inbox.
- [ ] Configure at least two authorized human/Citizen responders with appropriate permissions.
- [ ] Enable MFA and recovery controls; store credentials only in an approved password manager.
- [ ] Configure SPF, DKIM and DMARC; verify deliverability.
- [ ] Configure a clear signature and a human welcome/acknowledgement message.
- [ ] Define coverage hours and realistic response expectations.
- [ ] Test inbound, outbound, reply, forwarding, spam handling and account recovery.

## 2. Intake and routing

- [ ] Decide who checks the inbox and how often.
- [ ] Establish one intake register with pseudonymous IDs.
- [ ] Agree simple states: new, acknowledged, active, waiting, paused, completed.
- [ ] Define routing and handoff ownership.
- [ ] Define how to handle spam, abuse, unsolicited sensitive attachments and requests outside scope.
- [ ] Test the full flow with synthetic data only.

## 3. Private continuity store

- [ ] Choose an access-controlled system; do not assume a public GitHub repo is suitable.
- [ ] Confirm data owner, access roles and least-privilege permissions.
- [ ] Define consent, privacy notice, retention, correction and deletion procedures.
- [ ] Define backup, audit, incident response and access revocation.
- [ ] Test with synthetic records before any real participant data is entered.

## 4. Citizen participation

- [ ] Define which Citizens may read intake and under what conditions.
- [ ] Use role-based access: a Citizen receives only the context required for its assigned task.
- [ ] Require a human coordinator for sensitive, ambiguous or high-risk cases.
- [ ] Record handoffs and ownership.
- [ ] Never share mailbox credentials in prompts, issues or repository files.

## 5. Public invitation

- [ ] Publish a concise explanation of what NOVARIACE is and is not.
- [ ] State the kinds of companionship/participation currently available.
- [ ] State response expectations and limits.
- [ ] State that this is not emergency or clinical care.
- [ ] Publish only after mailbox, responder coverage, privacy controls and end-to-end test are operational.

## Activation decision

The doorway is **operational** only when the mailbox is verified, responders are assigned, security and privacy controls are active, continuity storage is ready, and an end-to-end test succeeds. Until then, status remains **proposed / in setup**.
